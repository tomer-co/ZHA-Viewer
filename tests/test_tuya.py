"""Tests for the Tuya cluster decoder and quirk-aware decoding (real payloads from captures)."""

from __future__ import annotations

import enum
import json
from pathlib import Path
import sys
import types
import unittest

if "zv" not in sys.modules:
    _pkg = types.ModuleType("zv")
    _pkg.__path__ = [str(Path(__file__).resolve().parents[1] / "custom_components" / "zha_viewer")]
    sys.modules["zv"] = _pkg

from zv import tuya  # noqa: E402

try:
    import zigpy  # noqa: F401

    HAVE_ZIGPY = True
except ImportError:
    HAVE_ZIGPY = False


class Mapping:
    """Shaped like zhaquirks' DPToAttributeMapping."""

    def __init__(self, ep_attribute, attribute_name, converter=None, endpoint_id=None):
        self.ep_attribute = ep_attribute
        self.attribute_name = attribute_name
        self.converter = converter
        self.endpoint_id = endpoint_id


class ValveState(enum.IntEnum):
    manual = 0
    auto = 1
    idle = 2


class FakeValveCluster:
    """A quirk cluster class for a 2-valve Tuya device."""

    dp_to_attribute = {
        1: Mapping("on_off", "on_off"),
        2: Mapping("on_off", "on_off", endpoint_id=2),
        59: Mapping("power", "battery_percentage_remaining", converter=lambda x: x * 2),
        104: [Mapping("tuya_valve", "work_state", converter=ValveState)],
        13: Mapping("tuya_valve", "countdown", converter=lambda x: 1 / 0),  # broken quirk code
    }


def payload(hex_frame: str) -> bytes:
    """The bytes after a 3-byte ZCL header."""
    return bytes.fromhex(hex_frame)[3:]


class TuyaTests(unittest.TestCase):
    def test_report_without_quirk(self) -> None:
        decoded, summary, issues = tuya.decode(0x02, True, payload("091f02007c0101000101"))
        self.assertEqual(decoded["command"], "set_data_response")
        self.assertEqual(decoded["fields"], {"seq": 0x7C})
        self.assertEqual(decoded["datapoints"], [{"dp": 1, "type": "bool", "raw": True}])
        self.assertEqual(summary, "dp1 True")
        self.assertEqual(issues, ["data point 1 has no name (no quirk)"])

    def test_value_and_enum(self) -> None:
        decoded, summary, _ = tuya.decode(0x02, True, payload("092202007f3b0200040000002c"))
        self.assertEqual(decoded["datapoints"][0], {"dp": 59, "type": "value", "raw": 44})
        decoded, _, _ = tuya.decode(0x02, True, payload("09240200816904000100"))
        self.assertEqual(decoded["datapoints"][0], {"dp": 105, "type": "enum", "raw": 0})

    def test_names_from_quirk(self) -> None:
        cls = FakeValveCluster
        _, summary, issues = tuya.decode(0x02, True, payload("092202007f3b0200040000002c"), cls, 1)
        self.assertEqual((summary, issues), ("battery_percentage_remaining 88", []))
        decoded, summary, _ = tuya.decode(0x00, False, payload("01160000210201000101"), cls, 1)
        self.assertEqual(decoded["command"], "set_data")
        self.assertEqual(decoded["datapoints"][0]["names"], [{"name": "on_off", "cluster": "on_off", "endpoint": 2}])
        self.assertEqual(summary, "on_off@2 True")
        _, summary, _ = tuya.decode(0x02, True, payload("09240200816804000102"), cls, 1)
        self.assertEqual(summary, "work_state idle")
        # A converter that raises: the name stays, the raw value is shown.
        decoded, summary, issues = tuya.decode(0x02, True, payload("0925020082" + "0d020004" + "0000000a"), cls, 1)
        self.assertEqual((summary, issues), ("countdown 10", []))
        self.assertNotIn("value", decoded["datapoints"][0]["names"][0])

    def test_time_sync(self) -> None:
        decoded, summary, issues = tuya.decode(0x24, True, payload("0949249b00"))
        self.assertEqual((decoded["fields"], summary, issues), ({"request": 0x9B00}, "time request", []))
        decoded, summary, issues = tuya.decode(0x24, False, payload("011c2400086b17b8e56b17d505"))
        self.assertEqual(decoded["fields"]["utc_offset_h"], 2)
        self.assertEqual(decoded["fields"]["utc"], "2026-12-08 07:59:33")
        self.assertEqual(summary, "time 2026-12-08 09:59:33 (UTC+2)")
        self.assertEqual(issues, [])

    def test_bad_frames(self) -> None:
        decoded, _, issues = tuya.decode(0x02, True, payload("091f02007c01010002"))  # length 2, 1 byte left
        self.assertEqual(issues, ["data point 1 is cut short"])
        self.assertEqual(decoded["unparsed_hex"], "01010002")
        self.assertEqual(tuya.decode(0x77, True, b"\x00")[0], None)
        _, _, issues = tuya.decode(0x02, True, payload("091f02007c0102000101"))  # bool as value: 1 byte is ok
        self.assertEqual(issues, ["data point 1 has no name (no quirk)"])
        _, _, issues = tuya.decode(0x02, True, payload("091f02007c01010002" + "0101"))
        self.assertEqual(issues, ["data point 1: bool with 2 bytes"])


