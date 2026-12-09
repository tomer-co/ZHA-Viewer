"""Tests for the Home Assistant independent parts: listener, records, store.

Run from the repository root:  python -m unittest discover -s tests -v
"""

from __future__ import annotations

from dataclasses import dataclass
import enum
import json
from pathlib import Path
import sys
import tempfile
import time
import types
import unittest

# Load the modules without running the package __init__ (which needs Home Assistant).
_PKG_DIR = Path(__file__).resolve().parents[1] / "custom_components" / "zha_viewer"
_pkg = types.ModuleType("zv")
_pkg.__path__ = [str(_PKG_DIR)]
sys.modules["zv"] = _pkg

from zv.listener import EzspListener  # noqa: E402
from zv.records import Context, convert, parse_header  # noqa: E402
from zv.store import MessageStore  # noqa: E402


# --- fakes shaped like the bellows objects --------------------------------
class InType(enum.IntEnum):
    INCOMING_UNICAST = 0
    INCOMING_MULTICAST = 2
    INCOMING_BROADCAST = 4


class OutType(enum.IntEnum):
    OUTGOING_DIRECT = 0
    OUTGOING_MULTICAST = 3
    OUTGOING_BROADCAST = 4


class SlStatus(enum.IntEnum):
    OK = 0x0000
    ZIGBEE_DELIVERY_FAILED = 0x0C02


@dataclass
class ApsFrame:
    profileId: int = 0x0104
    clusterId: int = 0x0402
    sourceEndpoint: int = 1
    destinationEndpoint: int = 1
    options: int = 0
    groupId: int = 0
    sequence: int = 0x2A


COORD_IEEE = "00:12:4b:00:00:00:00:01"
SENSOR_IEEE = "a4:c1:38:00:00:00:00:02"
CTX = Context(nwk_to_ieee={0x1234: SENSOR_IEEE}, coordinator_nwk=0, coordinator_ieee=COORD_IEEE)

# ZCL Report Attributes, to client, TSN 0x10, MeasuredValue (0x0000) int16 = 2150
REPORT = bytes([0x18, 0x10, 0x0A, 0x00, 0x00, 0x29, 0x66, 0x08])


def incoming_v14(payload: bytes = REPORT, msg_type=InType.INCOMING_UNICAST):
    return (msg_type, ApsFrame(), 0x1234, None, 0xFF, 0xFF, 200, -60, 0, payload)


def incoming_v13(payload: bytes = REPORT):
    return (InType.INCOMING_UNICAST, ApsFrame(), 180, -70, 0x1234, 0xFF, 0xFF, payload)


class ParseHeaderTests(unittest.TestCase):
    def test_zcl_global(self) -> None:
        h = parse_header(0x0104, 0x0402, REPORT)
        self.assertEqual(h["frame_kind"], "zcl_global")
        self.assertEqual(h["zcl_direction"], "to_client")
        self.assertEqual((h["tsn"], h["command_id"]), (0x10, 0x0A))

    def test_manufacturer_specific_cluster_command(self) -> None:
        h = parse_header(0x0104, 0xFC00, bytes([0x05, 0x5F, 0x11, 0x07, 0x02, 0xAA]))
        self.assertEqual(h["frame_kind"], "zcl_cluster")
        self.assertEqual(h["manufacturer"], 0x115F)
        self.assertEqual((h["tsn"], h["command_id"]), (0x07, 0x02))

    def test_zdo(self) -> None:
        h = parse_header(0x0000, 0x8031, bytes([0x33, 0x00]))
        self.assertEqual((h["frame_kind"], h["tsn"], h["command_id"]), ("zdo", 0x33, 0x8031))

    def test_short_payloads(self) -> None:
        self.assertIsNone(parse_header(0x0104, 6, b"")["frame_kind"])
        self.assertEqual(parse_header(0x0104, 6, b"\x00\x01")["frame_kind"], "malformed")


