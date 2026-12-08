"""WebSocket commands and the download endpoint used by the panel. Admin only."""

from __future__ import annotations

from http import HTTPStatus
import json
from typing import Any

from aiohttp import web
import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.components.http import HomeAssistantView
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .correlate import ISSUES
from .manager import CaptureManager

FILTERS_SCHEMA = vol.Schema(
    {
        vol.Optional("ieee"): vol.Any(None, str),
        vol.Optional("direction"): vol.Any(None, vol.In(["in", "out"])),
        vol.Optional("kinds"): vol.Any(None, [str]),
        vol.Optional("failed_only"): bool,
        vol.Optional("undecoded"): bool,
        vol.Optional("issue"): vol.Any(None, vol.In(["any", *ISSUES])),
        vol.Optional("cluster"): vol.Any(None, vol.Coerce(int)),
        vol.Optional("hide_loopback"): bool,
        vol.Optional("since"): vol.Any(None, vol.Coerce(float)),
        vol.Optional("text"): vol.Any(None, str),
    }
)


def _manager(hass: HomeAssistant) -> CaptureManager | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.state is ConfigEntryState.LOADED:
            return entry.runtime_data
    return None


def _require_manager(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> CaptureManager | None:
    manager = _manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_loaded", "ZHA Viewer is not loaded")
    return manager


@callback
def async_register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_status)
    websocket_api.async_register_command(hass, ws_devices)
    websocket_api.async_register_command(hass, ws_messages)
    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_set_capture)
    websocket_api.async_register_command(hass, ws_clear)
    websocket_api.async_register_command(hass, ws_problems)
    websocket_api.async_register_command(hass, ws_get)
    websocket_api.async_register_command(hass, ws_statistics)
    websocket_api.async_register_command(hass, ws_health)
    hass.http.register_view(ExportView())


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/status"})
@websocket_api.async_response
async def ws_status(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    if manager := _require_manager(hass, connection, msg):
        connection.send_result(msg["id"], await manager.async_summary())


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/devices"})
@callback
def ws_devices(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    if manager := _require_manager(hass, connection, msg):
        connection.send_result(msg["id"], manager.device_directory())


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/messages",
        vol.Optional("filters", default={}): FILTERS_SCHEMA,
        vol.Optional("before_id"): vol.Any(None, vol.Coerce(int)),
        vol.Optional("limit", default=300): vol.All(vol.Coerce(int), vol.Range(1, 2000)),
    }
)
@websocket_api.async_response
async def ws_messages(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    if manager := _require_manager(hass, connection, msg):
        rows = await manager.async_query(msg["filters"], msg.get("before_id"), msg["limit"])
        connection.send_result(msg["id"], rows)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Push every newly stored batch of rows. Filtering happens in the panel."""
    manager = _require_manager(hass, connection, msg)
    if manager is None:
        return

    @callback
    def _forward(rows: list[dict[str, Any]], updates: list[dict[str, Any]]) -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], {"rows": rows, "updates": updates})
        )

    connection.subscriptions[msg["id"]] = manager.add_row_subscriber(_forward)
    connection.send_result(msg["id"])


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/set_capture", vol.Required("enabled"): bool}
)
@websocket_api.async_response
async def ws_set_capture(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Same as toggling switch.zha_viewer_capture (the switch reflects the change)."""
    if manager := _require_manager(hass, connection, msg):
        await manager.async_set_enabled(msg["enabled"])
        manager.notify_status()
        connection.send_result(msg["id"], manager.state_info())


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/clear"})
@websocket_api.async_response
async def ws_clear(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    if manager := _require_manager(hass, connection, msg):
        await manager.async_clear()
        connection.send_result(msg["id"])


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/problems",
        vol.Optional("filters", default={}): FILTERS_SCHEMA,
    }
)
@websocket_api.async_response
async def ws_problems(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Per-device delivery totals."""
    if manager := _require_manager(hass, connection, msg):
        connection.send_result(msg["id"], await manager.async_problems(msg["filters"]))


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/get",
        vol.Required("ids"): vol.All([vol.Coerce(int)], vol.Length(max=500)),
    }
)
@websocket_api.async_response
async def ws_get(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Messages by id (to follow a reply or retry link)."""
    if manager := _require_manager(hass, connection, msg):
        connection.send_result(msg["id"], await manager.async_get(msg["ids"]))


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/statistics",
        vol.Optional("since"): vol.Any(None, vol.Coerce(float)),
        vol.Optional("ieee"): vol.Any(None, str),
    }
)
@websocket_api.async_response
async def ws_statistics(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Traffic per device and over time, from the stored messages."""
    if manager := _require_manager(hass, connection, msg):
        result = await manager.async_statistics(msg.get("since"), msg.get("ieee"))
        connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/health"})
@websocket_api.async_response
async def ws_health(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Silent devices, rejoins and the coordinator counters."""
    if manager := _require_manager(hass, connection, msg):
        connection.send_result(msg["id"], await manager.async_health())


class ExportView(HomeAssistantView):
    """GET /api/zha_viewer/export?filters=<json> -> JSON Lines download."""

    url = f"/api/{DOMAIN}/export"
    name = f"api:{DOMAIN}:export"
    requires_auth = True

    async def get(self, request: web.Request) -> web.Response:
        hass: HomeAssistant = request.app["hass"]
        user = request.get("hass_user")
        if user is None or not user.is_admin:
            return web.Response(status=HTTPStatus.FORBIDDEN)
        manager = _manager(hass)
        if manager is None:
            return web.Response(status=HTTPStatus.SERVICE_UNAVAILABLE)
        try:
            filters = FILTERS_SCHEMA(json.loads(request.query.get("filters") or "{}"))
        except (ValueError, vol.Invalid):
            return web.Response(status=HTTPStatus.BAD_REQUEST, text="invalid filters")
        body = await manager.async_export_bytes(filters)
        stamp = dt_util.now().strftime("%Y%m%d_%H%M%S")
        return web.Response(
            body=body,
            content_type="application/x-ndjson",
            headers={"Content-Disposition": f'attachment; filename="zha_viewer_{stamp}.jsonl"'},
        )
