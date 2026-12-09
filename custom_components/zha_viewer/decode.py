"""Decode ZCL and ZDO payloads into named fields, with readable units where known.

Runs in the database worker thread, never in the radio callback path. Uses the
cluster definitions ZHA applied to each device (including its quirk) when they are
passed in, and zigpy's generic ones otherwise; zigpy is imported lazily so the rest
of the package works without it. The Tuya cluster 0xEF00 is decoded by tuya.py.

Every decoded message gets a decode_status:
- "full":    every byte was understood and every attribute has a name.
- "partial": something was decoded, but `decoded.issues` lists what wasn't.
- "raw":     nothing could be decoded; only the hex payload is available.
Messages without a payload (sent messages with the default radio policy, routing,
joins) get no decode_status.
"""

from __future__ import annotations

from collections.abc import Callable
import enum
import json
import math
from typing import Any
import warnings

from . import tuya

DECODE_FULL = "full"
DECODE_PARTIAL = "partial"
DECODE_RAW = "raw"

ZDO_PROFILE = 0x0000
SUMMARY_MAX = 240

# Clusters whose values need the device's own multiplier/divisor attributes.
ELECTRICAL = 0x0B04
METERING = 0x0702
SCALE_ATTRIBUTES: dict[int, tuple[str, ...]] = {
    ELECTRICAL: (
        "ac_voltage_multiplier",
        "ac_voltage_divisor",
        "ac_current_multiplier",
        "ac_current_divisor",
        "ac_power_multiplier",
        "ac_power_divisor",
    ),
    METERING: ("multiplier", "divisor", "unit_of_measure"),
}

# (factor or function, unit, label). A function gets (raw, scales) and returns a
# (value, unit) pair, or None when it can't convert.
Converter = Callable[[float, dict[str, Any]], "tuple[float, str] | None"]


def _scaled(mult_attr: str, div_attr: str, unit: str, extra: float = 1.0) -> Converter:
    def convert(raw: float, scales: dict[str, Any]) -> tuple[float, str] | None:
        mult = scales.get(mult_attr) or 1
        div = scales.get(div_attr) or 1
        return raw * mult / div * extra, unit

    return convert


def _metering(extra: float, unit: str) -> Converter:
    def convert(raw: float, scales: dict[str, Any]) -> tuple[float, str] | None:
        # unit_of_measure 0 is kWh (kW for demand); other units are left alone.
        uom = scales.get("unit_of_measure")
        if uom is not None and int(uom) != 0:
            return None
        mult = scales.get("multiplier") or 1
        div = scales.get("divisor") or 1
        return raw * mult / div * extra, unit

    return convert


def _lux(raw: float, _scales: dict[str, Any]) -> tuple[float, str] | None:
    if raw <= 0:
        return 0.0, "lx"
    return 10 ** ((raw - 1) / 10000), "lx"


def _mireds(raw: float, _scales: dict[str, Any]) -> tuple[float, str] | None:
    return (1_000_000 / raw, "K") if raw > 0 else None


