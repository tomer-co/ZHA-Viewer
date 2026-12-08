"""Decode the Tuya cluster (0xEF00) used by Tuya "MCU" devices (TS0601 and others).

These devices don't use ZCL attributes: every value is a numbered data point (DP)
carried in a cluster command. The frame layout is the same for every device, so it
can always be decoded; what each DP *means* depends on the device and comes from
its ZHA quirk (`dp_to_attribute`), when it has one.

Pure Python: no zigpy needed, except for the optional quirk class passed in.

Frame layouts after the ZCL header (all multi-byte numbers big-endian):
- data commands: seq (uint16), then repeated: dp (uint8), type (uint8),
  length (uint16), value (length bytes).
- time sync 0x24: from the device, a uint16 request number; from the
  coordinator, length (uint16, 8), UTC seconds (uint32), local seconds (uint32).
- MCU version 0x11: seq (uint16), version (uint8: 2 bits major, 2 minor, 4 patch).
"""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

CLUSTER_ID = 0xEF00

COMMANDS = {
    0x00: "set_data",
    0x01: "get_data",
    0x02: "set_data_response",
    0x03: "query_data",
    0x04: "send_data",
    0x05: "active_status_report_alt",
    0x06: "active_status_report",
    0x10: "mcu_version_req",
    0x11: "mcu_version_rsp",
    0x12: "mcu_ota_notify",
    0x24: "time_sync",
    0x25: "internet_status",
}
DATA_COMMANDS = frozenset({0x00, 0x01, 0x02, 0x04, 0x05, 0x06})

DP_TYPES = {0: "raw", 1: "bool", 2: "value", 3: "string", 4: "enum", 5: "bitmap"}


def decode(
    command_id: int,
    from_device: bool,
    data: bytes,
    quirk_cluster: Any = None,
    endpoint: int | None = None,
) -> tuple[dict[str, Any] | None, str | None, list[str]]:
    """Return (decoded, summary, issues); decoded is None when nothing was understood."""
    name = COMMANDS.get(command_id)
    if name is None:
        return None, None, [f"Tuya command 0x{command_id:02X} not known"]
    if command_id in DATA_COMMANDS:
        return _data(name, data, quirk_cluster, endpoint)
    if command_id == 0x24:
        return _time(name, from_device, data)
    if command_id == 0x11 and len(data) >= 3:
        version = data[2]
        text = f"{version >> 6}.{(version >> 4) & 0x03}.{version & 0x0F}"
        fields = {"seq": int.from_bytes(data[:2], "big"), "version": text}
        return _with_rest({"command": name, "fields": fields}, data[3:]), f"MCU version {text}", _rest_issue(data[3:])
    if command_id == 0x10 and len(data) == 2:
        return {"command": name, "fields": {"seq": int.from_bytes(data, "big")}}, "MCU version request", []
    return {"command": name, "unparsed_hex": data.hex()}, None, [f"{name} contents not decoded"]


# -- data points ------------------------------------------------------------------
def _data(
    name: str, data: bytes, quirk_cluster: Any, endpoint: int | None
) -> tuple[dict[str, Any] | None, str | None, list[str]]:
    issues: list[str] = []
    if len(data) < 2:
        return {"command": name, "unparsed_hex": data.hex()}, None, ["Tuya data too short"]
    decoded: dict[str, Any] = {"command": name, "fields": {"seq": int.from_bytes(data[:2], "big")}}
    mapping = _dp_mapping(quirk_cluster)
    points: list[dict[str, Any]] = []
    pos = 2
    while pos < len(data):
        if len(data) - pos < 4:
            issues.append(f"{len(data) - pos} bytes left over")
            decoded["unparsed_hex"] = data[pos:].hex()
            break
        dp, dp_type = data[pos], data[pos + 1]
        length = int.from_bytes(data[pos + 2 : pos + 4], "big")
        raw = data[pos + 4 : pos + 4 + length]
        if len(raw) < length:
            issues.append(f"data point {dp} is cut short")
            decoded["unparsed_hex"] = data[pos:].hex()
            break
        pos += 4 + length
        point: dict[str, Any] = {"dp": dp, "type": DP_TYPES.get(dp_type, f"0x{dp_type:02X}")}
        try:
            point["raw"] = _value(dp_type, raw)
        except ValueError as err:
            issues.append(f"data point {dp}: {err}")
            point["raw"] = raw.hex()
            points.append(point)
            continue
        names = _names(mapping, quirk_cluster, dp, dp_type, point["raw"], endpoint)
        if names:
            point["names"] = names
        else:
            issues.append(f"data point {dp} has no name" + ("" if quirk_cluster else " (no quirk)"))
        points.append(point)
    decoded["datapoints"] = points
    return decoded, summary(points), issues


