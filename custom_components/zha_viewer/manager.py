"""Capture manager: attaches the EZSP listener and moves frames into the store."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
import logging
from pathlib import Path
import time
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.util import dt as dt_util

from .const import (
    CONF_MAX_MEMORY_MB,
    CONF_OUTGOING_PAYLOADS,
    DEFAULT_MAX_MEMORY_MB,
    DEFAULT_OUTGOING_PAYLOADS,
    EXPORT_DIR,
    FLUSH_INTERVAL_SECONDS,
    HEALTH_INTERVAL_SECONDS,
    POLICY_TIMEOUT_SECONDS,
    STATUS_CAPTURING,
    STATUS_ERROR,
    STATUS_OFF,
    STATUS_UNSUPPORTED,
    STATUS_WAITING,
    WATCHDOG_INTERVAL_SECONDS,
)
from .listener import EzspListener, RawFrame
from .correlate import Correlator
from .decode import SCALE_ATTRIBUTES, Decoder
from .health import HealthMonitor, flatten_counters
from .names import Namer
from . import stats
from .records import Context, convert
from .store import MessageStore

_LOGGER = logging.getLogger(__name__)


class CaptureManager:
    """Owns the listener, the store and the radio policy for one config entry."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.listener = EzspListener()
        self.store = MessageStore(_max_bytes(entry.options))
        self.correlator = Correlator()  # used only in the database thread
        self.health = HealthMonitor()  # used only in the database thread
        self.health_report: dict[str, Any] | None = None
        self.failures_1h: tuple[int, int] | None = None  # (sent, failed) in the last hour
        self.enabled = False
        self.want_outgoing_payloads: bool = entry.options.get(
            CONF_OUTGOING_PAYLOADS, DEFAULT_OUTGOING_PAYLOADS
        )
        self.policy_active = False
        self.status = STATUS_OFF
        self.status_detail = ""
        self.attach_count = 0
        self.capture_started: float | None = None  # when the current capture began

        self._ezsp: Any = None
        self._cb_id: Any = None
        self._policy_failed_on: Any = None
        self._policy_error = ""
        self._lock = asyncio.Lock()
        self._db = ThreadPoolExecutor(max_workers=1, thread_name_prefix="zha_viewer_db")
        self._unsubs: list[CALLBACK_TYPE] = []
        self._status_listeners: list[Callable[[], None]] = []
        self._health_listeners: list[Callable[[], None]] = []
        # Called with (new rows, earlier rows that changed).
        self._row_subscribers: list[
            Callable[[list[dict[str, Any]], list[dict[str, Any]]], None]
        ] = []
        self._last_pushed_id = 0
        self.namer: Namer | None = None
        self.decoder: Decoder | None = None

    # -- lifecycle ---------------------------------------------------------
    async def async_start(self) -> None:
        await self._run_db(self.store.open)
        # Importing zigpy's cluster tables takes a moment: do it off the loop.
        self.namer = await self._run_db(Namer)
        self.decoder = await self._run_db(Decoder)
        self._last_pushed_id = await self._run_db(self.store.max_id)
        self._unsubs.append(
            async_track_time_interval(
                self.hass,
                self._async_flush,
                timedelta(seconds=FLUSH_INTERVAL_SECONDS),
                cancel_on_shutdown=True,
            )
        )
        self._unsubs.append(
            async_track_time_interval(
                self.hass,
                self._async_watchdog,
                timedelta(seconds=WATCHDOG_INTERVAL_SECONDS),
                cancel_on_shutdown=True,
            )
        )
        self._unsubs.append(
            async_track_time_interval(
                self.hass,
                self._async_health,
                timedelta(seconds=HEALTH_INTERVAL_SECONDS),
                cancel_on_shutdown=True,
            )
        )

    async def async_stop(self) -> None:
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        async with self._lock:
            await self._async_detach(reset_policy=True)
        await self._async_flush()
        await self._run_db(self.store.close)
        self._db.shutdown(wait=False)

    # -- public controls ---------------------------------------------------
    async def async_set_enabled(self, enabled: bool) -> None:
        self.enabled = enabled
        await self.async_check()

    async def async_apply_options(self, options: dict[str, Any]) -> None:
        self.store.max_bytes = _max_bytes(options)
        self.want_outgoing_payloads = options.get(
            CONF_OUTGOING_PAYLOADS, DEFAULT_OUTGOING_PAYLOADS
        )
        self._policy_failed_on = None  # the user changed options: allow a new try
        await self.async_check()

    async def async_clear(self) -> None:
        await self._run_db(_clear, self.store, self.correlator, self.health)
        await self._async_health()

    async def async_export(self, filters: dict[str, Any] | None = None) -> dict[str, Any]:
        await self._async_flush()
        stamp = dt_util.now().strftime("%Y%m%d_%H%M%S")
        path = Path(self.hass.config.path(EXPORT_DIR, f"export_{stamp}.jsonl"))
        rows = await self._run_db(
            self.store.export_jsonl, path, filters, self.device_names(), self.export_devices()
        )
        return {"path": str(path), "rows": rows}

    async def async_export_bytes(self, filters: dict[str, Any] | None) -> bytes:
        await self._async_flush()
        return await self._run_db(
            self.store.export_jsonl_bytes, filters, self.device_names(), self.export_devices()
        )

    @callback
    def export_devices(self) -> list[dict[str, Any]]:
        """One entry per device, written at the top of exports."""
        keys = ("name", "area", "manufacturer", "model", "role", "power", "quirk", "nwk")
        return [
            {"ieee": ieee, **{k: info.get(k) for k in keys}}
            for ieee, info in sorted(self.device_directory().items(), key=lambda x: str(x[1].get("name")))
        ]

    @callback
    def device_names(self) -> dict[str, str]:
        """IEEE -> display name, for exports."""
        return {
            ieee: "Coordinator" if info.get("role") == "Coordinator" else info["name"]
            for ieee, info in self.device_directory().items()
        }

    async def async_statistics(self, since: float | None, ieee: str | None) -> dict[str, Any]:
        await self._async_flush()
        coordinator = next(
            (i for i, d in self.device_directory().items() if d.get("role") == "Coordinator"), None
        )
        return await self._run_db(_statistics, self.store, since, ieee, coordinator)

    async def async_health(self) -> dict[str, Any]:
        """A fresh health report (the timer keeps one for the sensors)."""
        devices = self.device_directory()
        report = await self._run_db(self.health.report, time.time(), self.capture_started, devices)
        report["failures_1h"] = self.failures_1h
        return report

    @callback
    def add_health_listener(self, cb: Callable[[], None]) -> CALLBACK_TYPE:
        self._health_listeners.append(cb)

        @callback
        def _remove() -> None:
            if cb in self._health_listeners:
                self._health_listeners.remove(cb)

        return _remove

    async def _async_health(self, _now: datetime | None = None) -> None:
        """Every minute: read the coordinator counters and update the health report."""
        try:
            now = time.time()
            counters = self._read_counters()
            devices = self.device_directory()
            self.health_report, self.failures_1h = await self._run_db(
                _health_check, self.store, self.health, now, self.capture_started, devices, counters
            )
        except Exception:  # noqa: BLE001 - never let this kill the timer
            _LOGGER.exception("ZHA Viewer health check failed")
            return
        for cb in list(self._health_listeners):
            cb()

    def _read_counters(self) -> dict[str, int]:
        """zigpy's cached counters (bellows refreshes them itself; nothing is sent)."""
        if self.capture_started is None:
            return {}
        try:
            from homeassistant.components.zha.helpers import get_zha_gateway

            app = get_zha_gateway(self.hass).application_controller
            return flatten_counters(app.state.counters)
        except Exception:  # noqa: BLE001
            return {}

    async def async_problems(self, filters: dict[str, Any]) -> list[dict[str, Any]]:
        return await self._run_db(self.store.problems, filters)

    async def async_get(self, ids: list[int]) -> list[dict[str, Any]]:
        return await self._run_db(self.store.get_many, ids)

    async def async_query(
        self, filters: dict[str, Any], before_id: int | None, limit: int
    ) -> list[dict[str, Any]]:
        return await self._run_db(self.store.query, filters, before_id, limit)

    @callback
    def add_row_subscriber(
        self, cb: Callable[[list[dict[str, Any]], list[dict[str, Any]]], None]
    ) -> CALLBACK_TYPE:
        """Call cb with each batch of new rows (oldest first) and earlier rows that changed."""
        self._row_subscribers.append(cb)

        @callback
        def _remove() -> None:
            if cb in self._row_subscribers:
                self._row_subscribers.remove(cb)

        return _remove

    @callback
    def device_directory(self) -> dict[str, dict[str, Any]]:
        """IEEE -> name, area, model and role, from ZHA and the device registry."""
        from homeassistant.helpers import area_registry as ar, device_registry as dr

        out: dict[str, dict[str, Any]] = {}
        try:
            from homeassistant.components.zha.helpers import get_zha_gateway

            gateway = get_zha_gateway(self.hass)
            app = gateway.application_controller
        except Exception:  # noqa: BLE001
            return out
        zha_devices = getattr(gateway, "devices", None) or {}
        links = _links(app)
        dev_reg = dr.async_get(self.hass)
        area_reg = ar.async_get(self.hass)
        for device in list(app.devices.values()):
            ieee = str(device.ieee)
            entry = dev_reg.async_get_device(connections={(dr.CONNECTION_ZIGBEE, ieee)})
            area = None
            if entry is not None and entry.area_id:
                area_entry = area_reg.async_get_area(entry.area_id)
                area = area_entry.name if area_entry else None
            node_desc = getattr(device, "node_desc", None)
            role = getattr(getattr(node_desc, "logical_type", None), "name", None)
            mains = getattr(node_desc, "is_mains_powered", None) if node_desc is not None else None
            name = (entry.name_by_user or entry.name) if entry is not None else None
            out[ieee] = {
                "name": name or device.model or ieee,
                "area": area,
                "manufacturer": device.manufacturer,
                "model": device.model,
                "nwk": int(device.nwk),
                "role": role,
                "power": None if mains is None else "mains" if mains else "battery",
                "quirk": _quirk_name(zha_devices.get(device.ieee), device),
                "device_id": entry.id if entry is not None else None,
                "last_seen": _float(getattr(device, "last_seen", None)),
                **links.get(ieee, {}),
            }
        return out

    async def async_summary(self) -> dict[str, Any]:
        summary = await self._run_db(self.store.summary)
        summary.update(self.state_info())
        return summary

    async def async_recent(self, limit: int) -> list[dict[str, Any]]:
        return await self._run_db(self.store.recent, limit)

    def state_info(self) -> dict[str, Any]:
        return {
            "status": self.status,
            "status_detail": self.status_detail,
            "enabled": self.enabled,
            "ezsp_version": self.listener.ezsp_version or None,
            "outgoing_payloads_requested": self.want_outgoing_payloads,
            "outgoing_payloads_active": self.policy_active,
            "queue_dropped": self.listener.dropped,
            "attach_count": self.attach_count,
            "capture_started": self.capture_started,
        }

    @callback
    def add_status_listener(self, cb: Callable[[], None]) -> CALLBACK_TYPE:
        self._status_listeners.append(cb)

        @callback
        def _remove() -> None:
            self._status_listeners.remove(cb)

        return _remove

    # -- attach / detach ---------------------------------------------------
    async def _async_watchdog(self, _now: datetime | None = None) -> None:
        await self.async_check()

    async def async_check(self) -> None:
        """Bring the radio listener and policy in line with the wanted state."""
        async with self._lock:
            try:
                await self._async_check_locked()
            except Exception as err:  # noqa: BLE001 - never let this kill the timer
                _LOGGER.exception("ZHA Viewer capture check failed")
                self._set_status(STATUS_ERROR, repr(err))

    async def _async_check_locked(self) -> None:
        if not self.enabled:
            await self._async_detach(reset_policy=True)
            self._set_status(STATUS_OFF)
            return

        ezsp, problem = self._find_ezsp()
        if ezsp is None:
            # ZHA is not running, reloading, or uses another radio type. Our
            # reference to an old EZSP object is useless now.
            self._forget()
            self._set_status(*problem)
            return

        if ezsp is not self._ezsp:
            self._forget()
            self.listener.ezsp_version = int(ezsp.ezsp_version)
            self._cb_id = ezsp.add_callback(self.listener)
            self._ezsp = ezsp
            self.attach_count += 1
            _LOGGER.info(
                "ZHA Viewer listening to EZSP v%s callbacks", self.listener.ezsp_version
            )

        detail = ""
        if self.want_outgoing_payloads != self.policy_active:
            # Try once per radio session; never keep hammering a failing radio.
            if self._policy_failed_on is not ezsp:
                try:
                    await self._async_set_policy(ezsp, contents=self.want_outgoing_payloads)
                except Exception as err:  # noqa: BLE001
                    self._policy_failed_on = ezsp
                    self._policy_error = repr(err)
                    _LOGGER.warning("ZHA Viewer could not change the radio policy: %s", err)
            if self._policy_failed_on is ezsp:
                detail = f"radio policy change failed: {self._policy_error}"

        self._set_status(STATUS_CAPTURING, detail)

    async def _async_detach(self, reset_policy: bool) -> None:
        ezsp = self._ezsp
        if ezsp is None:
            return
        if reset_policy and self.policy_active and _is_running(ezsp):
            try:
                await self._async_set_policy(ezsp, contents=False)
            except Exception:  # noqa: BLE001
                _LOGGER.warning("Could not restore the EZSP message contents policy")
        try:
            ezsp.remove_callback(self._cb_id)
        except (KeyError, AttributeError):
            pass
        self._forget()

    def _forget(self) -> None:
        """Drop references to an EZSP object that may no longer exist."""
        self._ezsp = None
        self._cb_id = None
        # A new EZSP object starts with the firmware default policy.
        self.policy_active = False

    def _find_ezsp(self) -> tuple[Any, tuple[str, str]]:
        try:
            # Internal ZHA helper: may change between Home Assistant releases.
            from homeassistant.components.zha.helpers import get_zha_gateway

            app = get_zha_gateway(self.hass).application_controller
        except Exception as err:  # noqa: BLE001
            return None, (STATUS_WAITING, f"ZHA gateway not available: {err}")

        ezsp = getattr(app, "_ezsp", None)
        if ezsp is None:
            if type(app).__module__.startswith("bellows"):
                return None, (STATUS_WAITING, "radio is reconnecting")
            return None, (
                STATUS_UNSUPPORTED,
                f"radio library {type(app).__module__.split('.')[0]} is not EZSP",
            )
        if not hasattr(ezsp, "add_callback") or not _is_running(ezsp):
            return None, (STATUS_WAITING, "EZSP is not running yet")
        return ezsp, ("", "")

    async def _async_set_policy(self, ezsp: Any, contents: bool) -> None:
        """Switch whether messageSentHandler carries the message payload."""
        import bellows.types as t

        decision = (
            t.EzspDecisionId.MESSAGE_TAG_AND_CONTENTS_IN_CALLBACK
            if contents
            else t.EzspDecisionId.MESSAGE_TAG_ONLY_IN_CALLBACK
        )
        async with asyncio.timeout(POLICY_TIMEOUT_SECONDS):
            result = await ezsp.setPolicy(
                t.EzspPolicyId.MESSAGE_CONTENTS_IN_CALLBACK_POLICY, decision
            )
        status = result[0] if isinstance(result, (list, tuple)) else result
        if int(status) != 0:
            raise RuntimeError(f"setPolicy({decision.name}) failed: {status!r}")
        self.policy_active = contents
        _LOGGER.info("ZHA Viewer set EZSP message contents policy to %s", decision.name)

    # -- flushing ----------------------------------------------------------
    async def _async_flush(self, _now: datetime | None = None) -> None:
        raw = self.listener.drain()
        # Without new frames, still run while replies are awaited, to flag no_reply.
        if not raw and not self.correlator.pending_count():
            return
        ctx = self._context() if raw else Context()
        try:
            last_id, changed_ids = await self._run_db(
                _convert_and_insert, self.store, self.correlator, raw, ctx, self.health, self.capture_started
            )
        except Exception:  # noqa: BLE001
            _LOGGER.exception("ZHA Viewer failed to store %d frames", len(raw))
            return
        if not self._row_subscribers:
            self._last_pushed_id = last_id  # nobody listening: don't build a backlog
            return
        pushed_before = self._last_pushed_id
        rows = await self._run_db(self.store.rows_after, pushed_before)
        old_ids = [i for i in changed_ids if i <= pushed_before]
        updates = await self._run_db(self.store.get_many, old_ids) if old_ids else []
        if rows:
            self._last_pushed_id = rows[-1]["id"]
        if rows or updates:
            for cb in list(self._row_subscribers):
                cb(rows, updates)

    def _context(self) -> Context:
        ctx = Context(namer=self.namer, decoder=self.decoder)
        try:
            from homeassistant.components.zha.helpers import get_zha_gateway

            app = get_zha_gateway(self.hass).application_controller
            ctx.nwk_to_ieee = {int(d.nwk): str(d.ieee) for d in app.devices.values()}
            node = app.state.node_info
            ctx.coordinator_nwk = int(node.nwk)
            ctx.coordinator_ieee = str(node.ieee)
            ctx.scales = _device_scales(app)
            ctx.clusters = _device_clusters(app)
        except Exception:  # noqa: BLE001 - names are a nice-to-have
            pass
        return ctx

    # -- helpers -----------------------------------------------------------
    async def _run_db(self, func: Callable[..., Any], *args: Any) -> Any:
        return await self.hass.loop.run_in_executor(self._db, func, *args)

    @callback
    def notify_status(self) -> None:
        """Tell status listeners (the switch) to refresh."""
        for cb in list(self._status_listeners):
            cb()

    def _set_status(self, status: str, detail: str = "") -> None:
        if (status, detail) == (self.status, self.status_detail):
            return
        if status != STATUS_CAPTURING:
            self.capture_started = None
        elif self.status != STATUS_CAPTURING:
            self.capture_started = time.time()
        self.status, self.status_detail = status, detail
        for cb in list(self._status_listeners):
            cb()


