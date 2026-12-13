"""Tests for request/reply pairing and problem flags (no Home Assistant or zigpy needed)."""

from __future__ import annotations

import json
from pathlib import Path
import sys
import types
import unittest

if "zv" not in sys.modules:
    _pkg = types.ModuleType("zv")
    _pkg.__path__ = [str(Path(__file__).resolve().parents[1] / "custom_components" / "zha_viewer")]
    sys.modules["zv"] = _pkg

from zv.correlate import Correlator, expects_reply  # noqa: E402
from zv.records import COLUMNS  # noqa: E402
from zv.store import MessageStore  # noqa: E402

DEV = "78:1c:9d:ff:fe:ef:a8:34"
COORD = "e0:79:8d:ff:fe:b3:d5:de"


class Rows:
    """Builds records shaped like records.convert output."""

    def __init__(self) -> None:
        self.next_id = 0

    def _row(self, **values) -> dict:
        self.next_id += 1
        row = dict.fromkeys(COLUMNS)
        row.update(id=self.next_id, profile=0x0104, cluster=0xEF00, dst_mode="unicast")
        row.update(values)
        return row

    def tx(self, ts: float, payload: str | None, ok: bool = True, cluster: int = 0xEF00, profile: int = 0x0104):
        frame_kind, tsn, cmd = None, None, None
        if payload:
            fc = int(payload[:2], 16)
            if profile == 0:
                frame_kind, tsn, cmd = "zdo", int(payload[:2], 16), cluster
            else:
                frame_kind = "zcl_cluster" if fc & 0x03 else "zcl_global"
                tsn, cmd = int(payload[2:4], 16), int(payload[4:6], 16)
        return self._row(
            ts=ts, kind="tx", direction="out", src_ieee=COORD, dst_ieee=DEV, cluster=cluster, profile=profile,
            payload_hex=payload, frame_kind=frame_kind, tsn=tsn, command_id=cmd,
            status="ok" if ok else "failed",
        )

    def rx(self, ts: float, payload: str, cluster: int = 0xEF00, profile: int = 0x0104):
        if profile == 0:
            frame_kind, tsn, cmd = "zdo", int(payload[:2], 16), cluster
        else:
            fc = int(payload[:2], 16)
            frame_kind = "zcl_cluster" if fc & 0x03 else "zcl_global"
            tsn, cmd = int(payload[2:4], 16), int(payload[4:6], 16)
        return self._row(
            ts=ts, kind="rx", direction="in", src_ieee=DEV, dst_ieee=COORD, cluster=cluster, profile=profile,
            payload_hex=payload, frame_kind=frame_kind, tsn=tsn, command_id=cmd,
        )


def issues(row: dict) -> set[str]:
    return set(filter(None, (row.get("issues") or "").split(",")))


