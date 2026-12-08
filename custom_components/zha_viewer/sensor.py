"""Health sensors: silent devices and the delivery failure rate, updated every minute."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import PERCENTAGE
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .manager import CaptureManager


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    manager: CaptureManager = entry.runtime_data
    async_add_entities(
        [SilentDevicesSensor(manager, entry.entry_id), FailureRateSensor(manager, entry.entry_id)]
    )


class _HealthSensor(SensorEntity):
    _attr_has_entity_name = False
    _attr_should_poll = False

    def __init__(self, manager: CaptureManager, entry_id: str, key: str) -> None:
        self._manager = manager
        self._attr_unique_id = f"{entry_id}_{key}"

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self._manager.add_health_listener(self.async_write_ha_state))
        self.async_on_remove(self._manager.add_status_listener(self.async_write_ha_state))

    @property
    def available(self) -> bool:
        # Without capturing there is nothing to measure.
        return self._manager.capture_started is not None and self._manager.health_report is not None


class SilentDevicesSensor(_HealthSensor):
    """How many devices have been quiet for much longer than they usually are."""

    _attr_name = "ZHA Viewer silent devices"
    _attr_icon = "mdi:access-point-network-off"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, manager: CaptureManager, entry_id: str) -> None:
        super().__init__(manager, entry_id, "silent_devices")

    @property
    def native_value(self) -> int | None:
        report = self._manager.health_report
        return len(report["silent"]) if report else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        report = self._manager.health_report
        if not report:
            return {}
        names = self._manager.device_names()
        return {"devices": sorted(names.get(ieee, ieee) for ieee in report["silent"])}


class FailureRateSensor(_HealthSensor):
    """Share of messages sent to devices in the last hour that failed."""

    _attr_name = "ZHA Viewer failed sends"
    _attr_icon = "mdi:message-alert-outline"
    _attr_native_unit_of_measurement = PERCENTAGE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_suggested_display_precision = 1

    def __init__(self, manager: CaptureManager, entry_id: str) -> None:
        super().__init__(manager, entry_id, "failed_sends")

    @property
    def available(self) -> bool:
        return super().available and self._manager.failures_1h is not None

    @property
    def native_value(self) -> float | None:
        if self._manager.failures_1h is None:
            return None
        sent, failed = self._manager.failures_1h
        return round(100 * failed / sent, 1) if sent else 0.0

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        if self._manager.failures_1h is None:
            return {}
        sent, failed = self._manager.failures_1h
        return {"sent_last_hour": sent, "failed_last_hour": failed}