def _convert_and_insert(
    store: MessageStore,
    correlator: Correlator,
    raw: list[RawFrame],
    ctx: Context,
    health: HealthMonitor | None = None,
    capture_started: float | None = None,
) -> tuple[int, list[int]]:
    """Store the frames; return the newest id and the ids of earlier rows that changed."""
    rows = [convert(frame, ctx) for frame in raw]
    store.assign_ids(rows)
    changed = correlator.process(rows, time.time())
    if health is not None:
        health.observe(rows, capture_started)
    store.insert_many(rows)
    changed_ids = store.update_links(changed)
    return store.max_id(), changed_ids


def _clear(store: MessageStore, correlator: Correlator, health: HealthMonitor) -> None:
    store.clear()
    correlator.reset()
    health.reset()


def _statistics(
    store: MessageStore, since: float | None, ieee: str | None, coordinator: str | None
) -> dict[str, Any]:
    return stats.compute(
        store.stats_rows(since), time.time(), since, ieee, coordinator, store.first_ts()
    )


def _health_check(
    store: MessageStore,
    health: HealthMonitor,
    now: float,
    capture_started: float | None,
    devices: dict[str, dict[str, Any]],
    counters: dict[str, int],
) -> tuple[dict[str, Any], tuple[int, int] | None]:
    if counters:
        health.add_counters(now, counters)
    report = health.report(now, capture_started, devices)
    failures = store.delivery_since(now - 3600) if capture_started is not None else None
    report["failures_1h"] = failures
    return report, failures