class ConvertTests(unittest.TestCase):
    def test_incoming_v14_and_v13_layouts(self) -> None:
        for version, args, lqi, rssi in ((14, incoming_v14(), 200, -60), (13, incoming_v13(), 180, -70)):
            row = convert((1.0, "incomingMessageHandler", version, args), CTX)
            self.assertEqual(row["kind"], "rx", row)
            self.assertEqual((row["src_nwk"], row["src_ieee"]), (0x1234, SENSOR_IEEE))
            self.assertEqual((row["dst_nwk"], row["dst_ieee"]), (0, COORD_IEEE))
            self.assertEqual((row["lqi"], row["rssi"]), (lqi, rssi))
            self.assertEqual(row["cluster"], 0x0402)
            self.assertEqual(row["payload_hex"], REPORT.hex())
            self.assertEqual(row["command_id"], 0x0A)
            self.assertEqual(row["dst_mode"], "unicast")
            self.assertIsNone(row["group_id"])

    def test_incoming_broadcast(self) -> None:
        row = convert((1.0, "incomingMessageHandler", 14, incoming_v14(msg_type=InType.INCOMING_BROADCAST)), CTX)
        self.assertEqual(row["dst_mode"], "broadcast")
        self.assertIsNone(row["dst_ieee"])

    def test_sent_failed_without_payload_v14(self) -> None:
        args = (SlStatus.ZIGBEE_DELIVERY_FAILED, OutType.OUTGOING_DIRECT, 0x1234, ApsFrame(), 7, b"")
        row = convert((2.0, "messageSentHandler", 14, args), CTX)
        self.assertEqual(row["kind"], "tx")
        self.assertEqual(row["status"], "failed")
        self.assertEqual(row["status_name"], "ZIGBEE_DELIVERY_FAILED")
        self.assertEqual(row["dst_ieee"], SENSOR_IEEE)
        # The APS sequence in messageSentHandler is the radio's APS counter, not the TSN.
        self.assertEqual(row["aps_seq"], 0x2A)
        self.assertIsNone(row["tsn"])
        self.assertIsNone(row["payload_hex"])
        self.assertEqual(json.loads(row["detail"])["message_tag"], 7)

    def test_sent_ok_with_payload_v13(self) -> None:
        read_attr = bytes([0x00, 0x2A, 0x00, 0x00, 0x00])
        args = (OutType.OUTGOING_DIRECT, 0x1234, ApsFrame(), 9, SlStatus.OK, read_attr)
        row = convert((2.0, "messageSentHandler", 13, args), CTX)
        self.assertEqual(row["status"], "ok")
        self.assertEqual((row["frame_kind"], row["command_id"], row["tsn"]), ("zcl_global", 0x00, 0x2A))

    def test_route_record_and_error(self) -> None:
        row = convert((3.0, "incomingRouteRecordHandler", 14, (0x1234, SENSOR_IEEE, 150, -80, [0x5678, 0x9ABC])), CTX)
        self.assertEqual(json.loads(row["relays"]), [0x5678, 0x9ABC])
        row = convert((3.0, "incomingRouteErrorHandler", 14, (SlStatus.ZIGBEE_DELIVERY_FAILED, 0x1234)), CTX)
        self.assertEqual((row["kind"], row["status"], row["dst_ieee"]), ("route_error", "failed", SENSOR_IEEE))

    def test_bad_args_become_decode_error(self) -> None:
        row = convert((4.0, "incomingMessageHandler", 14, ("too", "short")), CTX)
        self.assertEqual(row["kind"], "decode_error")


class ListenerTests(unittest.TestCase):
    def test_filters_queues_and_counts_drops(self) -> None:
        listener = EzspListener(maxlen=3)
        listener.ezsp_version = 14
        listener("stackStatusHandler", [0])  # ignored
        for i in range(5):
            listener("incomingMessageHandler", [i])
        self.assertEqual(listener.dropped, 2)
        drained = listener.drain()
        self.assertEqual([f[3] for f in drained], [[2], [3], [4]])
        self.assertEqual(drained[0][2], 14)
        self.assertEqual(listener.drain(), [])

    def test_overhead(self) -> None:
        """The callback must stay far below 50 µs per frame (it is ~0.3 µs on a PC)."""
        listener = EzspListener(maxlen=1_000_000)
        args = incoming_v14()
        n = 200_000
        start = time.perf_counter()
        for _ in range(n):
            listener("incomingMessageHandler", args)
        per_frame_us = (time.perf_counter() - start) / n * 1e6
        print(f"\n  listener overhead: {per_frame_us:.3f} µs/frame")
        self.assertLess(per_frame_us, 50)


