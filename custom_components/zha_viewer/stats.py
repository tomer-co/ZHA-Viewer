"""Traffic statistics over the stored messages, per device and for the network.

Pure Python (no Home Assistant or zigpy), run in the database thread.
"""

from __future__ import annotations

from collections import Counter, defaultdict
from collections.abc import Iterable
from typing import Any

from .correlate import is_own_message

# Columns statistics need (store.stats_rows selects these).
STATS_COLUMNS = (
    "ts",
    "kind",
    "direction",
    "src_ieee",
    "dst_ieee",
    "profile",
    "cluster",
    "cluster_name",
    "frame_kind",
    "command_id",
    "command_name",
    "status",
    "lqi",
    "rssi",
    "latency_ms",
)

READ_ATTRIBUTES_RSP = 0x01
BUCKETS = (60, 300, 900, 1800, 3600, 3 * 3600, 6 * 3600)
MAX_BUCKETS = 120
TOP_TYPES = 8


def bucket_size(span: float) -> int:
    """The smallest bucket that draws the span in at most MAX_BUCKETS columns."""
    for size in BUCKETS:
        if span / size <= MAX_BUCKETS:
            return size
    return BUCKETS[-1]


class _Device:
    __slots__ = (
        "received", "sent", "failed", "own", "reads", "joins", "route_errors",
        "lqi", "rssi", "latency", "first", "last_heard", "types",
    )

    def __init__(self) -> None:
        self.received = self.sent = self.failed = self.own = self.reads = 0
        self.joins = self.route_errors = 0
        self.lqi: list[int] = []
        self.rssi: list[int] = []
        self.latency: list[int] = []
        self.first: float | None = None
        self.last_heard: float | None = None
        self.types: Counter[tuple[str, str, str]] = Counter()


def compute(
    rows: Iterable[dict[str, Any]],
    now: float,
    since: float | None = None,
    ieee: str | None = None,
    coordinator: str | None = None,
    data_start: float | None = None,
) -> dict[str, Any]:
    """Statistics for rows (oldest first). `ieee` adds that device's timeline and message types."""
    rows = [r for r in rows if since is None or r["ts"] >= since]
    devices: dict[str, _Device] = defaultdict(_Device)
    total = received = sent = failed = reads = 0
    for row in rows:
        kind = row["kind"]
        dev_ieee = row["dst_ieee"] if row["direction"] == "out" else row["src_ieee"]
        if kind == "route_error":
            dev_ieee = row["dst_ieee"]
        if not dev_ieee or dev_ieee == coordinator:
            continue
        dev = devices[dev_ieee]
        if dev.first is None:
            dev.first = row["ts"]
        if kind == "join":
            dev.joins += 1
            dev.last_heard = row["ts"]
            continue
        if kind == "route_error":
            dev.route_errors += 1
            continue
        if kind not in ("rx", "tx"):
            continue
        total += 1
        dev.types[_type_key(row)] += 1
        if kind == "rx":
            received += 1
            dev.received += 1
            dev.last_heard = row["ts"]
            if row.get("lqi") is not None:
                dev.lqi.append(row["lqi"])
            if row.get("rssi") is not None:
                dev.rssi.append(row["rssi"])
            if is_own_message(row):
                dev.own += 1
            if row.get("frame_kind") == "zcl_global" and row.get("command_id") == READ_ATTRIBUTES_RSP:
                dev.reads += 1
                reads += 1
        else:
            sent += 1
            dev.sent += 1
            if row.get("status") == "failed":
                failed += 1
                dev.failed += 1
            latency = row.get("latency_ms")
            if latency is not None and latency >= 0:
                dev.latency.append(latency)

    # The window starts at `since`, but not before the oldest stored message.
    if data_start is None:
        data_start = rows[0]["ts"] if rows else now
    start = max(since, data_start) if since is not None else data_start
    hours = max(now - start, 0) / 3600
    per_hour = (lambda n: round(n / hours, 1)) if hours >= 1 / 60 else (lambda n: None)

    out_devices = []
    for dev_ieee, dev in devices.items():
        messages = dev.received + dev.sent
        out_devices.append(
            {
                "ieee": dev_ieee,
                "messages": messages,
                "per_hour": per_hour(messages),
                "share": round(messages / total, 4) if total else 0,
                "received": dev.received,
                "sent": dev.sent,
                "failed": dev.failed,
                "fail_rate": round(dev.failed / dev.sent, 4) if dev.sent else None,
                "own": dev.own,
                "own_per_hour": per_hour(dev.own),
                # Each read answered is two messages: ZHA's request and the reply.
                "reads": dev.reads,
                "reads_per_hour": per_hour(dev.reads),
                "read_share": round(2 * dev.reads / total, 4) if total else 0,
                "joins": dev.joins,
                "route_errors": dev.route_errors,
                "lqi_avg": _avg(dev.lqi),
                "rssi_avg": _avg(dev.rssi),
                "rssi_min": min(dev.rssi) if dev.rssi else None,
                "rssi_max": max(dev.rssi) if dev.rssi else None,
                "latency_avg": _avg(dev.latency),
                "latency_max": max(dev.latency) if dev.latency else None,
                "last_heard": dev.last_heard,
                "types": _types(dev.types, TOP_TYPES),
            }
        )
    out_devices.sort(key=lambda d: -d["messages"])

    result: dict[str, Any] = {
        "now": now,
        "start": start,
        "hours": round(hours, 3),
        "network": {
            "messages": total,
            "per_hour": per_hour(total),
            "received": received,
            "sent": sent,
            "failed": failed,
            "fail_rate": round(failed / sent, 4) if sent else None,
            "reads": reads,
            "read_share": round(2 * reads / total, 4) if total else 0,
            "devices": sum(1 for d in devices.values() if d.received + d.sent),
        },
        "devices": out_devices,
    }
    size = bucket_size(max(now - start, 60))
    result["bucket_seconds"] = size
    result["timeline"] = timeline(rows, start, now, size, ieee, coordinator)
    if ieee:
        result["device"] = next((d for d in out_devices if d["ieee"] == ieee), None)
        if ieee in devices:
            result["device_types"] = _types(devices[ieee].types, 50)
    return result


