"""Diagnostics download: capture state plus the most recent messages."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

RECENT_ROWS = 200


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, Any]:
    manager = entry.runtime_data
    return {
        "options": dict(entry.options),
        "summary": await manager.async_summary(),
        "recent_messages": await manager.async_recent(RECENT_ROWS),
    }