def _links(app: Any) -> dict[str, dict[str, Any]]:
    """Parents and link quality from ZHA's last network scan (zigpy's cached topology).

    Only cached data: reading it sends nothing.
    """
    out: dict[str, dict[str, Any]] = {}
    try:
        coordinator = str(app.state.node_info.ieee)
        neighbors = dict(getattr(app.topology, "neighbors", {}) or {})
    except Exception:  # noqa: BLE001
        return out
    for owner, table in neighbors.items():
        owner = str(owner)
        for neighbor in list(table or []):
            try:
                ieee = str(neighbor.ieee)
                relationship = getattr(neighbor.relationship, "name", str(neighbor.relationship))
                lqi = int(neighbor.lqi)
            except Exception:  # noqa: BLE001
                continue
            if owner == coordinator:
                out.setdefault(ieee, {})["coordinator_lqi"] = lqi
            if relationship == "Child":
                out.setdefault(ieee, {}).update(parent=owner, parent_lqi=lqi)
            elif relationship == "Parent" and ieee != owner:
                out.setdefault(owner, {}).setdefault("parent", ieee)
    return out


def _float(value: Any) -> float | None:
    if value is None:
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        ts = getattr(value, "timestamp", None)
        return float(ts()) if callable(ts) else None


def _device_scales(app: Any) -> dict[Any, dict[str, Any]]:
    """Multiplier/divisor attributes from ZHA's cache, for power and energy units.

    Read on the event loop (ZHA owns these objects); only cached values, no Zigbee traffic.
    """
    out: dict[Any, dict[str, Any]] = {}
    for device in list(app.devices.values()):
        ieee = str(device.ieee)
        for ep_id, endpoint in list(getattr(device, "endpoints", {}).items()):
            if ep_id == 0:
                continue
            clusters = getattr(endpoint, "in_clusters", {})
            for cluster_id, names in SCALE_ATTRIBUTES.items():
                cluster = clusters.get(cluster_id)
                if cluster is None:
                    continue
                values = {}
                for name in names:
                    try:
                        value = cluster.get(name)
                    except Exception:  # noqa: BLE001
                        value = None
                    if value is not None:
                        values[name] = int(value)
                if values:
                    out[(ieee, int(ep_id), cluster_id)] = values
    return out


