"""Turn raw EZSP callback frames into flat message records.

Runs in the database worker thread, never in the callback path. Uses duck typing on
the bellows objects (enums expose `.name`, ints convert with `int()`), so it has no
bellows or Home Assistant imports and can be unit tested with simple fakes.

Argument layouts follow bellows 1.3.0 `ControllerApplication.ezsp_callback_handler`.
"""

from __future__ import annotations

from dataclasses import dataclass, field
import json
from typing import Any

from .listener import RawFrame

ZDO_PROFILE = 0x0000

COLUMNS: tuple[str, ...] = (
    "ts",
    "kind",  # rx | tx | route_record | route_error | join
    "direction",  # in | out | None
    "src_nwk",
    "src_ieee",
    "dst_nwk",
    "dst_ieee",
    "dst_mode",  # unicast | multicast | broadcast
    "group_id",
    "profile",
    "cluster",
    "src_ep",
    "dst_ep",
    "aps_seq",
    "frame_kind",  # zcl_global | zcl_cluster | zdo | other | malformed
    "zcl_direction",  # to_server | to_client
    "manufacturer",
    "tsn",
    "command_id",
    "cluster_name",
    "command_name",
    "payload_hex",
    "payload_len",
    "lqi",
    "rssi",
    "status",  # ok | failed | None
    "status_code",
    "status_name",
    "relays",  # JSON list of NWK addresses
    "ezsp_type",  # EZSP incoming/outgoing message type name
    "detail",  # JSON object with anything else
    "summary",  # one readable line from the decoded payload
    "decode_status",  # full | partial | raw | None (no payload)
    "decoded",  # JSON object: command, fields or attributes, issues
    "issues",  # ",ack_lost,retry," etc. (correlate.py) or None
    "pair_id",  # request <-> reply
    "first_id",  # the original of a retry or duplicate
    "latency_ms",  # reply time after the send was confirmed
)


@dataclass(slots=True)
class Context:
    """Network facts resolved on the event loop and handed to the worker thread."""

    nwk_to_ieee: dict[int, str] = field(default_factory=dict)
    coordinator_nwk: int | None = 0x0000
    coordinator_ieee: str | None = None
    namer: Any = None  # names.Namer, optional
    decoder: Any = None  # decode.Decoder, optional
    # (ieee, endpoint, cluster) -> {attribute name: value}: the device's own
    # multiplier/divisor attributes, read from ZHA's attribute cache.
    scales: dict[Any, dict[str, Any]] = field(default_factory=dict)
    # (ieee, endpoint, cluster, "in" | "out") -> the cluster class ZHA uses for the
    # device, including its quirk.
    clusters: dict[Any, Any] = field(default_factory=dict)


def _int(value: Any) -> int | None:
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def _name(value: Any) -> str | None:
    if value is None:
        return None
    name = getattr(value, "name", None)
    return name if isinstance(name, str) else str(value)


def _dst_mode(type_name: str | None) -> str | None:
    if not type_name:
        return None
    upper = type_name.upper()
    if "BROADCAST" in upper:
        return "broadcast"
    if "MULTICAST" in upper:
        return "multicast"
    return "unicast"


def parse_header(profile: int | None, cluster: int | None, payload: bytes) -> dict[str, Any]:
    """Read the ZCL or ZDO header from an APS payload."""
    res: dict[str, Any] = {
        "frame_kind": None,
        "zcl_direction": None,
        "manufacturer": None,
        "tsn": None,
        "command_id": None,
    }
    if not payload:
        return res

    if profile == ZDO_PROFILE:
        # ZDO: first byte is the transaction number, the cluster is the command.
        res.update(frame_kind="zdo", tsn=payload[0], command_id=cluster)
        return res

    frame_control = payload[0]
    frame_type = frame_control & 0x03
    if frame_type > 1:
        res["frame_kind"] = "other"
        return res

    idx = 1
    if frame_control & 0x04:  # manufacturer specific
        if len(payload) < 3:
            res["frame_kind"] = "malformed"
            return res
        res["manufacturer"] = payload[1] | (payload[2] << 8)
        idx = 3

    if len(payload) < idx + 2:
        res["frame_kind"] = "malformed"
        return res

    res.update(
        frame_kind="zcl_global" if frame_type == 0 else "zcl_cluster",
        zcl_direction="to_client" if frame_control & 0x08 else "to_server",
        tsn=payload[idx],
        command_id=payload[idx + 1],
    )
    return res


def _aps_fields(aps_frame: Any) -> dict[str, Any]:
    return {
        "profile": _int(getattr(aps_frame, "profileId", None)),
        "cluster": _int(getattr(aps_frame, "clusterId", None)),
        "src_ep": _int(getattr(aps_frame, "sourceEndpoint", None)),
        "dst_ep": _int(getattr(aps_frame, "destinationEndpoint", None)),
        "aps_seq": _int(getattr(aps_frame, "sequence", None)),
        "group_id": _int(getattr(aps_frame, "groupId", None)),
    }


