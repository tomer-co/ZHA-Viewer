"""Config and options flow for ZHA Viewer."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback

from .const import (
    CONF_MAX_MEMORY_MB,
    CONF_OUTGOING_PAYLOADS,
    DEFAULT_MAX_MEMORY_MB,
    DEFAULT_OUTGOING_PAYLOADS,
    DOMAIN,
    MAX_MEMORY_MB,
    MIN_MEMORY_MB,
    ZHA_DOMAIN,
)

DEFAULT_OPTIONS = {
    CONF_MAX_MEMORY_MB: DEFAULT_MAX_MEMORY_MB,
    CONF_OUTGOING_PAYLOADS: DEFAULT_OUTGOING_PAYLOADS,
}


class ZhaViewerConfigFlow(ConfigFlow, domain=DOMAIN):
    """Single-step setup: just confirm."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if not self.hass.config_entries.async_entries(ZHA_DOMAIN):
            return self.async_abort(reason="zha_not_configured")
        if user_input is not None:
            return self.async_create_entry(
                title="ZHA Viewer", data={}, options=dict(DEFAULT_OPTIONS)
            )
        return self.async_show_form(step_id="user")

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return ZhaViewerOptionsFlow()


class ZhaViewerOptionsFlow(OptionsFlow):
    """Memory cap and the opt-in radio policy change."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data=user_input)

        options = {**DEFAULT_OPTIONS, **self.config_entry.options}
        schema = vol.Schema(
            {
                vol.Required(
                    CONF_MAX_MEMORY_MB, default=options[CONF_MAX_MEMORY_MB]
                ): vol.All(vol.Coerce(int), vol.Range(min=MIN_MEMORY_MB, max=MAX_MEMORY_MB)),
                vol.Required(
                    CONF_OUTGOING_PAYLOADS, default=options[CONF_OUTGOING_PAYLOADS]
                ): bool,
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
