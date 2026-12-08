"""ZHA Viewer: passive view of the Zigbee messages passing through a ZHA coordinator."""

from __future__ import annotations

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.const import Platform
from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from . import websocket_api
from .const import DOMAIN
from .manager import CaptureManager
from .panel import async_register_panel, async_unregister_panel

PLATFORMS = [Platform.SENSOR, Platform.SWITCH]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type ZhaViewerConfigEntry = ConfigEntry[CaptureManager]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register services once, independent of config entries."""

    def _manager() -> CaptureManager:
        for entry in hass.config_entries.async_entries(DOMAIN):
            if entry.state is ConfigEntryState.LOADED:
                return entry.runtime_data
        raise HomeAssistantError("ZHA Viewer is not loaded")

    async def _export(call: ServiceCall) -> ServiceResponse:
        return await _manager().async_export()

    async def _clear(call: ServiceCall) -> None:
        await _manager().async_clear()

    hass.services.async_register(
        DOMAIN,
        "export",
        _export,
        schema=vol.Schema({}),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(DOMAIN, "clear", _clear, schema=vol.Schema({}))
    websocket_api.async_register(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ZhaViewerConfigEntry) -> bool:
    manager = CaptureManager(hass, entry)
    await manager.async_start()
    entry.runtime_data = manager
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    integration = await async_get_integration(hass, DOMAIN)
    await async_register_panel(hass, str(integration.version))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ZhaViewerConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        async_unregister_panel(hass)
        await entry.runtime_data.async_stop()
    return unloaded


async def _async_options_updated(hass: HomeAssistant, entry: ZhaViewerConfigEntry) -> None:
    # Applied live: a reload would drop the captured messages.
    await entry.runtime_data.async_apply_options(dict(entry.options))