def _device_clusters(app: Any) -> dict[Any, Any]:
    """The cluster class of every device cluster, so payloads decode with its quirk.

    Only classes are handed to the worker thread, never ZHA's live objects.
    """
    out: dict[Any, Any] = {}
    for device in list(app.devices.values()):
        ieee = str(device.ieee)
        for ep_id, endpoint in list(getattr(device, "endpoints", {}).items()):
            if ep_id == 0:
                continue
            for side, attr in (("in", "in_clusters"), ("out", "out_clusters")):
                for cluster_id, cluster in list(getattr(endpoint, attr, {}).items()):
                    out[(ieee, int(ep_id), int(cluster_id), side)] = type(cluster)
    return out


def _quirk_name(zha_device: Any, zigpy_device: Any) -> str | None:
    """The quirk ZHA applied to a device, or None when it uses no quirk."""
    name = getattr(zha_device, "quirk_class", None) if zha_device is not None else None
    if zha_device is not None and getattr(zha_device, "quirk_applied", None) is False:
        return None
    if not name:
        cls = type(zigpy_device)
        name = f"{cls.__module__}.{cls.__name__}"
    return None if str(name).startswith("zigpy.") else str(name)


def _is_running(ezsp: Any) -> bool:
    try:
        return bool(ezsp.is_ezsp_running)
    except Exception:  # noqa: BLE001
        return False


def _max_bytes(options: dict[str, Any]) -> int:
    return int(options.get(CONF_MAX_MEMORY_MB, DEFAULT_MAX_MEMORY_MB)) * 1024 * 1024
