"""Health monitor: devices that went silent, rejoins, and the coordinator's counters.

Pure Python (no Home Assistant), used only in the database thread. It learns how
often each device is heard while capturing, so it survives the memory limit removing
old messages, and flags a device that stays quiet much longer than usual.
"""

from __future__ import annotations

from collections import deque
from typing import Any

MIN_GAP = 10.0  # gaps shorter than this are one exchange (several messages), not two
MIN_SAMPLES = 4  # gaps needed before a device's usual interval is trusted
FACTOR = 3.0  # silent after this many usual intervals...
MAX_FACTOR = 1.5  # ...and 1.5 times the longest gap seen
MIN_SILENCE = 15 * 60.0  # never flag a mains device quiet for less than 15 minutes
# Battery sensors often report only on events (motion, a door), and many Tuya ones check
# in only every 4 hours: quiet nights are normal. ZHA marks them unavailable after 6 hours.
MIN_SILENCE_BATTERY = 6 * 3600.0
GAP_HISTORY = 50
JOIN_HISTORY = 50
COUNTER_HISTORY = 70  # one snapshot a minute: a bit more than an hour


class _Heard:
    __slots__ = ("last", "gaps", "joins")

    def __init__(self) -> None:
        self.last: float | None = None
        self.gaps: deque[float] = deque(maxlen=GAP_HISTORY)
        self.joins: deque[float] = deque(maxlen=JOIN_HISTORY)


class HealthMonitor:
    """Learns each device's reporting interval and the coordinator counters' trend."""

    def __init__(self) -> None:
        self._devices: dict[str, _Heard] = {}
        self._counter_base: dict[str, int] = {}
        self._counter_history: deque[tuple[float, dict[str, int]]] = deque(maxlen=COUNTER_HISTORY)

    def reset(self) -> None:
        self.__init__()  # type: ignore[misc]

    # -- input ------------------------------------------------------------
    def observe(self, rows: list[dict[str, Any]], capture_started: float | None = None) -> None:
        """Note every device heard in a batch of new rows.

        A gap that spans the start of the capture includes time not listening: not counted.
        """
        for row in rows:
            if row.get("direction") != "in" or row.get("kind") not in ("rx", "join", "route_record"):
                continue
            ieee = row.get("src_ieee")
            if not ieee or "LOOPBACK" in (row.get("ezsp_type") or ""):
                continue
            heard = self._devices.get(ieee)
            if heard is None:
                heard = self._devices[ieee] = _Heard()
            ts = row["ts"]
            if row["kind"] == "join":
                heard.joins.append(ts)
            if heard.last is not None and (capture_started is None or heard.last >= capture_started):
                gap = ts - heard.last
                if gap < 0:
                    continue  # out of order: keep the newest time
                if gap >= MIN_GAP:
                    heard.gaps.append(gap)
            heard.last = ts

    def add_counters(self, ts: float, values: dict[str, int]) -> None:
        for key, value in values.items():
            self._counter_base.setdefault(key, value)
        self._counter_history.append((ts, dict(values)))

    # -- output -----------------------------------------------------------
    def report(
        self,
        now: float,
        capture_started: float | None,
        devices: dict[str, dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        """Per-device state, the silent ones, and the counters.

        `devices`: ieee -> {"last_seen": epoch | None, "power": "battery" | "mains", ...} for every device ZHA knows,
        so devices never heard during this capture are listed too.
        """
        devices = devices or {}
        out: list[dict[str, Any]] = []
        for ieee in sorted(set(devices) | set(self._devices)):
            info = devices.get(ieee, {})
            if info.get("role") == "Coordinator":
                continue
            heard = self._devices.get(ieee)
            out.append(self._device(ieee, heard, info, now, capture_started))
        silent = [d for d in out if d["state"] == "silent"]
        return {
            "now": now,
            "capturing": capture_started is not None,
            "capture_started": capture_started,
            "devices": out,
            "silent": [d["ieee"] for d in silent],
            "counters": self._counters(now),
        }

    def _device(
        self,
        ieee: str,
        heard: _Heard | None,
        info: dict[str, Any],
        now: float,
        capture_started: float | None,
    ) -> dict[str, Any]:
        entry: dict[str, Any] = {
            "ieee": ieee,
            "last_heard": heard.last if heard else None,
            "last_seen": info.get("last_seen"),
            "joins_1h": sum(1 for t in heard.joins if now - t <= 3600) if heard else 0,
            "joins_24h": sum(1 for t in heard.joins if now - t <= 86400) if heard else 0,
            "interval": None,
            "silent_after": None,
            "samples": len(heard.gaps) if heard else 0,
        }
        if capture_started is None:
            entry["state"] = "not_capturing"
            return entry
        if heard is None or heard.last is None:
            entry["state"] = "not_heard"
            return entry
        if len(heard.gaps) < MIN_SAMPLES:
            entry["state"] = "learning"
            return entry
        interval = _percentile(sorted(heard.gaps), 0.9)
        floor = MIN_SILENCE_BATTERY if info.get("power") == "battery" else MIN_SILENCE
        threshold = max(FACTOR * interval, MAX_FACTOR * max(heard.gaps), floor)
        entry["interval"] = round(interval)
        entry["silent_after"] = round(threshold)
        # Time not capturing doesn't count as silence.
        since = max(heard.last, capture_started)
        entry["quiet_for"] = round(now - since)
        entry["state"] = "silent" if now - since > threshold else "ok"
        return entry

    def _counters(self, now: float) -> list[dict[str, Any]]:
        if not self._counter_history:
            return []
        latest_ts, latest = self._counter_history[-1]
        hour = _snapshot_at(self._counter_history, now - 3600)
        five = _snapshot_at(self._counter_history, now - 300)
        out = []
        for key in sorted(latest):
            value = latest[key]
            group, _, name = key.rpartition("/")
            out.append(
                {
                    "group": group,
                    "name": name,
                    "value": value,
                    "since_start": value - self._counter_base.get(key, value),
                    "last_hour": value - hour[1].get(key, value) if hour else None,
                    "last_5min": value - five[1].get(key, value) if five else None,
                }
            )
        return out


def _percentile(values: list[float], fraction: float) -> float:
    index = min(len(values) - 1, max(0, round(fraction * (len(values) - 1))))
    return values[index]


def _snapshot_at(
    history: deque[tuple[float, dict[str, int]]], ts: float
) -> tuple[float, dict[str, int]] | None:
    """The oldest snapshot taken at or after ts (the start of a "last N minutes" window)."""
    for snapshot in history:
        if snapshot[0] >= ts - 30:
            return snapshot
    return None


def flatten_counters(groups: Any) -> dict[str, int]:
    """zigpy's app.state.counters -> {"group/name": value}. Reads cached values only."""
    out: dict[str, int] = {}

    def walk(group: Any, prefix: str) -> None:
        name = str(getattr(group, "name", "") or "")
        path = f"{prefix}/{name}" if prefix else name
        for counter in group.counters():
            try:
                out[f"{path}/{getattr(counter.name, 'name', counter.name)}"] = int(counter.value)
            except (TypeError, ValueError):
                continue
        for child in group.groups():
            walk(child, path)

    for group in list(groups.values()) if hasattr(groups, "values") else list(groups):
        try:
            walk(group, "")
        except Exception:  # noqa: BLE001 - counters are a nice-to-have
            continue
    return out