# (cluster_id, attribute name) -> (factor | converter, unit, label)
UNITS: dict[tuple[int, str], tuple[float | Converter, str, str | None]] = {
    (0x0001, "battery_percentage_remaining"): (0.5, "%", "battery"),
    (0x0001, "battery_voltage"): (0.1, "V", "battery voltage"),
    (0x0002, "current_temperature"): (1, "°C", "device temperature"),
    (0x0008, "current_level"): (100 / 254, "%", "level"),
    (0x0201, "local_temperature"): (0.01, "°C", "temperature"),
    (0x0201, "occupied_heating_setpoint"): (0.01, "°C", "heating setpoint"),
    (0x0201, "occupied_cooling_setpoint"): (0.01, "°C", "cooling setpoint"),
    (0x0201, "unoccupied_heating_setpoint"): (0.01, "°C", "unoccupied heating setpoint"),
    (0x0300, "current_x"): (1 / 65535, "", "x"),
    (0x0300, "current_y"): (1 / 65535, "", "y"),
    (0x0300, "color_temperature"): (_mireds, "K", "color temperature"),
    (0x0400, "measured_value"): (_lux, "lx", "illuminance"),
    (0x0402, "measured_value"): (0.01, "°C", "temperature"),
    (0x0403, "measured_value"): (1, "hPa", "pressure"),
    (0x0404, "measured_value"): (0.1, "m³/h", "flow"),
    (0x0405, "measured_value"): (0.01, "%", "humidity"),
    (0x0408, "measured_value"): (0.01, "%", "soil moisture"),
    (0x040D, "measured_value"): (1_000_000, "ppm", "CO2"),
    (0x042A, "measured_value"): (1, "µg/m³", "PM2.5"),
    (ELECTRICAL, "rms_voltage"): (_scaled("ac_voltage_multiplier", "ac_voltage_divisor", "V"), "V", "voltage"),
    (ELECTRICAL, "rms_current"): (_scaled("ac_current_multiplier", "ac_current_divisor", "A"), "A", "current"),
    (ELECTRICAL, "active_power"): (_scaled("ac_power_multiplier", "ac_power_divisor", "W"), "W", "power"),
    (ELECTRICAL, "apparent_power"): (_scaled("ac_power_multiplier", "ac_power_divisor", "VA"), "VA", "apparent power"),
    (ELECTRICAL, "power_factor"): (1, "%", "power factor"),
    (ELECTRICAL, "ac_frequency"): (1, "Hz", "frequency"),
    (METERING, "current_summ_delivered"): (_metering(1, "kWh"), "kWh", "energy"),
    (METERING, "current_summ_received"): (_metering(1, "kWh"), "kWh", "energy returned"),
    (METERING, "instantaneous_demand"): (_metering(1000, "W"), "W", "power"),
}

# Friendlier words for some values.
VALUE_NAMES: dict[tuple[int, str], dict[Any, str]] = {
    (0x0006, "on_off"): {"false": "off", "true": "on", False: "off", True: "on"},
    (0x0300, "tuya_rgb_mode"): {0: "white", 1: "color"},
}

VALUE_LABELS: dict[tuple[int, str], str] = {(0x0300, "tuya_rgb_mode"): "Tuya color mode"}

# Tuya attributes on standard clusters that no zigpy cluster or quirk defines.
# Names and meanings as Zigbee2MQTT uses them (zigbee-herdsman-converters, lib/tuya.ts).
TUYA_ATTRIBUTES: dict[tuple[int, int], str] = {
    (0x0008, 0xF000): "tuya_brightness",  # 0-1000
    (0x0300, 0xF000): "tuya_rgb_mode",  # 0 white (color temperature), 1 color
    (0x0300, 0xF001): "tuya_brightness",
}
UNITS[(0x0008, "tuya_brightness")] = (0.1, "%", "Tuya level")

TUYA_BYTES = 0x48  # Tuya sends private values as type "array" with a 1-byte length

# Attributes whose scale depends on device attributes: marked when those are unknown.
SCALE_DEPENDS: dict[tuple[int, str], tuple[str, str]] = {
    (ELECTRICAL, "rms_voltage"): ("ac_voltage_multiplier", "ac_voltage_divisor"),
    (ELECTRICAL, "rms_current"): ("ac_current_multiplier", "ac_current_divisor"),
    (ELECTRICAL, "active_power"): ("ac_power_multiplier", "ac_power_divisor"),
    (ELECTRICAL, "apparent_power"): ("ac_power_multiplier", "ac_power_divisor"),
    (METERING, "current_summ_delivered"): ("multiplier", "divisor"),
    (METERING, "current_summ_received"): ("multiplier", "divisor"),
    (METERING, "instantaneous_demand"): ("multiplier", "divisor"),
}

# Global commands that carry attribute records.
_ATTRIBUTE_COMMANDS = {
    "Read_Attributes",
    "Read_Attributes_rsp",
    "Write_Attributes",
    "Write_Attributes_Undivided",
    "Write_Attributes_No_Response",
    "Write_Attributes_rsp",
    "Report_Attributes",
    "Configure_Reporting",
    "Configure_Reporting_rsp",
    "Read_Reporting_Configuration",
    "Read_Reporting_Configuration_rsp",
}