class StoreTests(unittest.TestCase):
    def _rows(self, n: int) -> list[dict]:
        big = bytes(200)
        return [
            convert((float(i), "incomingMessageHandler", 14, incoming_v14(REPORT + big)), CTX)
            for i in range(n)
        ]

    def test_insert_summary_export(self) -> None:
        store = MessageStore(max_bytes=50 * 1024 * 1024)
        store.open()
        store.insert_many(self._rows(10))
        summary = store.summary()
        self.assertEqual(summary["messages"], 10)
        self.assertEqual(summary["by_kind"], {"rx": 10})
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "sub" / "export.jsonl"
            self.assertEqual(store.export_jsonl(path), 10)
            first = json.loads(path.read_text(encoding="utf-8").splitlines()[0])
            self.assertEqual(first["src_ieee"], SENSOR_IEEE)
        store.close()

    def test_size_cap_evicts_oldest(self) -> None:
        store = MessageStore(max_bytes=512 * 1024)
        store.open()
        for _ in range(20):
            store.insert_many(self._rows(500))
        self.assertLessEqual(store.used_bytes(), 512 * 1024)
        self.assertGreater(store.evicted, 0)
        newest = store.recent(1)[0]
        self.assertEqual(newest["ts"], 499.0)
        store.close()


class QueryTests(unittest.TestCase):
    def setUp(self) -> None:
        self.store = MessageStore(max_bytes=50 * 1024 * 1024)
        self.store.open()
        rows = [
            convert((1.0, "incomingMessageHandler", 14, incoming_v14()), CTX),
            convert(
                (2.0, "messageSentHandler", 14,
                 (SlStatus.ZIGBEE_DELIVERY_FAILED, OutType.OUTGOING_DIRECT, 0x1234, ApsFrame(clusterId=6), 1, b"")),
                CTX,
            ),
            convert((3.0, "incomingMessageHandler", 14, incoming_v14(msg_type=InType.INCOMING_BROADCAST)), CTX),
        ]
        # Pretend the third one is the coordinator hearing its own broadcast.
        rows[2]["ezsp_type"] = "INCOMING_BROADCAST_LOOPBACK"
        self.store.insert_many(rows)

    def tearDown(self) -> None:
        self.store.close()

    def ids(self, **filters) -> list[int]:
        return [r["id"] for r in self.store.query(filters)]

    def test_filters(self) -> None:
        self.assertEqual(self.ids(), [2, 1])  # loopback hidden by default, newest first
        self.assertEqual(self.ids(hide_loopback=False), [3, 2, 1])
        self.assertEqual(self.ids(failed_only=True), [2])
        self.assertEqual(self.ids(direction="out"), [2])
        self.assertEqual(self.ids(kinds=["rx"]), [1])
        self.assertEqual(self.ids(cluster=6), [2])
        self.assertEqual(self.ids(ieee=SENSOR_IEEE), [2, 1])
        self.assertEqual(self.ids(text="DELIVERY"), [2])
        self.assertEqual(self.ids(ieee="nobody"), [])

    def test_paging_and_live_reads(self) -> None:
        self.assertEqual([r["id"] for r in self.store.query({}, before_id=2)], [1])
        self.assertEqual([r["id"] for r in self.store.rows_after(1)], [2, 3])
        self.assertEqual(self.store.max_id(), 3)
        detail = self.store.rows_after(1)[0]["detail"]
        self.assertEqual(detail, {"message_tag": 1})  # JSON decoded

    def test_filtered_export(self) -> None:
        lines = self.store.export_jsonl_bytes({"failed_only": True}).decode().splitlines()
        self.assertEqual([json.loads(line)["id"] for line in lines], [2])


class NamerTests(unittest.TestCase):
    def test_name_row_with_tables(self) -> None:
        from zv.names import Namer

        namer = Namer()  # zigpy may be missing here: fill the tables by hand
        namer.clusters = {0x0402: "Temperature Measurement", 0x0006: "On/Off"}
        namer.general = {0x0A: "Report_Attributes"}
        namer.cluster_commands = {(0x0006, "to_server", 0x01): "on"}
        namer.zdo = {0x8031: "Mgmt_Lqi_rsp"}
        ctx = Context(nwk_to_ieee=CTX.nwk_to_ieee, coordinator_nwk=0, coordinator_ieee=COORD_IEEE, namer=namer)

        row = convert((1.0, "incomingMessageHandler", 14, incoming_v14()), ctx)
        self.assertEqual((row["cluster_name"], row["command_name"]), ("Temperature Measurement", "Report_Attributes"))

        on_cmd = bytes([0x01, 0x05, 0x01])  # cluster specific, to server, TSN 5, command 0x01
        row = convert((1.0, "incomingMessageHandler", 14,
                       (InType.INCOMING_UNICAST, ApsFrame(clusterId=6), 0x1234, None, 0, 0, 1, 1, 0, on_cmd)), ctx)
        self.assertEqual(row["command_name"], "on")

        zdo = convert((1.0, "incomingMessageHandler", 14,
                       (InType.INCOMING_UNICAST, ApsFrame(profileId=0, clusterId=0x8031), 0x1234, None, 0, 0, 1, 1, 0, b"\x01\x00")), ctx)
        self.assertEqual((zdo["cluster_name"], zdo["command_name"]), ("ZDO", "Mgmt_Lqi_rsp"))