def timeline(
    rows: list[dict[str, Any]],
    start: float,
    end: float,
    size: int,
    ieee: str | None = None,
    coordinator: str | None = None,
) -> list[dict[str, Any]]:
    """Messages received, sent and failed per bucket, aligned to whole buckets."""
    first = int(start // size) * size
    count = int((end - first) // size) + 1
    buckets = [{"t": first + i * size, "received": 0, "sent": 0, "failed": 0} for i in range(count)]
    for row in rows:
        if row["kind"] not in ("rx", "tx"):
            continue
        dev_ieee = row["dst_ieee"] if row["direction"] == "out" else row["src_ieee"]
        if dev_ieee == coordinator:
            continue
        if ieee and dev_ieee != ieee:
            continue
        index = int((row["ts"] - first) // size)
        if not 0 <= index < count:
            continue
        bucket = buckets[index]
        if row["kind"] == "rx":
            bucket["received"] += 1
        else:
            bucket["sent"] += 1
            if row.get("status") == "failed":
                bucket["failed"] += 1
    return buckets


def _type_key(row: dict[str, Any]) -> tuple[str, str, str]:
    cluster = row.get("cluster_name") or (f"0x{row['cluster']:04X}" if row.get("cluster") is not None else "")
    command = row.get("command_name") or (
        f"cmd 0x{row['command_id']:02X}" if row.get("command_id") is not None else "(contents not recorded)"
    )
    return row["direction"] or "", cluster, command


def _types(counter: Counter[tuple[str, str, str]], limit: int) -> list[dict[str, Any]]:
    return [
        {"direction": d, "cluster": c, "command": m, "count": n}
        for (d, c, m), n in counter.most_common(limit)
    ]


def _avg(values: list[int]) -> float | None:
    return round(sum(values) / len(values), 1) if values else None