def _value(dp_type: int, raw: bytes) -> Any:
    if dp_type == 1:
        if len(raw) != 1:
            raise ValueError(f"bool with {len(raw)} bytes")
        return bool(raw[0])
    if dp_type == 2:
        if not 1 <= len(raw) <= 4:
            raise ValueError(f"value with {len(raw)} bytes")
        return int.from_bytes(raw, "big", signed=len(raw) == 4)
    if dp_type == 3:
        return raw.decode("utf-8", errors="replace")
    if dp_type in (4, 5):
        if not 1 <= len(raw) <= 4:
            raise ValueError(f"{DP_TYPES[dp_type]} with {len(raw)} bytes")
        return int.from_bytes(raw, "big")
    return raw.hex()


def _dp_mapping(quirk_cluster: Any) -> dict[int, list[Any]]:
    """The quirk's DP -> attribute mappings, each DP as a list."""
    table = getattr(quirk_cluster, "dp_to_attribute", None)
    if not isinstance(table, dict):
        return {}
    out: dict[int, list[Any]] = {}
    for dp, mappings in table.items():
        try:
            out[int(dp)] = list(mappings) if isinstance(mappings, (list, tuple)) else [mappings]
        except (TypeError, ValueError):
            continue
    return out


def _names(
    mapping: dict[int, list[Any]],
    quirk_cluster: Any,
    dp: int,
    dp_type: int,
    value: Any,
    endpoint: int | None,
) -> list[dict[str, Any]]:
    """What the quirk does with this DP: attribute names and converted values."""
    out: list[dict[str, Any]] = []
    for item in mapping.get(dp, []):
        attribute = getattr(item, "attribute_name", None)
        if not attribute:
            continue
        converted, ok = value, True
        converter = getattr(item, "converter", None)
        if converter is not None:
            try:
                converted = converter(_converter_arg(dp_type, value))
            except Exception:  # noqa: BLE001 - quirk code: show the raw value instead
                ok = False
        ep = getattr(item, "endpoint_id", None)
        cluster = getattr(item, "ep_attribute", None)
        attributes = attribute if isinstance(attribute, tuple) else (attribute,)
        values = converted if isinstance(attribute, tuple) and isinstance(converted, (tuple, list)) else (converted,)
        for index, attr in enumerate(attributes):
            entry: dict[str, Any] = {"name": str(attr), "cluster": cluster}
            if ep and ep != endpoint:
                entry["endpoint"] = int(ep)
            if ok and converter is not None and index < len(values):
                entry["value"] = values[index]
            out.append(entry)
    if out:
        return out
    # Older quirks (TuyaManufClusterAttributes) name the DP as attribute (type << 8) | dp.
    find = getattr(quirk_cluster, "find_attribute", None)
    if find is not None:
        try:
            attr_def = find((dp_type << 8) | dp)
        except Exception:  # noqa: BLE001
            attr_def = None
        if attr_def is not None:
            return [{"name": attr_def.name}]
    return []


def _converter_arg(dp_type: int, value: Any) -> Any:
    """Converters were written for zigpy's typed payload; give the closest plain value."""
    if dp_type == 0 and isinstance(value, str):
        return bytes.fromhex(value)
    return value


def summary(points: list[dict[str, Any]]) -> str | None:
    parts = []
    for point in points:
        names = point.get("names")
        if names:
            for entry in names:
                label = entry["name"] + (f"@{entry['endpoint']}" if entry.get("endpoint") else "")
                unit = entry.get("unit")
                parts.append(f"{label} {_fmt(entry.get('value', point['raw']))}" + (f" {unit}" if unit else ""))
        else:
            parts.append(f"dp{point['dp']} {_fmt(point['raw'])}")
    return ", ".join(parts) or None


def _fmt(value: Any) -> str:
    name = getattr(value, "name", None)
    if isinstance(name, str):
        return name
    if isinstance(value, float):
        return f"{round(value, 3):g}"
    return str(value)


# -- time --------------------------------------------------------------------------
def _time(name: str, from_device: bool, data: bytes) -> tuple[dict[str, Any] | None, str | None, list[str]]:
    if from_device or len(data) == 2:
        fields = {"request": int.from_bytes(data[:2], "big")} if len(data) >= 2 else {}
        decoded = _with_rest({"command": name, "fields": fields}, data[2:])
        return decoded, "time request", _rest_issue(data[2:])
    if len(data) < 10:
        return {"command": name, "unparsed_hex": data.hex()}, None, ["time sync too short"]
    utc = int.from_bytes(data[2:6], "big")
    local = int.from_bytes(data[6:10], "big")
    fields = {
        "utc": datetime.fromtimestamp(utc, UTC).strftime("%Y-%m-%d %H:%M:%S"),
        "local": datetime.fromtimestamp(local, UTC).strftime("%Y-%m-%d %H:%M:%S"),
        "utc_offset_h": round((local - utc) / 3600, 2),
    }
    decoded = _with_rest({"command": name, "fields": fields}, data[10:])
    return decoded, f"time {fields['local']} (UTC{fields['utc_offset_h']:+g})", _rest_issue(data[10:])


def _with_rest(decoded: dict[str, Any], rest: bytes) -> dict[str, Any]:
    if rest:
        decoded["unparsed_hex"] = rest.hex()
    return decoded


def _rest_issue(rest: bytes) -> list[str]:
    return [f"{len(rest)} bytes left over"] if rest else []