def _incoming(row: dict[str, Any], version: int, args: Any, ctx: Context) -> None:
    if version >= 14:
        (msg_type, aps_frame, nwk, _eui64, _bind, _addr, lqi, rssi, _ts, message) = args
    else:
        (msg_type, aps_frame, lqi, rssi, nwk, _bind, _addr, message) = args

    type_name = _name(msg_type)
    mode = _dst_mode(type_name)
    payload = bytes(message or b"")
    row.update(_aps_fields(aps_frame))
    row.update(parse_header(row["profile"], row["cluster"], payload))
    if mode != "multicast":
        row["group_id"] = None

    src = _int(nwk)
    row.update(
        kind="rx",
        direction="in",
        src_nwk=src,
        src_ieee=ctx.nwk_to_ieee.get(src) if src is not None else None,
        dst_mode=mode,
        dst_nwk=ctx.coordinator_nwk if mode == "unicast" else None,
        dst_ieee=ctx.coordinator_ieee if mode == "unicast" else None,
        lqi=_int(lqi),
        rssi=_int(rssi),
        payload_hex=payload.hex(),
        payload_len=len(payload),
        ezsp_type=type_name,
    )


def _sent(row: dict[str, Any], version: int, args: Any, ctx: Context) -> None:
    if version >= 14:
        (status, msg_type, destination, aps_frame, message_tag, message) = args
    else:
        (msg_type, destination, aps_frame, message_tag, status, message) = args

    type_name = _name(msg_type)
    mode = _dst_mode(type_name)
    payload = bytes(message or b"")
    row.update(_aps_fields(aps_frame))
    if mode != "multicast":
        row["group_id"] = None

    if payload:
        row.update(parse_header(row["profile"], row["cluster"], payload))
    else:
        # Default radio policy: no payload, so the ZCL/ZDO transaction number is
        # unknown. Note: aps_frame.sequence in this callback is the radio's own APS
        # counter, not the TSN bellows passed in (confirmed on real traffic).
        row["frame_kind"] = "zdo" if row["profile"] == ZDO_PROFILE else None
        if row["profile"] == ZDO_PROFILE:
            row["command_id"] = row["cluster"]

    dst = _int(destination)
    code = _int(status)
    row.update(
        kind="tx",
        direction="out",
        src_nwk=ctx.coordinator_nwk,
        src_ieee=ctx.coordinator_ieee,
        dst_mode=mode,
        dst_nwk=dst,
        dst_ieee=ctx.nwk_to_ieee.get(dst) if (dst is not None and mode == "unicast") else None,
        payload_hex=payload.hex() if payload else None,
        payload_len=len(payload) if payload else None,
        status="ok" if code == 0 else "failed",
        status_code=code,
        status_name=_name(status),
        ezsp_type=type_name,
        detail=json.dumps({"message_tag": _int(message_tag)}),
    )


def _route_record(row: dict[str, Any], args: Any, ctx: Context) -> None:
    nwk, ieee, lqi, rssi, relays = args
    src = _int(nwk)
    row.update(
        kind="route_record",
        direction="in",
        src_nwk=src,
        src_ieee=str(ieee) if ieee is not None else ctx.nwk_to_ieee.get(src),
        dst_nwk=ctx.coordinator_nwk,
        dst_ieee=ctx.coordinator_ieee,
        lqi=_int(lqi),
        rssi=_int(rssi),
        relays=json.dumps([_int(r) for r in (relays or [])]),
    )


def _route_error(row: dict[str, Any], args: Any, ctx: Context) -> None:
    status, nwk = args
    target = _int(nwk)
    code = _int(status)
    row.update(
        kind="route_error",
        dst_nwk=target,
        dst_ieee=ctx.nwk_to_ieee.get(target) if target is not None else None,
        status="failed",
        status_code=code,
        status_name=_name(status),
    )


def _join(row: dict[str, Any], args: Any, ctx: Context) -> None:
    # newNodeId, newNodeEui64, status (device update), policyDecision, parentOfNewNodeId
    args = list(args)
    nwk = _int(args[0]) if len(args) > 0 else None
    ieee = args[1] if len(args) > 1 else None
    row.update(
        kind="join",
        direction="in",
        src_nwk=nwk,
        src_ieee=str(ieee) if ieee is not None else None,
        status_name=_name(args[2]) if len(args) > 2 else None,
        detail=json.dumps(
            {
                "decision": _name(args[3]) if len(args) > 3 else None,
                "parent_nwk": _int(args[4]) if len(args) > 4 else None,
            }
        ),
    )


def convert(raw: RawFrame, ctx: Context) -> dict[str, Any]:
    """Convert one raw frame to a record. Never raises: errors become a record too."""
    ts, frame_name, version, args = raw
    row: dict[str, Any] = dict.fromkeys(COLUMNS)
    row["ts"] = ts
    try:
        if frame_name == "incomingMessageHandler":
            _incoming(row, version, args, ctx)
        elif frame_name == "messageSentHandler":
            _sent(row, version, args, ctx)
        elif frame_name == "incomingRouteRecordHandler":
            _route_record(row, args, ctx)
        elif frame_name == "incomingRouteErrorHandler":
            _route_error(row, args, ctx)
        elif frame_name == "trustCenterJoinHandler":
            _join(row, args, ctx)
        else:
            row.update(kind="unknown", detail=json.dumps({"frame": frame_name}))
        if ctx.namer is not None:
            ctx.namer.name_row(row)
        if ctx.decoder is not None:
            ctx.decoder.decode_row(row, ctx.scales, ctx.clusters)
    except Exception as err:  # noqa: BLE001 - keep the evidence instead of losing it
        row.update(
            kind="decode_error",
            detail=json.dumps({"frame": frame_name, "error": repr(err), "args": repr(args)[:500]}),
        )
    return row