def _round(value: float) -> float:
    if not math.isfinite(value):
        return value
    if value == int(value):
        return int(value)
    magnitude = abs(value)
    digits = 0 if magnitude >= 1000 else 2 if magnitude >= 10 else 3 if magnitude >= 1 else 4
    return round(value, digits)


class Decoder:
    """Payload decoder built once from zigpy's definitions."""

    def __init__(self) -> None:
        self.available = False
        try:
            self._load()
            self.available = True
        except Exception:  # noqa: BLE001 - decoding is optional
            pass

    def _load(self) -> None:
        import zigpy.types as t
        from zigpy.zcl import Cluster, foundation
        from zigpy.zdo import types as zdo_types

        self._t = t
        self._foundation = foundation
        self._zdo = zdo_types
        self._registry: dict[int, Any] = {int(k): v for k, v in Cluster._registry.items()}  # noqa: SLF001
        # Quirks name a Tuya data point's target cluster by its ep_attribute ("power").
        self._by_ep_attribute: dict[str, int] = {}
        for cid, cls in sorted(self._registry.items()):
            name = getattr(cls, "ep_attribute", None)
            if isinstance(name, str):
                self._by_ep_attribute.setdefault(name, cid)

    # -- entry point -------------------------------------------------------
    def decode_row(
        self,
        row: dict[str, Any],
        scales: dict[Any, dict[str, Any]] | None = None,
        clusters: dict[Any, Any] | None = None,
    ) -> None:
        """Fill decoded, summary and decode_status on a record in place.

        clusters: (ieee, endpoint, cluster_id, "in" | "out") -> the cluster class ZHA
        uses for that device ("in" = server side), so quirk definitions apply.
        """
        if row.get("kind") not in ("rx", "tx") or not row.get("payload_hex"):
            return
        issues: list[str] = []
        decoded: dict[str, Any] | None = None
        summary: str | None = None
        if not self.available:
            issues.append("zigpy is not available")
        else:
            try:
                payload = bytes.fromhex(row["payload_hex"])
                if row.get("profile") == ZDO_PROFILE:
                    decoded, summary = self._zdo_frame(row, payload, issues)
                elif row.get("frame_kind") in ("zcl_global", "zcl_cluster"):
                    ep = row.get("src_ep") if row.get("direction") == "in" else row.get("dst_ep")
                    ieee = row.get("src_ieee") if row.get("direction") == "in" else row.get("dst_ieee")
                    device_scales = (scales or {}).get((ieee, ep, row.get("cluster")), {})
                    decoded, summary = self._zcl_frame(
                        row, payload, device_scales, issues, (clusters or {}), ieee, ep
                    )
                else:
                    issues.append(f"not a ZCL or ZDO frame ({row.get('frame_kind')})")
            except Exception as err:  # noqa: BLE001 - keep the raw payload instead
                issues.append(f"decode failed: {err!r}")
                decoded = None
        if decoded is None:
            status = DECODE_RAW
            decoded = {}
        else:
            status = DECODE_PARTIAL if issues else DECODE_FULL
        decoded["issues"] = list(dict.fromkeys(issues))
        if row.get("cluster") == tuya.CLUSTER_ID and row.get("profile") != ZDO_PROFILE and not row.get("cluster_name"):
            row["cluster_name"] = "Tuya"
        row["decoded"] = json.dumps(decoded, ensure_ascii=False, default=str)
        row["summary"] = (summary or "")[:SUMMARY_MAX] or None
        row["decode_status"] = status

    # -- ZDO ---------------------------------------------------------------
    def _zdo_frame(
        self, row: dict[str, Any], payload: bytes, issues: list[str]
    ) -> tuple[dict[str, Any] | None, str | None]:
        cluster = row.get("cluster")
        schema = self._zdo.CLUSTERS.get(cluster)
        if schema is None:
            issues.append(f"unknown ZDO command 0x{cluster:04X}")
            return None, None
        names, types = schema
        args, rest = self._t.deserialize(payload[1:], types)
        fields = {name: self._plain(value) for name, value in zip(names, args, strict=False)}
        if rest:
            issues.append(f"{len(rest)} bytes left over")
        decoded = {"command": self._zdo.ZDOCmd(cluster).name, "fields": fields}
        if rest:
            decoded["unparsed_hex"] = rest.hex()
        return decoded, _fields_summary(fields)

    # -- ZCL ---------------------------------------------------------------
    def _zcl_frame(
        self,
        row: dict[str, Any],
        payload: bytes,
        scales: dict[str, Any],
        issues: list[str],
        clusters: dict[Any, Any] | None = None,
        ieee: str | None = None,
        ep: int | None = None,
    ) -> tuple[dict[str, Any] | None, str | None]:
        f = self._foundation
        hdr, rest = f.ZCLHeader.deserialize(payload)
        cluster_id = row.get("cluster")
        to_client = hdr.direction == f.Direction.Server_to_Client
        # The device is the server side when it sends to a client, or receives from one.
        side = "in" if to_client == (row.get("direction") == "in") else "out"
        device_cls = (clusters or {}).get((ieee, ep, cluster_id, side))
        cls = device_cls or self._registry.get(cluster_id)
        manufacturer = hdr.manufacturer if hdr.frame_control.is_manufacturer_specific else None

        if (
            cluster_id == tuya.CLUSTER_ID
            and hdr.frame_control.frame_type == f.FrameType.CLUSTER_COMMAND
            and manufacturer is None
        ):
            return self._tuya_frame(row, hdr, rest, device_cls, ep, issues)

        if hdr.frame_control.frame_type == f.FrameType.CLUSTER_COMMAND:
            if cls is None:
                issues.append(f"unknown cluster 0x{cluster_id:04X}")
                return None, None
            commands = (
                cls.client_commands
                if hdr.direction == f.Direction.Server_to_Client
                else cls.server_commands
            )
            command = commands.get(hdr.command_id)
            if command is None or manufacturer is not None:
                issues.append(
                    f"{'manufacturer-specific ' if manufacturer is not None else ''}"
                    f"cluster command 0x{int(hdr.command_id):02X} not known"
                )
                return None, None
            name, schema = command.name, command.schema
        else:
            try:
                general = f.GeneralCommand(hdr.command_id)
            except ValueError:
                issues.append(f"unknown global command 0x{int(hdr.command_id):02X}")
                return None, None
            name, schema = general.name, f.GENERAL_COMMANDS[general].schema

        decoded: dict[str, Any] = {"command": name}
        # Names the generic tables don't have (clusters and commands from a quirk).
        if not row.get("cluster_name") and cls is not None and isinstance(getattr(cls, "name", None), str):
            row["cluster_name"] = cls.name
        if not row.get("command_name"):
            row["command_name"] = name
        if device_cls is not None and not _is_generic(device_cls):
            decoded["definition"] = f"{device_cls.__module__}.{device_cls.__name__}"
        try:
            args, left = schema.deserialize(rest)
            records = None
        except Exception as err:  # noqa: BLE001 - the header is still worth showing
            records, left = (
                self._lenient_records(rest, name == "Read_Attributes_rsp", issues)
                if name in ("Report_Attributes", "Read_Attributes_rsp")
                else (None, rest)
            )
            if not records:
                issues.append(f"{name} arguments could not be decoded: {err}")
                decoded["unparsed_hex"] = rest.hex()
                return decoded, None
        if left:
            issues.append(f"{len(left)} bytes left over")
            decoded["unparsed_hex"] = left.hex()

        if name in _ATTRIBUTE_COMMANDS:
            if records is None:
                records = []
                for fld in getattr(args, "fields", []):
                    value = getattr(args, fld.name, None)
                    if isinstance(value, list):
                        records.extend(value)
            attrs = self._attribute_records(cls, cluster_id, manufacturer, records, scales, issues)
            decoded["attributes"] = attrs
            return decoded, _attributes_summary(name, attrs)

        fields = {
            fld.name: self._plain(getattr(args, fld.name, None)) for fld in getattr(args, "fields", [])
        }
        decoded["fields"] = fields
        if name == "Default_Response":
            answered = self._command_name(cls, row.get("zcl_direction"), fields.get("command_id"))
            if answered is None and cluster_id == tuya.CLUSTER_ID:
                answered = tuya.COMMANDS.get(fields.get("command_id"))
            fields["command_name"] = answered
            cmd = answered or f"0x{fields.get('command_id') or 0:02X}"
            return decoded, f"{cmd}: {fields.get('status')}"
        return decoded, _fields_summary(fields)

    def _tuya_frame(
        self, row: dict[str, Any], hdr: Any, rest: bytes, device_cls: Any, ep: int | None, issues: list[str]
    ) -> tuple[dict[str, Any] | None, str | None]:
        from_device = row.get("direction") == "in"
        decoded, summary, tuya_issues = tuya.decode(int(hdr.command_id), from_device, rest, device_cls, ep)
        issues.extend(tuya_issues)
        if decoded is None:
            return None, None
        if device_cls is not None and not _is_generic(device_cls):
            decoded["definition"] = f"{device_cls.__module__}.{device_cls.__name__}"
        points = decoded.get("datapoints", [])
        for point in points:
            for entry in point.get("names", []):
                if "value" in entry:
                    entry["value"] = self._plain(entry["value"])
                self._tuya_units(entry, point)
        if any("unit" in e for p in points for e in p.get("names", [])):
            summary = tuya.summary(points)
        if not row.get("command_name"):
            row["command_name"] = decoded["command"]
        return decoded, summary

    def _tuya_units(self, entry: dict[str, Any], point: dict[str, Any]) -> None:
        """Units for a data point mapped to a ZCL attribute (battery 200 -> 100 %)."""
        cluster_id = self._by_ep_attribute.get(entry.get("cluster") or "")
        if cluster_id is None:
            return
        item = {"name": entry.get("name"), "raw": entry.get("value", point.get("raw"))}
        self._add_units(item, cluster_id, {})
        if item.get("unit"):
            entry["zcl_value"], entry["value"], entry["unit"] = item["raw"], item["value"], item["unit"]

    def _command_name(self, cls: Any, direction: str | None, command_id: Any) -> str | None:
        """Name the command a Default_Response answers.

        The answered command went the other way: a response to the client answers a
        command to the server. The frame doesn't say whether that command was a
        cluster command or a global one, so global names are only used for the
        global commands that get a Default_Response (reports, and the Default_Response
        some Tuya devices wrongly answer). Otherwise the id is left unnamed rather
        than guessed.
        """
        if command_id is None:
            return None
        if cls is not None:
            table = cls.server_commands if direction == "to_client" else cls.client_commands
            if command_id in table:
                return table[command_id].name
        if command_id in (0x0A, 0x0B):
            return self._foundation.GeneralCommand(command_id).name
        return None

    def _attribute_records(
        self,
        cls: Any,
        cluster_id: int,
        manufacturer: int | None,
        records: list[Any],
        scales: dict[str, Any],
        issues: list[str],
    ) -> list[dict[str, Any]]:
        """One entry per attribute, whatever the command's record layout."""
        if cls is None:
            issues.append(f"unknown cluster 0x{cluster_id:04X}")
        out: list[dict[str, Any]] = []
        for rec in records:
            item: dict[str, Any] = {}
            attrid = rec if isinstance(rec, int) and not isinstance(rec, enum.Enum) else getattr(rec, "attrid", None)
            attr_def = None
            if attrid is not None:
                item["id"] = int(attrid)
                attr_def = self._attr_def(cls, attrid, manufacturer)
                item["name"] = attr_def.name if attr_def is not None else None
                if item["name"] is None:
                    item["name"] = TUYA_ATTRIBUTES.get((cluster_id, int(attrid)))
                    if item["name"]:
                        item["note"] = "Tuya-specific attribute, named as in Zigbee2MQTT"
                if item["name"] is None and cls is not None:
                    issues.append(f"unknown attribute 0x{int(attrid):04X}")
            status = getattr(rec, "status", None)
            if status is not None:
                item["status"] = self._plain(status)
            for key in ("direction", "min_interval", "max_interval", "reportable_change", "timeout"):
                if getattr(rec, key, None) is not None:
                    item[key] = self._plain(getattr(rec, key))
            tv = getattr(rec, "value", None)
            if isinstance(tv, self._foundation.TypeValue):
                item["type"] = self._type_name(tv.type)
                item["raw"] = self._plain(self._typed(attr_def, tv.value))
                self._add_units(item, cluster_id, scales)
            elif isinstance(rec, _Record) and rec.type is not None:
                item["type"] = rec.type
                item["raw"] = self._plain(rec.raw)
                self._add_units(item, cluster_id, scales)
            if not item.get("name") and attrid is None:
                item["record"] = self._plain(rec)
            out.append(item)
        return out

    def _lenient_records(
        self, data: bytes, with_status: bool, issues: list[str]
    ) -> tuple[list[_Record], bytes]:
        """Attribute records one at a time, for reports zigpy rejects as a whole.

        Tuya devices send private values with type 0x48 ("array") but lay them out as a
        1-byte length and that many bytes; those are kept as a byte string. Parsing
        stops at the first record that still can't be read, leaving its bytes over.
        """
        f = self._foundation
        records: list[_Record] = []
        while len(data) >= 3:
            start = data
            attrid = int.from_bytes(data[:2], "little")
            data = data[2:]
            status: Any = None
            if with_status:
                try:
                    status = f.Status(data[0])
                except ValueError:
                    status = data[0]
                data = data[1:]
                if status != 0:
                    records.append(_Record(attrid, status))
                    continue
            if not data:
                return records, start
            type_id, data = data[0], data[1:]
            if type_id == TUYA_BYTES and data and len(data) >= 1 + data[0]:
                size = data[0]
                records.append(_Record(attrid, status, "bytes (Tuya)", data[1 : 1 + size]))
                issues.append(f"0x{attrid:04X} uses Tuya's own layout for type 0x48 (1-byte length)")
                data = data[1 + size :]
                continue
            try:
                kind = f.DataType.from_type_id(type_id)
                value, data = kind.type.deserialize(data)
            except Exception:  # noqa: BLE001 - leave the rest as raw bytes
                return records, start
            records.append(_Record(attrid, status, kind.name, value))
        return records, data

    def _attr_def(self, cls: Any, attrid: int, manufacturer: int | None) -> Any:
        if cls is None:
            return None
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                return cls.find_attribute(int(attrid), manufacturer_code=manufacturer)
        except (KeyError, TypeError, IndexError):
            return None

    @staticmethod
    def _typed(attr_def: Any, value: Any) -> Any:
        """Give enum and bitmap values their attribute's own type, so they get names."""
        kind = getattr(attr_def, "type", None)
        if (
            isinstance(kind, type)
            and issubclass(kind, enum.Enum)
            and isinstance(value, int)
            and not isinstance(value, kind)
        ):
            try:
                return kind(int(value))
            except (ValueError, TypeError):
                return value
        return value

    def _type_name(self, type_id: Any) -> str | None:
        try:
            return self._foundation.DataType.from_type_id(type_id).name
        except Exception:  # noqa: BLE001
            return None

    def _add_units(self, item: dict[str, Any], cluster_id: int, scales: dict[str, Any]) -> None:
        # The record itself may carry the scale (a read of the divisor attributes).
        name, raw = item.get("name"), item.get("raw")
        words = VALUE_NAMES.get((cluster_id, name))
        if words is not None and raw in words:
            item["value"], item["unit"] = words[raw], ""
            if (cluster_id, name) in VALUE_LABELS:
                item["label"] = VALUE_LABELS[(cluster_id, name)]
            return
        rule = UNITS.get((cluster_id, name)) if name else None
        if rule is None or not isinstance(raw, (int, float)) or isinstance(raw, bool):
            return
        factor, unit, label = rule
        try:
            if callable(factor):
                result = factor(float(raw), scales)
                if result is None:
                    return
                value, unit = result
            else:
                value = raw * factor
        except (ArithmeticError, ValueError):
            return
        item["value"] = _round(float(value))
        item["unit"] = unit
        if label:
            item["label"] = label
        depends = SCALE_DEPENDS.get((cluster_id, name))
        if depends and not all(scales.get(a) for a in depends):
            item["scale_assumed"] = True

    # -- values ------------------------------------------------------------
    def _plain(self, value: Any) -> Any:
        """Turn zigpy values into JSON-friendly ones."""
        t = self._t
        if value is None or isinstance(value, bool):
            return value
        if isinstance(value, self._foundation.TypeValue):
            return self._plain(value.value)
        if isinstance(value, enum.Flag):
            if value.name:
                return value.name
            return "none" if int(value) == 0 else f"0x{int(value):X}"
        if isinstance(value, enum.Enum):
            return value.name
        if isinstance(value, t.EUI64):
            return str(value)
        if isinstance(value, t.NWK):
            return f"0x{int(value):04X}"
        if isinstance(value, (bytes, bytearray)):
            return bytes(value).hex()
        if isinstance(value, str):
            return str(value)
        if isinstance(value, float):
            return value if math.isfinite(value) else None
        if isinstance(value, int):
            return int(value)
        if isinstance(value, t.Struct):
            return {f.name: self._plain(getattr(value, f.name, None)) for f in value.fields}
        if isinstance(value, (list, tuple)):
            return [self._plain(v) for v in value]
        if hasattr(value, "__dict__"):
            return {k: self._plain(v) for k, v in vars(value).items() if not k.startswith("_")}
        return repr(value)


