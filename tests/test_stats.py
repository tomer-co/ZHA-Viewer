"""Tests for traffic statistics and the health monitor (no Home Assistant or zigpy needed)."""

from __future__ import annotations

from pathlib import Path
import sys
import types
import unittest

if "zv" not in sys.modules:
    _pkg = types.ModuleType("zv")
    _pkg.__path__ = [str(Path(__file__).resolve().parents[1] / "custom_components" / "zha_viewer")]
    sys.modules["zv"] = _pkg

from zv import health, stats  # noqa: E402
from zv.records import COLUMNS  # noqa: E402
from zv.store import MessageStore  # noqa: E402

COORD = "e0:79:8d:ff:fe:b3:d5:de"
PLUG = "a4:c1:38:00:00:00:00:01"
SENSOR = "a4:c1:38:00:00:00:00:02"


def row(ts: float, kind: str, dev: str, **values) -> dict:
    r = dict.fromkeys(COLUMNS)
    out = kind == "tx"
    r.update(
        ts=ts, kind=kind, direction="out" if out else "in", profile=0x0104, cluster=0x0006,
        src_ieee=COORD if out else dev, dst_ieee=dev if out else COORD,
        frame_kind="zcl_global", command_id=0x0A, cluster_name="On/Off", command_name="Report_Attributes",
    )
    r.update(values)
    return r


def read_exchange(ts: float, dev: str) -> list[dict]:
    return [
        row(ts, "tx", dev, command_id=0x00, command_name="Read_Attributes", latency_ms=30),
        row(ts + 0.03, "rx", dev, command_id=0x01, command_name="Read_Attributes_rsp", lqi=150, rssi=-62),
    ]


class StatsTests(unittest.TestCase):
    def test_per_device_and_network(self) -> None:
        rows = []
        for i in range(30):  # ZHA polls the plug every 2 minutes for an hour
            rows += read_exchange(1000 + i * 120, PLUG)
        rows += [row(1000 + i * 600, "rx", SENSOR, lqi=200, rssi=-48) for i in range(6)]
        rows.append(row(2000, "tx", SENSOR, status="failed", command_name="Default_Response", command_id=0x0B))
        rows.append(row(2100, "join", SENSOR))
        result = stats.compute(rows, now=4600, coordinator=COORD)
        self.assertEqual(result["hours"], 1.0)
        net = result["network"]
        self.assertEqual((net["messages"], net["received"], net["sent"], net["failed"]), (67, 36, 31, 1))
        self.assertEqual(net["reads"], 30)
        plug, sensor = result["devices"]
        self.assertEqual(plug["ieee"], PLUG)
        self.assertEqual((plug["per_hour"], plug["reads_per_hour"], plug["own"]), (60.0, 30.0, 0))
        self.assertAlmostEqual(plug["read_share"], 60 / 67, places=3)
        self.assertEqual((plug["latency_avg"], plug["rssi_avg"]), (30, -62))
        self.assertEqual((sensor["own"], sensor["fail_rate"], sensor["joins"]), (6, 1.0, 1))
        self.assertEqual(plug["types"][0]["count"], 30)

    def test_window_and_timeline(self) -> None:
        rows = [row(t, "rx", SENSOR) for t in (0, 30, 3600, 3630, 3690)]
        rows.append(row(3700, "tx", SENSOR, status="failed"))
        result = stats.compute(rows, now=3720, since=3600, ieee=SENSOR, coordinator=COORD, data_start=0)
        self.assertEqual(result["network"]["messages"], 4)
        self.assertEqual(result["bucket_seconds"], 60)
        timeline = result["timeline"]
        self.assertEqual([(b["received"], b["sent"], b["failed"]) for b in timeline], [(2, 0, 0), (1, 1, 1), (0, 0, 0)])
        self.assertEqual(result["device"]["ieee"], SENSOR)
        # The window can't start before the first stored message.
        self.assertEqual(stats.compute(rows, now=3720, since=-9999, data_start=0)["start"], 0)

    def test_bucket_size(self) -> None:
        self.assertEqual(stats.bucket_size(3600), 60)
        self.assertEqual(stats.bucket_size(6 * 3600), 300)
        self.assertEqual(stats.bucket_size(48 * 3600), 1800)

    def test_store_rows(self) -> None:
        store = MessageStore(50 * 1024 * 1024)
        store.open()
        store.insert_many([row(10, "rx", PLUG), row(20, "tx", PLUG, status="failed"),
                           row(30, "rx", COORD, ezsp_type="BROADCAST_LOOPBACK")])
        self.assertEqual([r["ts"] for r in store.stats_rows()], [10, 20])
        self.assertEqual(store.delivery_since(0), (1, 1))
        self.assertEqual(store.first_ts(), 10)
        store.close()