class CorrelatorTests(unittest.TestCase):
    def setUp(self) -> None:
        self.c = Correlator()
        self.b = Rows()

    def test_reply_before_send_confirmation(self) -> None:
        # Real order: the device's Default_Response arrives before messageSentHandler.
        reply = self.b.rx(100.07, "08150b0000")
        request = self.b.tx(100.10, "01150000180101000101")
        self.c.process([reply, request], 101)
        self.assertEqual((request["pair_id"], reply["pair_id"]), (reply["id"], request["id"]))
        self.assertEqual(request["latency_ms"], -30)
        self.assertFalse(issues(request))

    def test_reply_after_confirmation_updates_the_request(self) -> None:
        request = self.b.tx(10.0, "00010005000000", cluster=0x0B04)  # Read_Attributes, TSN 1
        self.c.process([request], 10.5)
        reply = self.b.rx(10.04, "18010105050021e600", cluster=0x0B04)
        changed = self.c.process([reply], 11)
        self.assertEqual(request["pair_id"], reply["id"])
        self.assertEqual(request["latency_ms"], 40)
        self.assertIn(request, changed)

    def test_ack_lost_retry_and_duplicates(self) -> None:
        # The Tuya time sync from the capture: answered, but the send "failed", then retried.
        first_reply = self.b.rx(1029.77, "081c0b2400")
        failed = self.b.tx(1034.46, "011c2400086b17b8e56b17d505", ok=False)
        dup_reply = self.b.rx(1035.00, "081c0b2400")
        retry = self.b.tx(1039.95, "011c2400086b17b8e56b17d505", ok=False)
        self.c.process([first_reply, failed, dup_reply, retry], 1040)
        self.assertEqual(issues(failed), {"ack_lost"})
        self.assertEqual(failed["pair_id"], first_reply["id"])
        self.assertEqual(issues(dup_reply), {"duplicate"})
        self.assertEqual(dup_reply["first_id"], first_reply["id"])
        self.assertEqual(issues(retry), {"ack_lost", "retry"})
        self.assertEqual(retry["first_id"], failed["id"])
        self.assertIsNone(retry["latency_ms"])

    def test_delivery_failed_and_no_reply(self) -> None:
        lost = self.b.tx(5.0, "10200b0200", ok=False)  # Default_Response: no answer expected
        read = self.b.tx(6.0, "00050000000100", cluster=0x0006)  # Read_Attributes on_off
        self.c.process([lost, read], 7)
        self.assertEqual(issues(lost), {"delivery_failed"})
        self.assertFalse(issues(read))
        changed = self.c.process([], 30)
        self.assertEqual(issues(read), {"no_reply"})
        self.assertIn(read, changed)
        # A late reply still pairs and clears no_reply.
        late = self.b.rx(31.0, "1805010000001000", cluster=0x0006)
        self.c.process([late], 31.5)
        self.assertEqual(read["pair_id"], late["id"])
        self.assertFalse(issues(read))

    def test_without_contents_uses_the_heuristic(self) -> None:
        heard = self.b.rx(100.0, "08150b0000")
        failed = self.b.tx(104.8, None, ok=False)
        nothing = self.b.tx(200.0, None, ok=False)
        self.c.process([heard, failed, nothing], 201)
        self.assertEqual(issues(failed), {"ack_lost_likely"})
        self.assertEqual(failed["pair_id"], heard["id"])
        self.assertEqual(issues(nothing), {"delivery_failed"})

    def test_zdo_pairs_by_cluster(self) -> None:
        req = self.b.tx(1.0, "07", cluster=0x0031, profile=0)  # Mgmt_Lqi_req TSN 7 (payload trimmed)
        rsp = self.b.rx(1.2, "070000", cluster=0x8031, profile=0)
        other = self.b.rx(1.1, "07", cluster=0x0013, profile=0)  # same TSN, not the answer
        self.c.process([req, other, rsp], 2)
        self.assertEqual(req["pair_id"], rsp["id"])
        self.assertIsNone(other["pair_id"])

    def test_join_duplicates(self) -> None:
        j1 = self.b._row(ts=1.0, kind="join", src_ieee=DEV, src_nwk=0x1234, status_name="STANDARD_SECURITY_UNSECURED_JOIN")
        j2 = self.b._row(ts=1.001, kind="join", src_ieee=DEV, src_nwk=0x1234, status_name="STANDARD_SECURITY_UNSECURED_JOIN")
        self.c.process([j1, j2], 2)
        self.assertEqual(issues(j2), {"duplicate"})

    def test_expects_reply(self) -> None:
        b = self.b
        self.assertTrue(expects_reply(b.tx(1, "00010000")))  # read attributes
        self.assertFalse(expects_reply(b.tx(1, "18010100")))  # read attributes response
        self.assertFalse(expects_reply(b.tx(1, "10200b0200")))  # default response
        self.assertTrue(expects_reply(b.tx(1, "01150000")))  # cluster command, default response wanted
        self.assertFalse(expects_reply(b.tx(1, "11150000")))  # ... unless disabled

    def test_optional_request_unanswered_is_not_a_problem(self) -> None:
        # ZHA's network scan: a plug that never answers Mgmt_Rtg_req (delivered, retried twice).
        tries = [self.b.tx(t, "1300", cluster=0x0032, profile=0) for t in (0.0, 6.3, 12.5)]
        self.c.process(tries, 13)
        self.c.process([], 60)
        self.assertEqual([issues(r) for r in tries], [set(), set(), set()])
        self.assertEqual(tries[2]["first_id"], tries[0]["id"])

    def test_optional_request_flagged_once_the_device_answered(self) -> None:
        req = self.b.tx(0.0, "1300", cluster=0x0032, profile=0)
        self.c.process([req, self.b.rx(0.03, "130000", cluster=0x8032, profile=0)], 1)
        later = [self.b.tx(t, "1400", cluster=0x0032, profile=0) for t in (100.0, 106.0)]
        self.c.process(later, 107)
        self.c.process([], 140)
        self.assertEqual(issues(later[1]), {"retry", "no_reply"})

    def test_burst(self) -> None:
        # The no-neutral switch from the capture: "off" every 0.3 s with a new TSN each time.
        normal = [self.b.rx(t * 78.0, f"18{t:02x}0a00001000", cluster=0x0006) for t in range(3)]
        self.c.process(normal, 200)
        storm = [self.b.rx(300 + i * 0.3, f"18{i % 256:02x}0a00001000", cluster=0x0006) for i in range(100)]
        changed = self.c.process(storm[:59], 318)
        self.assertFalse(any(issues(r) for r in storm[:59]))
        changed = self.c.process(storm[59:], 330)
        self.assertTrue(all(issues(r) == {"burst"} for r in storm))
        self.assertEqual(len(changed), 59)  # the earlier part of the storm is updated
        self.assertFalse(any(issues(r) for r in normal))
        # Replies (e.g. to ZHA's reads) don't count towards a burst.
        c = Correlator()
        replies = [self.b.rx(i * 0.3, f"18{i % 256:02x}0100000010", cluster=0x0006) for i in range(100)]
        c.process(replies, 31)
        self.assertFalse(any(issues(r) for r in replies))

    def test_busy_device_with_changing_values_is_not_a_burst(self) -> None:
        # An appliance sensor while the machine runs: many messages, few repeats.
        rows = []
        for i in range(120):
            row = self.b.rx(i * 0.5, f"09{i % 256:02x}02{i:04x}{i % 10 + 1:02x}04000101")
            row["summary"] = f"dp{i % 10 + 1} {i % 3}"
            rows.append(row)
        self.c.process(rows, 61)
        self.assertFalse(any(issues(r) for r in rows))
        # The same Tuya data point over and over is a burst, although the Tuya
        # sequence number in the payload changes every time.
        c = Correlator()
        same = []
        for i in range(70):
            row = self.b.rx(100 + i * 0.5, f"09{i % 256:02x}02{i:04x}0104000101")
            row["summary"] = "dp1 1"
            same.append(row)
        c.process(same, 140)
        self.assertTrue(all(issues(r) == {"burst"} for r in same))

    def test_memory_is_released(self) -> None:
        for i in range(100):
            self.c.process([self.b.rx(float(i), f"18{i % 256:02x}0a0000")], float(i))
        self.c.process([], 1000.0)
        self.assertFalse(self.c._rx_by_tsn or self.c._rx_seen or self.c._order or self.c._recent)  # noqa: SLF001


