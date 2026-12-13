"""Pair requests with replies and flag delivery problems.

Runs in the database worker thread on each batch of new records, before they are
stored. Works on the plain record dicts (no Home Assistant or zigpy imports).

What the dongle tells us, and in which order:
- A sent message is reported by messageSentHandler only once the radio knows the
  outcome: after the device's APS acknowledgement, or after giving up (~5 s). The
  device's reply therefore often arrives *before* the "sent" record.
- With "Record outgoing message contents" on, a sent record carries its ZCL/ZDO
  transaction number (TSN), so replies match exactly. Without it, only a weaker
  same-device, same-cluster heuristic is possible.

Issues (stored as ",name,name," in the `issues` column):
- ack_lost:        sending failed, but the device answered: it received the message and
                   only its acknowledgement was lost.
- ack_lost_likely: same, guessed without contents: the device sent something on the
                   same cluster while the failed message was being sent.
- delivery_failed: sending failed and nothing came back.
- no_reply:        delivered, a reply was expected, none came within REPLY_TIMEOUT.
- retry:           the same message (destination, TSN, contents) was sent again.
- duplicate:       the same message (source, TSN, contents) was received again, or the
                   same join was reported twice.
- burst:           the device sent at least BURST_COUNT messages of its own (not replies)
                   within BURST_WINDOW, mostly the same message over and over: typically a
                   firmware fault or a reboot loop. A device that is busy with changing
                   values (a power meter while an appliance runs) isn't flagged.

Some requests are optional for devices to support (OPTIONAL_REPLY_ZDO, such as the
routing table request of ZHA's network scan). Many routers never answer them, so a
missing reply, and the retries it causes, are only flagged for a device that has
answered that request before.
"""

from __future__ import annotations

from collections import deque
from typing import Any

ACK_LOST = "ack_lost"
ACK_LOST_LIKELY = "ack_lost_likely"
DELIVERY_FAILED = "delivery_failed"
NO_REPLY = "no_reply"
RETRY = "retry"
DUPLICATE = "duplicate"
BURST = "burst"
ISSUES = (ACK_LOST, ACK_LOST_LIKELY, DELIVERY_FAILED, NO_REPLY, RETRY, DUPLICATE, BURST)

REPLY_TIMEOUT = 20.0  # seconds after the send was confirmed
ANSWER_WINDOW = 12.0  # how long before the "sent" record a reply may arrive
HEURISTIC_WINDOW = 8.0  # without contents: same-cluster traffic before a failure
RETRY_WINDOW = 60.0
DUPLICATE_WINDOW = 30.0
JOIN_DUPLICATE_WINDOW = 2.0
# Normal devices peak at ~25 messages a minute; a firmware fault seen in the wild sent
# one every 0.3 s for 2 minutes.
# A busy appliance sensor in the same capture sent up to ~110 a minute, but no single
# message made up more than 20 % of them; the faulty switch's "off" made up over 90 %.
BURST_COUNT = 60
BURST_WINDOW = 60.0
BURST_REPEAT_SHARE = 0.5
KEEP = 60.0  # how long received messages are kept for matching
MAX_TRACKED = 20_000

ZDO_PROFILE = 0x0000
DEVICE_ANNOUNCE = 0x0013
# ZDO requests that many devices don't implement and silently ignore.
OPTIONAL_REPLY_ZDO = frozenset({0x0032, 0x0033})  # Mgmt_Rtg_req, Mgmt_Bind_req
# ZCL global commands that have their own response, and the responses.
GLOBAL_REQUESTS = frozenset({0x00, 0x02, 0x03, 0x06, 0x08, 0x0C, 0x0E, 0x0F, 0x11, 0x13, 0x15})
GLOBAL_RESPONSES = frozenset({0x01, 0x04, 0x07, 0x09, 0x0B, 0x0D, 0x10, 0x12, 0x14, 0x16})
DISABLE_DEFAULT_RESPONSE = 0x10

# Columns the correlator may change after a record was stored.
UPDATE_COLUMNS = ("issues", "pair_id", "first_id", "latency_ms")


def add_issue(row: dict[str, Any], issue: str) -> None:
    current = row.get("issues") or ","
    if f",{issue}," not in current:
        row["issues"] = f"{current}{issue},"


