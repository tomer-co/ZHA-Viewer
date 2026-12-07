"""Capture on/off switch."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import STATE_OFF
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from .manager import CaptureManager


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    async_add_entities([CaptureSwitch(entry.runtime_data, entry.entry_id)])


class CaptureSwitch(SwitchEntity, RestoreEntity):
    """Turns capturing on and off. Off removes the radio listener completely."""

    _attr_has_entity_name = False
    _attr_name = "ZHA Viewer capture"
    _attr_icon = "mdi:record-rec"
    _attr_should_poll = False

    def __init__(self, manager: CaptureManager, entry_id: str) -> None:
        self._manager = manager
        self._attr_unique_id = f"{entry_id}_capture"

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        # Capture is on after the first install; afterwards the last state wins.
        enabled = last is None or last.state != STATE_OFF
        self.async_on_remove(self._manager.add_status_listener(self.async_write_ha_state))
        await self._manager.async_set_enabled(enabled)
        self.async_write_ha_state()

    @property
    def is_on(self) -> bool:
        return self._manager.enabled

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        # Only values that change rarely, so the recorder isn't written every second.
        return {
            "status": self._manager.status,
            "status_detail": self._manager.status_detail or None,
            "outgoing_payloads": self._manager.policy_active,
        }

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._manager.async_set_enabled(True)
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._manager.async_set_enabled(False)
        self.async_write_ha_state()