class _Record:
    """An attribute record read by _lenient_records."""

    __slots__ = ("attrid", "status", "type", "raw")

    def __init__(self, attrid: int, status: Any, type_name: str | None = None, raw: Any = None) -> None:
        self.attrid, self.status, self.type, self.raw = attrid, status, type_name, raw


def _is_generic(cls: Any) -> bool:
    """A class from zigpy itself rather than from a quirk."""
    return cls.__module__.startswith("zigpy.")


# -- summaries ---------------------------------------------------------------
def _fmt(value: Any) -> str:
    if isinstance(value, float):
        return f"{_round(value)}"
    if isinstance(value, dict):
        return "{" + ", ".join(f"{k}={_fmt(v)}" for k, v in value.items()) + "}"
    if isinstance(value, list):
        return "[" + ", ".join(_fmt(v) for v in value) + "]"
    return str(value)


def _fields_summary(fields: dict[str, Any]) -> str | None:
    if not fields:
        return None
    return ", ".join(f"{k}={_fmt(v)}" for k, v in fields.items())


def _attr_label(item: dict[str, Any]) -> str:
    if "id" not in item:
        return "all"
    return item.get("label") or item.get("name") or f"0x{item['id']:04X}"


def _attributes_summary(command: str, attrs: list[dict[str, Any]]) -> str | None:
    parts: list[str] = []
    for item in attrs:
        label = _attr_label(item)
        status = item.get("status")
        if command in ("Read_Attributes", "Read_Reporting_Configuration"):
            parts.append(label)
        elif command.startswith("Configure_Reporting") and "min_interval" in item:
            parts.append(f"{label} every {item['min_interval']}–{item.get('max_interval')} s")
        elif status not in (None, "SUCCESS") and "raw" not in item:
            parts.append(f"{label} {status}")
        elif "value" in item:
            approx = "~" if item.get("scale_assumed") else ""
            parts.append(f"{label} {approx}{_fmt(item['value'])}{(' ' + item['unit']) if item['unit'] else ''}")
        elif "raw" in item:
            parts.append(f"{label} {_fmt(item['raw']) if item['raw'] != '' else '(empty)'}")
        elif status is not None:
            parts.append(f"{label} {status}")
        else:
            parts.append(label)
    if not parts:
        return None
    text = ", ".join(parts)
    if command == "Read_Attributes":
        return "read " + text
    return text