def remove_issue(row: dict[str, Any], issue: str) -> None:
    current = row.get("issues")
    if current:
        current = current.replace(f",{issue},", ",")
        row["issues"] = current if current != "," else None


def has_issue(row: dict[str, Any], issue: str) -> bool:
    return f",{issue}," in (row.get("issues") or "")


def expects_reply(row: dict[str, Any]) -> bool:
    """Whether a sent message (with contents) should get a reply."""
    if row.get("dst_mode") != "unicast" or not row.get("payload_hex"):
        return False
    if row.get("profile") == ZDO_PROFILE:
        cluster = row.get("cluster") or 0
        return cluster < 0x8000 and cluster != DEVICE_ANNOUNCE
    kind = row.get("frame_kind")
    if kind not in ("zcl_global", "zcl_cluster"):
        return False
    frame_control = int(row["payload_hex"][:2], 16)
    wants_default = not frame_control & DISABLE_DEFAULT_RESPONSE
    command = row.get("command_id")
    if kind == "zcl_global":
        if command in GLOBAL_RESPONSES:
            return False
        return command in GLOBAL_REQUESTS or wants_default
    return wants_default


def content_key(row: dict[str, Any]) -> tuple[Any, ...]:
    """What a message says, without its sequence numbers."""
    content = row.get("summary")
    if not content:
        payload = row.get("payload_hex") or ""
        if row.get("profile") == ZDO_PROFILE:
            header = 1
        elif payload:
            header = 5 if int(payload[:2], 16) & 0x04 else 3  # manufacturer code
        else:
            header = 0
        content = payload[header * 2 :]
    return (row.get("cluster"), row.get("command_id"), content)


def is_own_message(row: dict[str, Any]) -> bool:
    """Whether a received message was sent on the device's own initiative (not a reply)."""
    if row.get("profile") == ZDO_PROFILE:
        return (row.get("cluster") or 0) < 0x8000
    return not (row.get("frame_kind") == "zcl_global" and row.get("command_id") in GLOBAL_RESPONSES)


def is_optional_request(row: dict[str, Any]) -> bool:
    return row.get("profile") == ZDO_PROFILE and row.get("cluster") in OPTIONAL_REPLY_ZDO


def is_reply_to(request: dict[str, Any], reply: dict[str, Any]) -> bool:
    """Whether a received message can be the answer to a sent request (same TSN assumed)."""
    if reply.get("src_ieee") != request.get("dst_ieee"):
        return False
    if request.get("profile") == ZDO_PROFILE:
        return reply.get("profile") == ZDO_PROFILE and reply.get("cluster") == (request.get("cluster") or 0) | 0x8000
    if reply.get("cluster") != request.get("cluster"):
        return False
    if reply.get("frame_kind") == "zcl_global":
        return reply.get("command_id") in GLOBAL_RESPONSES
    # A cluster command with the same TSN: most likely the answer (can't tell for sure).
    return reply.get("frame_kind") == "zcl_cluster"