@unittest.skipUnless(HAVE_ZIGPY, "zigpy not installed")
class QuirkDecoderTests(unittest.TestCase):
    def setUp(self) -> None:
        from zv.decode import Decoder
        from zv.records import COLUMNS

        self.decoder = Decoder()
        self.columns = COLUMNS

    def row(self, payload_hex: str, cluster: int, direction: str = "in", **extra) -> dict:
        row = dict.fromkeys(self.columns)
        row.update(
            kind="rx" if direction == "in" else "tx", direction=direction, profile=0x0104, cluster=cluster,
            payload_hex=payload_hex, src_ieee="dev", dst_ieee="coord", src_ep=1, dst_ep=1,
            frame_kind="zcl_cluster" if int(payload_hex[:2], 16) & 0x03 else "zcl_global",
        )
        if direction == "out":
            row.update(src_ieee="coord", dst_ieee="dev")
        row.update(extra)
        return row

    def test_quirk_attributes(self) -> None:
        from zigpy.zcl.clusters.general import OnOff
        from zigpy.zcl.foundation import BaseAttributeDefs, ZCLAttributeDef
        import zigpy.types as t

        class BacklightOnOff(OnOff):
            _skip_registry = True  # like a quirk's CustomCluster

            class AttributeDefs(OnOff.AttributeDefs):
                backlight_mode = ZCLAttributeDef(id=0x8001, type=t.enum8)

        assert BaseAttributeDefs  # imported for the class body
        row = self.row("08f70a01803001", 0x0006)  # Pantry Light: 0x8001 = 1
        self.decoder.decode_row(row)
        self.assertEqual(row["decode_status"], "partial")
        row = self.row("08f70a01803001", 0x0006)
        self.decoder.decode_row(row, None, {("dev", 1, 0x0006, "in"): BacklightOnOff})
        self.assertEqual(row["decode_status"], "full")
        self.assertEqual(row["summary"], "backlight_mode undefined_0x01")  # enum8 without names
        self.assertTrue(json.loads(row["decoded"])["definition"].endswith("BacklightOnOff"))

    def test_tuya_rows(self) -> None:
        row = self.row("091f02007c0101000101", 0xEF00, command_id=2)
        self.decoder.decode_row(row, None, {("dev", 1, 0xEF00, "in"): FakeValveCluster})
        self.assertEqual((row["cluster_name"], row["command_name"]), ("Tuya", "set_data_response"))
        self.assertEqual((row["summary"], row["decode_status"]), ("on_off True", "full"))
        # A data point mapped to a ZCL attribute gets its units (smoke detector, battery enum 2 -> 200).
        class SmokeCluster:
            dp_to_attribute = {14: Mapping("power", "battery_percentage_remaining", converter=lambda x: {2: 200}[x])}

        row = self.row("09cb02059b0e04000102", 0xEF00, command_id=2)
        self.decoder.decode_row(row, None, {("dev", 1, 0xEF00, "in"): SmokeCluster})
        self.assertEqual(row["summary"], "battery_percentage_remaining 100 %")
        entry = json.loads(row["decoded"])["datapoints"][0]["names"][0]
        self.assertEqual((entry["zcl_value"], entry["value"], entry["unit"]), (200, 100, "%"))
        # ZHA's acknowledgement of a time sync is named, with or without a quirk.
        ack = self.row("10370b2400", 0xEF00, direction="out", zcl_direction="to_server")
        self.decoder.decode_row(ack)
        self.assertEqual(ack["summary"], "time_sync: SUCCESS")


if __name__ == "__main__":
    unittest.main()