class StoreLinkTests(unittest.TestCase):
    def test_updates_problems_names_and_ids(self) -> None:
        store = MessageStore(50 * 1024 * 1024)
        store.open()
        c, b = Correlator(), Rows()
        batch1 = [b.rx(100.07, "08150b0000")]
        for row in batch1:
            row["id"] = None
        store.assign_ids(batch1)
        c.process(batch1, 100.5)
        store.insert_many(batch1)
        batch2 = [b.tx(100.10, "01150000180101000101", ok=False)]
        batch2[0]["id"] = None
        store.assign_ids(batch2)
        changed = c.process(batch2, 101)
        store.insert_many(batch2)
        self.assertEqual(store.update_links(changed), [batch1[0]["id"]])
        reply = store.get_many([batch1[0]["id"]])[0]
        self.assertEqual(reply["pair_id"], batch2[0]["id"])

        self.assertEqual([r["id"] for r in store.query({"issue": "ack_lost"})], [batch2[0]["id"]])
        self.assertEqual(store.summary()["issues"]["ack_lost"], 1)
        problems = {p["ieee"]: p for p in store.problems()}
        self.assertEqual((problems[DEV]["sent"], problems[DEV]["failed"], problems[DEV]["ack_lost"]), (1, 1, 1))

        line = store.export_jsonl_bytes(None, {DEV: "Kitchen switch"}).decode().splitlines()[0]
        self.assertEqual(json.loads(line)["src_name"], "Kitchen switch")

        # Ids keep growing after clear, so the live feed never goes backwards.
        last = batch2[0]["id"]
        store.clear()
        fresh = [b.rx(200.0, "08160b0000")]
        fresh[0]["id"] = None
        store.insert_many(fresh)
        self.assertGreater(fresh[0]["id"], last)
        store.close()


if __name__ == "__main__":
    unittest.main()