class Correlator:
    """Keeps a short memory of recent traffic. Not thread safe: worker thread only."""

    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        # (ieee, tsn) -> received records, for replies that arrive before "sent".
        self._rx_by_tsn: dict[tuple[str, int], list[dict[str, Any]]] = {}
        # (ieee, cluster) -> received records, for the no-contents heuristic.
        self._rx_by_cluster: dict[tuple[str, int], list[dict[str, Any]]] = {}
        # (ieee, tsn) -> sent record waiting for a reply.
        self._pending: dict[tuple[str, int], dict[str, Any]] = {}
        # Signatures of recent messages, for retries and duplicates.
        self._sent_seen: dict[tuple[Any, ...], dict[str, Any]] = {}
        self._rx_seen: dict[tuple[Any, ...], dict[str, Any]] = {}
        self._order: deque[tuple[float, str, Any]] = deque()
        # ieee -> the device's own recent messages, for burst detection.
        self._recent: dict[str, deque[dict[str, Any]]] = {}
        # (ieee, cluster) of optional requests the device has answered.
        self._answers_optional: set[tuple[str, int]] = set()
        self._changed: dict[int, dict[str, Any]] = {}

    # -- public --------------------------------------------------------------
    def process(self, rows: list[dict[str, Any]], now: float) -> list[dict[str, Any]]:
        """Annotate new rows in place; return older rows that changed (to update).

        New rows must already have their final `id`.
        """
        new_ids = {row["id"] for row in rows}
        self._changed = {}
        for row in rows:
            kind = row.get("kind")
            if kind == "rx":
                self._received(row)
            elif kind == "tx":
                self._sent(row)
            elif kind == "join":
                self._join(row)
        self._expire(now)
        return [r for row_id, r in self._changed.items() if row_id not in new_ids]

    def pending_count(self) -> int:
        return len(self._pending)

    # -- received --------------------------------------------------------------
    def _received(self, row: dict[str, Any]) -> None:
        src, tsn, ts = row.get("src_ieee"), row.get("tsn"), row["ts"]
        if src is None:
            return
        if is_own_message(row):
            self._check_burst(src, row)
        if tsn is not None and row.get("payload_hex"):
            signature = ("rx", src, row.get("cluster"), tsn, row["payload_hex"])
            first = self._rx_seen.get(signature)
            if first is not None and ts - first["ts"] <= DUPLICATE_WINDOW:
                add_issue(row, DUPLICATE)
                row["first_id"] = first["id"]
                return  # a duplicate isn't a new answer
            self._rx_seen[signature] = row
            self._track(ts, "rx_seen", signature)

        if tsn is not None:
            request = self._pending.get((src, tsn))
            if request is not None and is_reply_to(request, row):
                del self._pending[(src, tsn)]
                self._pair(request, row, late=has_issue(request, NO_REPLY))
            self._rx_by_tsn.setdefault((src, tsn), []).append(row)
            self._track(ts, "rx_by_tsn", (src, tsn))
        if row.get("cluster") is not None:
            self._rx_by_cluster.setdefault((src, row["cluster"]), []).append(row)
            self._track(ts, "rx_by_cluster", (src, row["cluster"]))

    def _check_burst(self, src: str, row: dict[str, Any]) -> None:
        recent = self._recent.setdefault(src, deque())
        recent.append(row)
        while row["ts"] - recent[0]["ts"] > BURST_WINDOW:
            recent.popleft()
        if len(recent) >= BURST_COUNT and self._repetitive(recent):
            for earlier in recent:
                if not has_issue(earlier, BURST):
                    add_issue(earlier, BURST)
                    self._changed[earlier["id"]] = earlier

    @staticmethod
    def _repetitive(recent: deque[dict[str, Any]]) -> bool:
        counts: dict[tuple[Any, ...], int] = {}
        for row in recent:
            key = content_key(row)
            counts[key] = counts.get(key, 0) + 1
        return max(counts.values()) >= BURST_REPEAT_SHARE * len(recent)

    def _join(self, row: dict[str, Any]) -> None:
        signature = ("join", row.get("src_ieee"), row.get("src_nwk"), row.get("status_name"))
        first = self._rx_seen.get(signature)
        if first is not None and row["ts"] - first["ts"] <= JOIN_DUPLICATE_WINDOW:
            add_issue(row, DUPLICATE)
            row["first_id"] = first["id"]
            return
        self._rx_seen[signature] = row
        self._track(row["ts"], "rx_seen", signature)

    # -- sent ------------------------------------------------------------------
    def _sent(self, row: dict[str, Any]) -> None:
        dst, tsn, ts = row.get("dst_ieee"), row.get("tsn"), row["ts"]
        failed = row.get("status") == "failed"
        if dst is None or row.get("dst_mode") != "unicast":
            if failed:
                add_issue(row, DELIVERY_FAILED)
            return

        if tsn is None or not row.get("payload_hex"):
            self._sent_without_contents(row, failed)
            return

        signature = ("tx", dst, row.get("cluster"), tsn, row["payload_hex"])
        first = self._sent_seen.get(signature)
        if first is not None and ts - first["ts"] <= RETRY_WINDOW:
            # A delivered optional request is resent when unanswered: not a problem
            # unless the device is known to answer it.
            if first.get("status") == "failed" or not self._optional_unanswered(row):
                add_issue(row, RETRY)
            row["first_id"] = first["id"]
        else:
            self._sent_seen[signature] = row
            self._track(ts, "sent_seen", signature)

        reply = self._earlier_reply(row)
        if failed:
            if reply is not None:
                add_issue(row, ACK_LOST)
                self._pair(row, reply)
            else:
                add_issue(row, DELIVERY_FAILED)
            return
        if not expects_reply(row):
            return
        if reply is not None:
            self._pair(row, reply)
            return
        self._pending[(dst, tsn)] = row
        self._track(ts, "pending", (dst, tsn))

    def _optional_unanswered(self, request: dict[str, Any]) -> bool:
        """An optional request to a device that has never answered it."""
        return is_optional_request(request) and (
            request.get("dst_ieee"),
            request.get("cluster"),
        ) not in self._answers_optional

    def _earlier_reply(self, request: dict[str, Any]) -> dict[str, Any] | None:
        """A reply that arrived before this send was confirmed (and isn't taken)."""
        candidates = self._rx_by_tsn.get((request["dst_ieee"], request["tsn"]), [])
        for reply in reversed(candidates):
            if request["ts"] - reply["ts"] > ANSWER_WINDOW:
                break
            if reply["ts"] <= request["ts"] and is_reply_to(request, reply):
                return reply
        return None

    def _sent_without_contents(self, row: dict[str, Any], failed: bool) -> None:
        if not failed:
            return
        recent = self._rx_by_cluster.get((row["dst_ieee"], row.get("cluster")), [])
        for heard in reversed(recent):
            if row["ts"] - heard["ts"] > HEURISTIC_WINDOW:
                break
            if heard["ts"] <= row["ts"]:
                add_issue(row, ACK_LOST_LIKELY)
                row["pair_id"] = heard["id"]
                return
        add_issue(row, DELIVERY_FAILED)

    # -- helpers ---------------------------------------------------------------
    def _pair(self, request: dict[str, Any], reply: dict[str, Any], late: bool = False) -> None:
        request["pair_id"] = reply["id"]
        if is_optional_request(request):
            self._answers_optional.add((request["dst_ieee"], request["cluster"]))
        if reply.get("pair_id") is None:
            reply["pair_id"] = request["id"]
            self._changed[reply["id"]] = reply
        # Time from the send confirmation to the reply; negative when the reply came
        # first (the acknowledgement was slower than the answer). Only for first
        # attempts that were delivered: otherwise the reply may belong to an earlier one.
        if request.get("status") != "failed" and not has_issue(request, RETRY):
            request["latency_ms"] = round((reply["ts"] - request["ts"]) * 1000)
        if late:
            remove_issue(request, NO_REPLY)
        self._changed[request["id"]] = request

    def _expire(self, now: float) -> None:
        for request in list(self._pending.values()):
            if (
                now - request["ts"] > REPLY_TIMEOUT
                and not has_issue(request, NO_REPLY)
                and not self._optional_unanswered(request)
            ):
                add_issue(request, NO_REPLY)
                self._changed[request["id"]] = request
        for src in [s for s, recent in self._recent.items() if now - recent[-1]["ts"] > BURST_WINDOW]:
            del self._recent[src]
        # Forget old entries (the deque is in time order).
        while self._order and (now - self._order[0][0] > KEEP or len(self._order) > MAX_TRACKED):
            ts, table, key = self._order.popleft()
            self._forget(table, key, ts)

    def _forget(self, table: str, key: Any, ts: float) -> None:
        if table == "pending":
            request = self._pending.get(key)
            if request is not None and request["ts"] <= ts:
                del self._pending[key]  # already flagged no_reply
        elif table in ("rx_by_tsn", "rx_by_cluster"):
            store = self._rx_by_tsn if table == "rx_by_tsn" else self._rx_by_cluster
            items = store.get(key)
            if items:
                while items and items[0]["ts"] <= ts:
                    items.pop(0)
                if not items:
                    del store[key]
        else:
            store = self._sent_seen if table == "sent_seen" else self._rx_seen
            row = store.get(key)
            if row is not None and row["ts"] <= ts:
                del store[key]

    def _track(self, ts: float, table: str, key: Any) -> None:
        self._order.append((ts, table, key))