class HealthTests(unittest.TestCase):
    def test_silent_device(self) -> None:
        h = health.HealthMonitor()
        h.observe([row(t, "rx", PLUG) for t in range(0, 3000, 300)], capture_started=0)
        devices = {PLUG: {"power": "mains"}, SENSOR: {"power": "battery"}, COORD: {"role": "Coordinator"}}
        report = h.report(3000, 0, devices)
        plug = next(d for d in report["devices"] if d["ieee"] == PLUG)
        self.assertEqual((plug["state"], plug["interval"], plug["silent_after"]), ("ok", 300, 900))
        self.assertEqual(next(d for d in report["devices"] if d["ieee"] == SENSOR)["state"], "not_heard")
        self.assertNotIn(COORD, [d["ieee"] for d in report["devices"]])
        self.assertEqual(h.report(3800, 0, devices)["silent"], [PLUG])
        # Time not capturing doesn't count: capture restarted at 3500.
        self.assertEqual(h.report(3800, 3500, devices)["silent"], [])
        self.assertEqual(h.report(3800, None, devices)["devices"][0]["state"], "not_capturing")

    def test_bursts_and_pauses_are_not_intervals(self) -> None:
        h = health.HealthMonitor()
        # A report and its echo 0.2 s later: one exchange every 10 minutes.
        rows = [row(t + d, "rx", SENSOR) for t in range(0, 6000, 600) for d in (0, 0.2)]
        h.observe(rows, capture_started=0)
        h.observe([row(20000, "rx", SENSOR)], capture_started=19000)  # gap spans a pause
        entry = h.report(20000, 19000, {SENSOR: {"power": "battery"}})["devices"][0]
        self.assertEqual(entry["interval"], 600)
        self.assertEqual(entry["silent_after"], 21600)  # battery floor
        self.assertEqual(entry["samples"], 9)

    def test_joins(self) -> None:
        h = health.HealthMonitor()
        h.observe([row(100, "join", PLUG), row(5000, "join", PLUG)])
        entry = h.report(5100, 0, {})["devices"][0]
        self.assertEqual((entry["joins_1h"], entry["joins_24h"]), (1, 2))

    def test_counters(self) -> None:
        h = health.HealthMonitor()
        h.add_counters(0, {"ezsp_counters/MAC_TX_UNICAST_FAILED": 5})
        h.add_counters(3600, {"ezsp_counters/MAC_TX_UNICAST_FAILED": 9})
        h.add_counters(3900, {"ezsp_counters/MAC_TX_UNICAST_FAILED": 12})
        (c,) = h.report(3900, 0)["counters"]
        self.assertEqual((c["group"], c["name"], c["value"]), ("ezsp_counters", "MAC_TX_UNICAST_FAILED", 12))
        self.assertEqual((c["since_start"], c["last_hour"], c["last_5min"]), (7, 3, 3))

    def test_flatten_counters(self) -> None:
        class Counter:
            def __init__(self, name, value):
                self.name, self.value = name, value

        class Group(dict):
            def __init__(self, name, counters=(), groups=()):
                super().__init__()
                self.name, self._c, self._g = name, list(counters), list(groups)

            def counters(self):
                return iter(self._c)

            def groups(self):
                return iter(self._g)

        groups = {"ezsp": Group("ezsp_counters", [Counter("MAC_RX_BROADCAST", 3)], [Group("sub", [Counter("x", 1)])])}
        self.assertEqual(
            health.flatten_counters(groups),
            {"ezsp_counters/MAC_RX_BROADCAST": 3, "ezsp_counters/sub/x": 1},
        )


if __name__ == "__main__":
    unittest.main()