try:
    import zigpy  # noqa: F401

    HAVE_ZIGPY = True
except ImportError:
    HAVE_ZIGPY = False


@unittest.skipUnless(HAVE_ZIGPY, "zigpy is not installed")
class DecoderTests(unittest.TestCase):
    """Payloads taken from real captures where possible."""

    @classmethod
    def setUpClass(cls) -> None:
        from zv.decode import Decoder

        cls.decoder = Decoder()
        assert cls.decoder.available

    def decode(self, payload: bytes | str, cluster: int, profile: int = 0x0104, scales=None, ep: int = 1) -> dict:
        payload = bytes.fromhex(payload) if isinstance(payload, str) else payload
        frame = (InType.INCOMING_UNICAST, ApsFrame(profileId=profile, clusterId=cluster, sourceEndpoint=ep),
                 0x1234, None, 0, 0, 1, 1, 0, payload)
        ctx = Context(nwk_to_ieee=CTX.nwk_to_ieee, coordinator_nwk=0, coordinator_ieee=COORD_IEEE,
                      decoder=self.decoder, scales=scales or {})
        row = convert((1.0, "incomingMessageHandler", 14, frame), ctx)
        row["decoded"] = json.loads(row["decoded"]) if row["decoded"] else None
        return row

    def test_temperature_report_with_units(self) -> None:
        row = self.decode(REPORT, 0x0402)
        self.assertEqual(row["decode_status"], "full")
        attr = row["decoded"]["attributes"][0]
        self.assertEqual((attr["name"], attr["raw"], attr["value"], attr["unit"]), ("measured_value", 2150, 21.5, "°C"))
        self.assertEqual(row["summary"], "temperature 21.5 °C")
        self.assertEqual(row["decoded"]["issues"], [])

    def test_unknown_attributes_are_partial(self) -> None:
        # Tuya Basic report: app_version plus two manufacturer attributes without names.
        row = self.decode("089c0a01002048e2ff2038e4ff2000", 0x0000)
        self.assertEqual(row["decode_status"], "partial")
        self.assertIn("unknown attribute 0xFFE2", row["decoded"]["issues"])
        self.assertTrue(row["summary"].startswith("app_version 72"))

    def test_bad_arguments_keep_the_command(self) -> None:
        row = self.decode("08920a07f04802", 0x0300)  # unknown data type 0x02
        self.assertEqual(row["decode_status"], "partial")
        self.assertEqual(row["decoded"]["command"], "Report_Attributes")
        self.assertEqual(row["decoded"]["unparsed_hex"], "07f04802")

    def test_tuya_byte_strings(self) -> None:
        # Flood light: type 0x48 with a 1-byte length, which zigpy rejects.
        row = self.decode("08920a07f04800", 0x0300)
        self.assertEqual(row["summary"], "0xF007 (empty)")
        row = self.decode("08920a03f0480a00000e0d00000000c800", 0x0300)
        attr = row["decoded"]["attributes"][0]
        self.assertEqual((attr["type"], attr["raw"]), ("bytes (Tuya)", "00000e0d00000000c800"))
        self.assertEqual(row["decode_status"], "partial")
        self.assertNotIn("unparsed_hex", row["decoded"])

    def test_tuya_attributes_named_as_in_zigbee2mqtt(self) -> None:
        row = self.decode("08920a00f02000", 0x0300)
        self.assertEqual((row["decode_status"], row["summary"]), ("full", "Tuya color mode white"))
        row = self.decode("08920a00f021e803", 0x0008)
        self.assertEqual(row["summary"], "Tuya level 100 %")

    def test_enum_values_get_names(self) -> None:
        row = self.decode("18ad01080000300203000021327304000021016b070000218f00", 0x0300)
        self.assertEqual(row["decode_status"], "full")
        self.assertIn("color_mode Color_temperature", row["summary"])
        self.assertIn("color temperature 6993 K", row["summary"])

    def test_cluster_command(self) -> None:
        row = self.decode("09de00010000000000", 0x0500)  # IAS zone status change
        self.assertEqual(row["decode_status"], "full")
        self.assertEqual(row["decoded"]["fields"]["zone_status"], "Alarm_1")

    def test_power_uses_device_divisor(self) -> None:
        # Read_Attributes_rsp, active_power (0x050B) int16 = 1234
        payload = bytes([0x18, 0x01, 0x01, 0x0B, 0x05, 0x00, 0x29]) + (1234).to_bytes(2, "little")
        row = self.decode(payload, 0x0B04, scales={(SENSOR_IEEE, 1, 0x0B04): {"ac_power_multiplier": 1, "ac_power_divisor": 10}})
        attr = row["decoded"]["attributes"][0]
        self.assertEqual((attr["value"], attr["unit"]), (123.4, "W"))
        self.assertNotIn("scale_assumed", attr)
        unknown = self.decode(payload, 0x0B04)["decoded"]["attributes"][0]
        self.assertTrue(unknown["scale_assumed"])

    def test_default_response_names(self) -> None:
        # Real Tuya traffic (cluster 0xEF00, unknown to generic zigpy): don't guess names.
        self.assertEqual(self.decode("08150b0000", 0xEF00)["summary"], "set_data: SUCCESS")  # Tuya name
        self.assertEqual(self.decode("101f0b0200", 0xEF00)["summary"], "set_data_response: SUCCESS")
        self.assertEqual(self.decode("10150b0b00", 0xEF00)["summary"], "Default_Response: SUCCESS")
        # A device answering the coordinator's On/Off "on" (to client -> answers a server command).
        self.assertEqual(self.decode("18050b0100", 0x0006)["summary"], "on: SUCCESS")
        # The coordinator answering a Basic report.
        self.assertEqual(self.decode("10770b0a00", 0x0000)["summary"], "Report_Attributes: SUCCESS")

    def test_on_off_words(self) -> None:
        row = self.decode("18770a00001001", 0x0006)
        self.assertEqual(row["summary"], "on_off on")

    def test_zdo_device_announce(self) -> None:
        row = self.decode("05a1f0956879c49f38c1a480", 0x0013, profile=0)
        self.assertEqual(row["decode_status"], "full")
        self.assertEqual(row["decoded"]["fields"]["NWKAddr"], "0xF0A1")
        self.assertEqual(row["decoded"]["fields"]["IEEEAddr"], "a4:c1:38:9f:c4:79:68:95")

    def test_unknown_cluster_and_no_payload(self) -> None:
        row = self.decode("18010a00002001", 0xFC99)
        self.assertEqual(row["decode_status"], "partial")
        self.assertIn("unknown cluster 0xFC99", row["decoded"]["issues"])
        sent = convert((1.0, "messageSentHandler", 14,
                        (SlStatus.OK, OutType.OUTGOING_DIRECT, 0x1234, ApsFrame(), 1, b"")),
                       Context(decoder=self.decoder))
        self.assertIsNone(sent["decode_status"])
        self.assertIsNone(sent["decoded"])


class DecodeStoreTests(unittest.TestCase):
    """The undecoded filter and summary search, without needing zigpy."""

    def test_undecoded_filter_and_search(self) -> None:
        store = MessageStore(max_bytes=50 * 1024 * 1024)
        store.open()
        rows = [convert((float(i), "incomingMessageHandler", 14, incoming_v14()), CTX) for i in range(3)]
        rows[0].update(decode_status="full", summary="temperature 21.5 °C", decoded=json.dumps({"issues": []}))
        rows[1].update(decode_status="partial", summary="0xFFE2 56", decoded=json.dumps({"issues": ["x"]}))
        rows[2].update(decode_status="raw", decoded=json.dumps({"issues": ["y"]}))
        store.insert_many(rows)
        self.assertEqual([r["id"] for r in store.query({"undecoded": True})], [3, 2])
        self.assertEqual([r["id"] for r in store.query({"text": "temperature"})], [1])
        self.assertEqual(store.query({"text": "FFE2"})[0]["decoded"], {"issues": ["x"]})
        self.assertEqual(store.summary()["undecoded"], 2)
        store.close()


if __name__ == "__main__":
    unittest.main()
