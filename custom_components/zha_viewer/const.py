"""Constants for ZHA Viewer."""

from __future__ import annotations

DOMAIN = "zha_viewer"
ZHA_DOMAIN = "zha"

CONF_MAX_MEMORY_MB = "max_memory_mb"
CONF_OUTGOING_PAYLOADS = "outgoing_payloads"

DEFAULT_MAX_MEMORY_MB = 50
MIN_MEMORY_MB = 5
MAX_MEMORY_MB = 500
DEFAULT_OUTGOING_PAYLOADS = False

FLUSH_INTERVAL_SECONDS = 1
WATCHDOG_INTERVAL_SECONDS = 10
HEALTH_INTERVAL_SECONDS = 60
POLICY_TIMEOUT_SECONDS = 5

EXPORT_DIR = "zha_viewer"

# Capture status values (shown on the switch entity and in diagnostics)
STATUS_OFF = "off"
STATUS_WAITING = "waiting_for_zha"
STATUS_UNSUPPORTED = "unsupported_radio"
STATUS_CAPTURING = "capturing"
STATUS_ERROR = "error"
