import { LitElement, html, css, nothing } from "lit";

const MAX_ROWS = 1000; // rows kept in the browser
const PAGE = 300;
const STATUS_POLL_MS = 5000;

const KIND_LABEL = {
  rx: "Received",
  tx: "Sent",
  route_record: "Route record",
  route_error: "Route error",
  join: "Join / rejoin",
  decode_error: "Decode error",
  unknown: "Unknown",
};

const KIND_FILTERS = {
  "": "All types",
  messages: "Messages (sent + received)",
  route: "Routing (records + errors)",
  join: "Joins / rejoins",
};
const KIND_SETS = {
  messages: ["rx", "tx"],
  route: ["route_record", "route_error"],
  join: ["join"],
};

const ISSUES = {
  ack_lost: {
    label: "ack lost",
    text: "Sending failed, but the device answered: it received the message and only its acknowledgement was lost.",
  },
  ack_lost_likely: {
    label: "ack lost?",
    text:
      "Sending failed, but the device sent something on the same cluster meanwhile, so it probably received it. " +
      'Turn on "Record outgoing message contents" for exact matching.',
  },
  delivery_failed: { label: "failed", text: "Sending failed and nothing came back from the device." },
  no_reply: {
    label: "no reply",
    text:
      "Delivered, but the expected reply didn't arrive within 20 seconds. Requests many devices don't support " +
      "(routing and binding tables) are only flagged if the device has answered one before.",
  },
  retry: { label: "retry", text: "The same message was sent again (same destination, transaction number and contents)." },
  duplicate: { label: "duplicate", text: "The same message was received again (same source, transaction number and contents)." },
  burst: {
    label: "burst",
    text:
      "The device sent 60 or more messages of its own within a minute (normal devices send at most about 25). " +
      "Usually a firmware fault or a device that keeps restarting.",
  },
};

const issueList = (row) => (row.issues || "").split(",").filter(Boolean);

const hex4 = (n) => (n == null ? "" : "0x" + n.toString(16).padStart(4, "0"));

function fmtTime(ts) {
  const d = new Date(ts * 1000);
  const p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`;
}

function fmtDate(ts) {
  return new Date(ts * 1000).toLocaleString();
}

function fmtDuration(seconds) {
  const m = Math.floor(seconds / 60);
  if (m < 1) return "under a minute";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ${String(m % 60).padStart(2, "0")} min`;
  return `${Math.floor(h / 24)} d ${h % 24} h`;
}

function fmtClock(ts) {
  const d = new Date(ts * 1000);
  const sameDay = d.toDateString() === new Date().toDateString();
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return sameDay ? time : `${d.toLocaleDateString([], { day: "numeric", month: "short" })} ${time}`;
}

function fmtInterval(seconds) {
  if (seconds == null) return "";
  if (seconds < 90) return `${Math.round(seconds)} s`;
  if (seconds < 5400) return `${Math.round(seconds / 60)} min`;
  return `${(seconds / 3600).toFixed(1)} h`;
}

function ago(ts) {
  if (!ts) return "—";
  return `${fmtInterval(Math.max(0, Date.now() / 1000 - ts))} ago`;
}

const fmtMs = (ms) => (ms == null ? "" : ms >= 10000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`);

function bucketLabel(seconds) {
  if (seconds === 60) return "minute";
  if (seconds === 3600) return "hour";
  return seconds < 3600 ? `${seconds / 60} minutes` : `${seconds / 3600} hours`;
}

const pct = (v, digits = 0) => (v == null ? "" : `${(v * 100).toFixed(digits)}%`);
const num = (v) => (v == null ? "" : v >= 100 ? Math.round(v).toString() : String(v));

const STATS_WINDOWS = { 900: "Last 15 min", 3600: "Last hour", 21600: "Last 6 hours", 86400: "Last 24 hours", "": "All stored" };
const STATS_POLL_TICKS = 3; // statistics refresh every third status poll (15 s)

// Chart series colors (validated categorical slots 1-2, and the status color for failures).
const CHART_COLORS = {
  light: { received: "#257de0", sent: "#f47230", failed: "#dc3c3d" },
  dark: { received: "#338ced", sent: "#e76624", failed: "#dc3c3d" },
};

const HEALTH_STATES = {
  silent: { label: "silent", order: 0, text: "Quiet for much longer than usual" },
  not_heard: { label: "not heard", order: 1, text: "Nothing received from it since capturing started" },
  learning: { label: "learning", order: 2, text: "Not heard often enough yet to know its usual interval" },
  ok: { label: "ok", order: 3, text: "Heard within its usual interval" },
  not_capturing: { label: "—", order: 4, text: "Capture is off" },
};

const DEFAULT_FILTERS = Object.freeze({
  ieee: "",
  direction: "",
  kind: "",
  failed_only: false,
  undecoded: false,
  issue: "",
  hide_loopback: true,
  text: "",
});

function mb(bytes) {
  return (bytes / 1024 / 1024).toFixed(1);
}

/** Same rules as store.build_where, applied to live rows. */
function matches(row, f) {
  if (f.ieee && row.src_ieee !== f.ieee && row.dst_ieee !== f.ieee) return false;
  if (f.direction && row.direction !== f.direction) return false;
  if (f.kinds && f.kinds.length && !f.kinds.includes(row.kind)) return false;
  if (f.failed_only && row.status !== "failed") return false;
  if (f.issue) {
    const list = issueList(row);
    if (f.issue === "any" ? !list.length : !list.includes(f.issue)) return false;
  }
  if (f.undecoded && row.decode_status !== "partial" && row.decode_status !== "raw") return false;
  if (f.cluster != null && row.cluster !== f.cluster) return false;
  if (f.hide_loopback !== false && row.ezsp_type && row.ezsp_type.includes("LOOPBACK")) return false;
  const text = (f.text || "").trim().toLowerCase();
  if (text) {
    const hay = [row.cluster_name, row.command_name, row.payload_hex, row.src_ieee, row.dst_ieee, row.status_name, row.summary]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (!hay.includes(text)) return false;
  }
  return true;
}

/** A round axis maximum at or above the largest value, with a whole half (2, 4, 6, 8, 10 × 10^n). */
function niceMax(value) {
  const step = 10 ** Math.floor(Math.log10(value));
  for (const m of [1, 2, 4, 6, 8, 10]) if (value <= m * step) return Math.max(2, m * step);
  return value;
}

class ZhaViewerPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    panel: { attribute: false },
    _rows: { state: true },
    _devices: { state: true },
    _status: { state: true },
    _filters: { state: true },
    _paused: { state: true },
    _pending: { state: true },
    _selected: { state: true },
    _error: { state: true },
    _loading: { state: true },
    _hasOlder: { state: true },
    _tab: { state: true },
    _problems: { state: true },
    _stats: { state: true },
    _statsWindow: { state: true },
    _problemsWindow: { state: true },
    _statsDevice: { state: true },
    _sorts: { state: true },
    _hover: { state: true },
    _health: { state: true },
    _allCounters: { state: true },
  };

  constructor() {
    super();
    this._rows = [];
    this._devices = {};
    this._status = null;
    this._filters = { ...DEFAULT_FILTERS };
    this._paused = false;
    this._pending = [];
    this._selected = null;
    this._error = "";
    this._loading = false;
    this._hasOlder = false;
    this._tab = "messages";
    this._problems = null;
    this._stats = null;
    this._statsWindow = "3600";
    // Problems count the last 24 hours by default: everything stored can be days old.
    this._problemsWindow = "86400";
    this._statsDevice = "";
    // Table sorting: table -> { key, dir } (dir 1 ascending, -1 descending); none = default order.
    this._sorts = { stats: { key: "messages", dir: -1 } };
    this._hover = null;
    this._health = null;
    this._allCounters = false;
    this._ticks = 0;
    this._started = false;
    this._unsub = null;
    this._timer = null;
    this._textDebounce = null;
  }

  // --- lifecycle -----------------------------------------------------------
  updated(changed) {
    if (changed.has("hass") && this.hass && !this._started) {
      this._started = true;
      this._start();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    if (this._started) this._start();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stop();
  }

  async _start() {
    this._stop();
    try {
      await Promise.all([this._loadDevices(), this._loadStatus(), this._loadHealth(), this._loadProblems()]);
      await this._reload();
      this._unsub = await this.hass.connection.subscribeMessage((ev) => this._onRows(ev.rows, ev.updates), {
        type: "zha_viewer/subscribe",
      });
      this._timer = setInterval(() => {
        this._ticks += 1;
        this._loadStatus();
        // The Problems tab's badge counts the chosen window: keep it fresh on every tab.
        if (this._tab === "problems" || this._ticks % 12 === 0) this._loadProblems();
        if (this._tab === "statistics" && this._ticks % STATS_POLL_TICKS === 0) this._loadStats();
        // The Health tab's badge counts silent devices: keep it fresh on every tab.
        if (this._tab === "health" || this._ticks % 12 === 0) this._loadHealth();
      }, STATUS_POLL_MS);
      this._error = "";
    } catch (err) {
      this._error = err?.message || String(err);
    }
  }

  _stop() {
    if (this._unsub) {
      this._unsub();
      this._unsub = null;
    }
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  // --- data ---------------------------------------------------------------
  _apiFilters() {
    const f = this._filters;
    return {
      ieee: f.ieee || null,
      direction: f.direction || null,
      kinds: KIND_SETS[f.kind] || null,
      failed_only: f.failed_only,
      undecoded: f.undecoded,
      issue: f.issue || null,
      hide_loopback: f.hide_loopback,
      text: f.text || null,
    };
  }

  async _loadDevices() {
    this._devices = await this.hass.callWS({ type: "zha_viewer/devices" });
  }

  async _loadProblems() {
    try {
      const since = this._problemsWindow ? Date.now() / 1000 - Number(this._problemsWindow) : null;
      this._problems = await this.hass.callWS({
        type: "zha_viewer/problems",
        filters: { hide_loopback: this._filters.hide_loopback, since },
      });
    } catch (err) {
      this._error = err?.message || String(err);
    }
  }

  async _loadStats() {
    try {
      const since = this._statsWindow ? Date.now() / 1000 - Number(this._statsWindow) : null;
      this._stats = await this.hass.callWS({
        type: "zha_viewer/statistics",
        since,
        ieee: this._statsDevice || null,
      });
    } catch (err) {
      this._error = err?.message || String(err);
    }
  }

  async _loadHealth() {
    try {
      this._health = await this.hass.callWS({ type: "zha_viewer/health" });
    } catch (err) {
      this._error = err?.message || String(err);
    }
  }

  async _loadStatus() {
    try {
      this._status = await this.hass.callWS({ type: "zha_viewer/status" });
    } catch (err) {
      this._error = err?.message || String(err);
    }
  }

  async _reload() {
    this._loading = true;
    try {
      const rows = await this.hass.callWS({
        type: "zha_viewer/messages",
        filters: this._apiFilters(),
        limit: PAGE,
      });
      this._rows = rows;
      this._pending = [];
      this._hasOlder = rows.length === PAGE;
    } finally {
      this._loading = false;
    }
  }

  async _loadOlder() {
    if (!this._rows.length) return;
    this._loading = true;
    try {
      const older = await this.hass.callWS({
        type: "zha_viewer/messages",
        filters: this._apiFilters(),
        before_id: this._rows[this._rows.length - 1].id,
        limit: PAGE,
      });
      this._rows = [...this._rows, ...older];
      this._hasOlder = older.length === PAGE;
    } finally {
      this._loading = false;
    }
  }

  _onRows(rows, updates) {
    if (updates?.length) this._applyUpdates(updates);
    if (!rows?.length) return;
    const f = this._apiFilters();
    const fresh = rows.filter((r) => matches(r, f)).reverse(); // newest first
    if (!fresh.length) return;
    const unknown = fresh.some(
      (r) => (r.src_ieee && !this._devices[r.src_ieee]) || (r.dst_ieee && !this._devices[r.dst_ieee])
    );
    if (unknown) this._loadDevices();
    if (this._paused) {
      this._pending = [...fresh, ...this._pending].slice(0, MAX_ROWS);
      return;
    }
    this._rows = [...fresh, ...this._rows].slice(0, MAX_ROWS);
  }

  /** Earlier rows changed: a reply was paired, or a request got no reply. */
  _applyUpdates(updates) {
    const byId = new Map(updates.map((u) => [u.id, u]));
    const swap = (list) => (list.some((r) => byId.has(r.id)) ? list.map((r) => byId.get(r.id) || r) : list);
    this._rows = swap(this._rows);
    this._pending = swap(this._pending);
    if (this._selected && byId.has(this._selected.id)) this._selected = byId.get(this._selected.id);
  }

  async _select(id) {
    let row = this._rows.find((r) => r.id === id) || this._pending.find((r) => r.id === id);
    if (!row) {
      const found = await this.hass.callWS({ type: "zha_viewer/get", ids: [id] });
      row = found[0];
    }
    if (row) this._selected = row;
    else this._error = `Message #${id} is no longer stored.`;
  }

  _setTab(tab) {
    this._tab = tab;
    if (tab === "problems") this._loadProblems();
    if (tab === "statistics") this._loadStats();
    if (tab === "health") {
      this._loadHealth();
      this._loadDevices(); // parents and link quality may have changed since the last scan
    }
  }

  _setProblemsWindow(value) {
    this._problemsWindow = value;
    this._loadProblems();
  }

  _setStatsWindow(value) {
    this._statsWindow = value;
    this._loadStats();
  }

  _setStatsDevice(ieee) {
    this._statsDevice = this._statsDevice === ieee ? "" : ieee;
    this._hover = null;
    this._loadStats();
  }

  _showDeviceMessages(ieee) {
    this._filters = { ...DEFAULT_FILTERS, ieee };
    this._tab = "messages";
    this._reload();
  }

  _showDeviceProblems(ieee) {
    this._filters = { ...this._filters, ieee, issue: "any" };
    this._tab = "messages";
    this._reload();
  }

  // --- actions ------------------------------------------------------------
  _setFilter(key, value) {
    this._filters = { ...this._filters, [key]: value };
    if (key === "text") {
      clearTimeout(this._textDebounce);
      this._textDebounce = setTimeout(() => this._reload(), 300);
    } else {
      this._reload();
    }
  }

  _clearFilters() {
    clearTimeout(this._textDebounce);
    this._filters = { ...DEFAULT_FILTERS };
    this._reload();
  }

  _filtersChanged() {
    return Object.keys(DEFAULT_FILTERS).some((k) => this._filters[k] !== DEFAULT_FILTERS[k]);
  }

  _togglePause() {
    this._paused = !this._paused;
    if (!this._paused && this._pending.length) {
      this._rows = [...this._pending, ...this._rows].slice(0, MAX_ROWS);
      this._pending = [];
    }
  }

  async _toggleCapture(ev) {
    await this.hass.callWS({ type: "zha_viewer/set_capture", enabled: ev.target.checked });
    await this._loadStatus();
  }

  async _clear() {
    if (!confirm("Delete all captured messages from memory?")) return;
    await this.hass.callWS({ type: "zha_viewer/clear" });
    this._rows = [];
    this._pending = [];
    this._selected = null;
    await this._loadStatus();
  }

  async _export() {
    const url = `/api/zha_viewer/export?filters=${encodeURIComponent(JSON.stringify(this._apiFilters()))}`;
    const resp = await this.hass.fetchWithAuth(url);
    if (!resp.ok) {
      this._error = `Export failed: HTTP ${resp.status}`;
      return;
    }
    const blob = await resp.blob();
    const name =
      /filename="([^"]+)"/.exec(resp.headers.get("Content-Disposition") || "")?.[1] || "zha_viewer.jsonl";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  // --- naming -------------------------------------------------------------
  _deviceName(ieee, nwk) {
    const dev = ieee && this._devices[ieee];
    if (dev) return dev.role === "Coordinator" ? "Coordinator" : dev.name;
    if (ieee) return ieee;
    if (nwk == null) return "—";
    if (nwk >= 0xfff8) return `Broadcast ${hex4(nwk)}`;
    return `NWK ${hex4(nwk)}`;
  }

  _target(row) {
    if (row.dst_mode === "multicast") return `Group ${hex4(row.group_id)}`;
    if (row.dst_mode === "broadcast" && !row.dst_ieee) return row.dst_nwk != null ? `Broadcast ${hex4(row.dst_nwk)}` : "Broadcast";
    return this._deviceName(row.dst_ieee, row.dst_nwk);
  }

  _cluster(row) {
    if (row.kind !== "rx" && row.kind !== "tx") return "";
    return row.cluster_name ? `${row.cluster_name}` : hex4(row.cluster);
  }

  _command(row) {
    switch (row.kind) {
      case "rx":
      case "tx":
        if (row.command_name) return row.command_name.replace(/_/g, " ");
        if (row.command_id != null) return `cmd 0x${row.command_id.toString(16).padStart(2, "0")}`;
        return row.kind === "tx" ? "(contents not recorded)" : "";
      case "route_record":
        return `via ${(row.relays || []).map((n) => this._nameForNwk(n)).join(" → ") || "direct"}`;
      case "join":
        return (row.status_name || "").replace(/_/g, " ").toLowerCase();
      default:
        return KIND_LABEL[row.kind] || row.kind;
    }
  }

  _nameForNwk(nwk) {
    const found = Object.entries(this._devices).find(([, d]) => d.nwk === nwk);
    return found ? this._deviceName(found[0], nwk) : `NWK ${hex4(nwk)}`;
  }

  // --- table sorting ------------------------------------------------------------
  /**
   * Sort rows by the table's chosen column. cols: key -> value getter. Empty values
   * (null, undefined, "") always go last; without a chosen column the rows keep their order.
   */
  _sortRows(table, rows, cols) {
    const sort = this._sorts[table];
    const get = sort && cols[sort.key];
    if (!get) return rows;
    const empty = (v) => v == null || v === "" || (typeof v === "number" && Number.isNaN(v));
    return rows
      .map((r, i) => [get(r), i, r])
      .sort(([va, ia], [vb, ib]) => {
        if (empty(va) || empty(vb)) return empty(va) - empty(vb) || ia - ib;
        const c = typeof va === "string" ? va.localeCompare(vb, undefined, { numeric: true }) : va - vb;
        return c * sort.dir || ia - ib;
      })
      .map(([, , r]) => r);
  }

  /** Click a header to sort by it; click again to reverse. Text starts A-Z, numbers largest first. */
  _setSort(table, key, text) {
    const cur = this._sorts[table];
    const dir = cur?.key === key ? -cur.dir : text ? 1 : -1;
    this._sorts = { ...this._sorts, [table]: { key, dir } };
  }

  _th(table, key, label, { num: isNum = false, text = false, title = "" } = {}) {
    const sort = this._sorts[table];
    const on = sort?.key === key;
    return html`<th
      class="sortable ${isNum ? "num" : ""} ${on ? "sorted" : ""}"
      title=${title || nothing}
      aria-sort=${on ? (sort.dir > 0 ? "ascending" : "descending") : "none"}
      @click=${() => this._setSort(table, key, text)}
    >${label}<span class="arrow">${on ? (sort.dir > 0 ? "▲" : "▼") : ""}</span></th>`;
  }

  _sortedDevices() {
    return Object.entries(this._devices)
      .filter(([, d]) => d.role !== "Coordinator")
      .sort((a, b) => a[1].name.localeCompare(b[1].name));
  }

  // --- render -------------------------------------------------------------
  render() {
    const s = this._status;
    return html`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Zigbee Traffic</div>
      </div>
      <div class="content ${this._tab === "messages" ? "fixed" : ""}">
        ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
        ${this._renderStatus(s)} ${this._renderTabs(s)}
        ${this._tab === "problems"
          ? this._renderProblems()
          : this._tab === "statistics"
            ? this._renderStatistics()
            : this._tab === "health"
              ? this._renderHealth()
              : html`${this._renderFilters()}
              <div class="main ${this._selected ? "with-details" : ""}">
                ${this._renderTable()} ${this._selected ? this._renderDetails(this._selected) : nothing}
              </div>`}
      </div>
    `;
  }

  _renderStatus(s) {
    if (!s) return html`<div class="card status">Loading…</div>`;
    const capturing = s.status === "capturing";
    return html`
      <div class="card status">
        <label class="capture">
          <input type="checkbox" .checked=${s.enabled} @change=${this._toggleCapture} />
          Capture
        </label>
        <span class="chip ${capturing ? "ok" : s.status === "off" ? "" : "warn"}" title=${s.status_detail || ""}
          >${s.status.replace(/_/g, " ")}</span
        >
        ${capturing && s.capture_started ? this._renderSince(s) : nothing}
        ${s.status_detail ? html`<span class="muted small">${s.status_detail}</span>` : nothing}
        <span class="stat"><b>${s.messages}</b> stored</span>
        <span class="stat ${s.failed ? "bad" : ""}"><b>${s.failed}</b> failed</span>
        <span class="stat"><b>${mb(s.used_bytes)}</b> / ${mb(s.max_bytes)} MB</span>
        ${s.undecoded
          ? html`<span class="stat muted clickable" title="Show them" @click=${() => this._setFilter("undecoded", true)}
              ><b>${s.undecoded}</b> not fully decoded</span
            >`
          : nothing}
        ${s.queue_dropped ? html`<span class="stat bad"><b>${s.queue_dropped}</b> dropped</span>` : nothing}
        ${s.evicted ? html`<span class="stat muted">${s.evicted} oldest removed</span>` : nothing}
        <span class="stat muted">EZSP v${s.ezsp_version ?? "?"}${s.outgoing_payloads_active ? " · outgoing contents on" : ""}</span>
        <span class="spacer"></span>
        <button @click=${this._togglePause}>
          ${this._paused ? `Resume${this._pending.length ? ` (${this._pending.length} new)` : ""}` : "Pause"}
        </button>
        <button @click=${this._export} title="Download the messages that match the filters">Export</button>
        <button class="danger" @click=${this._clear}>Clear</button>
      </div>
    `;
  }

  _renderSince(s) {
    const started = s.capture_started;
    let title = `Capturing since ${fmtDate(started)}`;
    if (s.first_ts && s.last_ts) title += `
Stored messages: ${fmtDate(s.first_ts)} – ${fmtDate(s.last_ts)}`;
    // Cleared, or oldest messages removed by the memory limit: say what the list covers.
    const partial = s.first_ts && s.first_ts - started > 60;
    return html`<span class="stat" title=${title}
      >since <b>${fmtClock(started)}</b> · ${fmtDuration(Date.now() / 1000 - started)}${partial
        ? html` <span class="muted">(stored from ${fmtClock(s.first_ts)})</span>`
        : nothing}</span
    >`;
  }

  /** Problem totals per kind in the Problems tab's window. */
  _problemTotals() {
    const totals = Object.fromEntries(Object.keys(ISSUES).map((k) => [k, 0]));
    for (const p of this._problems || []) for (const k of Object.keys(ISSUES)) totals[k] += p[k] || 0;
    return totals;
  }

  _renderTabs(s) {
    const problems = Object.values(this._problemTotals()).reduce((a, b) => a + b, 0);
    const windowLabel = STATS_WINDOWS[this._problemsWindow] || "";
    return html`
      <div class="tabs">
        <button class="tab ${this._tab === "messages" ? "active" : ""}" @click=${() => this._setTab("messages")}>
          Messages
        </button>
        <button class="tab ${this._tab === "problems" ? "active" : ""}" @click=${() => this._setTab("problems")}>
          Problems${problems
            ? html` <span class="count" title=${`Problems in the ${windowLabel.toLowerCase()}`}>${problems}</span>`
            : nothing}
        </button>
        <button class="tab ${this._tab === "statistics" ? "active" : ""}" @click=${() => this._setTab("statistics")}>
          Statistics
        </button>
        <button class="tab ${this._tab === "health" ? "active" : ""}" @click=${() => this._setTab("health")}>
          Health${this._health?.silent?.length
            ? html` <span class="count bad-count" title="Silent devices">${this._health.silent.length}</span>`
            : nothing}
        </button>
      </div>
    `;
  }

  _renderProblems() {
    const list = this._problems;
    if (!list) return html`<div class="card">Loading…</div>`;
    const totals = this._problemTotals();
    const rows = list
      .filter((p) => this._devices[p.ieee]?.role !== "Coordinator")
      .map((p) => ({
        ...p,
        problems: Object.keys(ISSUES).reduce((a, k) => a + (p[k] || 0), 0),
        rate: p.sent ? p.failed / p.sent : 0,
      }))
      .sort((a, b) => b.problems - a.problems || b.rate - a.rate || b.sent + b.received - (a.sent + a.received));
    const issueKeys = Object.keys(ISSUES).filter((k) => k !== "delivery_failed");
    const sorted = this._sortRows("problems", rows, {
      device: (p) => this._deviceName(p.ieee),
      sent: (p) => p.sent || 0,
      received: (p) => p.received || 0,
      failed: (p) => p.failed || 0,
      rate: (p) => (p.sent ? p.rate : null),
      ...Object.fromEntries(issueKeys.map((k) => [k, (p) => p[k] || 0])),
      reply: (p) => p.avg_latency_ms,
      heard: (p) => p.last_heard,
    });
    return html`
      <div class="card filters">
        <select @change=${(e) => this._setProblemsWindow(e.target.value)}>
          ${Object.entries(STATS_WINDOWS).map(
            ([v, l]) => html`<option value=${v} ?selected=${this._problemsWindow === v}>${l}</option>`
          )}
        </select>
        <span class="muted small">Counts only messages from this window.</span>
      </div>
      <div class="card problems-intro">
        ${Object.entries(ISSUES).map(
          ([k, v]) => html`<span class="issue-sum" title=${v.text}
            ><span class="badge issue-${k}">${v.label}</span> <b>${totals[k] || 0}</b></span
          >`
        )}
        <div class="muted small">
          Exact request/reply matching needs "Record outgoing message contents" (integration options); without it,
          lost acknowledgements are only guessed ("ack lost?") and missing replies can't be detected. Click a device to
          see its problem messages.
        </div>
      </div>
      <div class="card table-wrap problems">
        <table>
          <thead>
            <tr>
              ${this._th("problems", "device", "Device", { text: true })}
              ${this._th("problems", "sent", "Sent", { num: true })}
              ${this._th("problems", "received", "Received", { num: true })}
              ${this._th("problems", "failed", "Failed", { num: true })}
              ${this._th("problems", "rate", "Fail rate", { num: true })}
              ${issueKeys.map((k) => this._th("problems", k, ISSUES[k].label, { num: true, title: ISSUES[k].text }))}
              ${this._th("problems", "reply", "Reply", { num: true, title: "Average time from send confirmation to reply" })}
              ${this._th("problems", "heard", "Last heard")}
            </tr>
          </thead>
          <tbody>
            ${sorted.map(
              (p) => html`<tr class=${p.problems ? "has-problems" : ""} @click=${() => this._showDeviceProblems(p.ieee)}>
                <td>${this._deviceName(p.ieee)}</td>
                <td class="num">${p.sent || ""}</td>
                <td class="num">${p.received || ""}</td>
                <td class="num ${p.failed ? "bad" : ""}">${p.failed || ""}</td>
                <td class="num ${p.rate >= 0.1 ? "bad" : ""}">${p.rate ? pct(p.rate) : ""}</td>
                ${Object.keys(ISSUES)
                  .filter((k) => k !== "delivery_failed")
                  .map((k) => html`<td class="num">${p[k] || ""}</td>`)}
                <td class="num">${p.avg_latency_ms != null ? `${p.avg_latency_ms} ms` : ""}</td>
                <td>${ago(p.last_heard)}</td>
              </tr>`
            )}
          </tbody>
        </table>
        ${!rows.length ? html`<div class="empty">No messages in this window.</div>` : nothing}
      </div>
    `;
  }

  // --- statistics -----------------------------------------------------------
  _coordinatorIeee() {
    return Object.keys(this._devices).find((k) => this._devices[k].role === "Coordinator");
  }

  /** How a device reaches the coordinator, from ZHA's last network scan. */
  _link(ieee) {
    const d = this._devices[ieee];
    if (!d) return { text: "", title: "" };
    const scanned = Object.values(this._devices).some((x) => x.coordinator_lqi != null || x.parent);
    if (d.parent) {
      if (d.parent === this._coordinatorIeee())
        return { text: "direct", title: `Child of the coordinator (link LQI ${d.parent_lqi ?? "?"})` };
      return {
        text: `via ${this._deviceName(d.parent)}`,
        title: `Its parent is ${this._deviceName(d.parent)} (link LQI ${d.parent_lqi ?? "?"}). The coordinator measures the signal of the last router on the way, not of this device.`,
      };
    }
    if (d.coordinator_lqi != null)
      return { text: "neighbor", title: `In the coordinator's neighbor table (link LQI ${d.coordinator_lqi})` };
    if (!scanned) return { text: "", title: "ZHA hasn't scanned the network yet" };
    if (d.role === "Router")
      return { text: "via routers", title: "Not a neighbor of the coordinator: its messages are relayed by other routers." };
    return { text: "", title: "Parent not known from the last network scan" };
  }

  _renderStatistics() {
    const st = this._stats;
    if (!st) return html`<div class="card">Loading…</div>`;
    const n = st.network;
    const sel = this._statsDevice;
    const hours = st.hours;
    return html`<div class="page">
      <div class="card filters">
        <select @change=${(e) => this._setStatsWindow(e.target.value)}>
          ${Object.entries(STATS_WINDOWS).map(
            ([v, l]) => html`<option value=${v} ?selected=${this._statsWindow === v}>${l}</option>`
          )}
        </select>
        <span class="muted small"
          >${fmtClock(st.start)} – ${fmtClock(st.now)} (${fmtDuration(st.now - st.start)})${this._statsWindow &&
          st.now - st.start < Number(this._statsWindow) - 60
            ? " · only this much is stored"
            : ""}</span
        >
        <span class="spacer"></span>
        <span class="muted small">Click a device for its own chart and message types.</span>
      </div>
      <div class="tiles">
        ${this._tile(num(n.per_hour) || n.messages, n.per_hour != null ? "messages / hour" : "messages", `${n.messages} messages: ${n.received} received, ${n.sent} sent`)}
        ${this._tile(pct(n.fail_rate, 1) || "—", "of sends failed", `${n.failed} of ${n.sent} messages sent by the coordinator failed`, n.fail_rate >= 0.05)}
        ${this._tile(
          pct(n.read_share),
          "is ZHA polling",
          "Attribute reads ZHA sends to ask devices for values (the request and its reply), as a share of all traffic"
        )}
        ${this._tile(n.devices, "devices heard", "Devices that sent or received at least one message in this window")}
      </div>
      <div class="card chart-card">
        <div class="chart-head">
          <b>${sel ? this._deviceName(sel) : "All devices"}</b>
          <span class="muted small">messages per ${bucketLabel(st.bucket_seconds)}</span>
          ${sel
            ? html`<button class="small-btn" @click=${() => this._setStatsDevice(sel)}>All devices</button>
                <button class="small-btn" @click=${() => this._showDeviceMessages(sel)}>Show messages</button>`
            : nothing}
          <span class="spacer"></span>
          ${this._legend()}
        </div>
        ${this._renderChart(st.timeline, st.bucket_seconds)}
      </div>
      ${sel && st.device_types ? this._renderTypes(st, hours) : nothing} ${this._renderStatsTable(st)}
    </div>`;
  }

  _tile(value, label, title, bad = false) {
    return html`<div class="card tile" title=${title}>
      <div class="tile-value ${bad ? "bad" : ""}">${value}</div>
      <div class="muted small">${label}</div>
    </div>`;
  }

  _colors() {
    return CHART_COLORS[this.hass?.themes?.darkMode ? "dark" : "light"];
  }

  _legend() {
    const c = this._colors();
    return html`<span class="legend">
      <span><i class="swatch" style="background:${c.received}"></i>Received</span>
      <span><i class="swatch" style="background:${c.sent}"></i>Sent</span>
      <span><i class="dot" style="background:${c.failed}"></i>Failed sends</span>
    </span>`;
  }

  _renderChart(buckets, size) {
    if (!buckets?.length) return html`<div class="empty">No messages in this window.</div>`;
    const c = this._colors();
    const max = Math.max(1, ...buckets.map((b) => b.received + b.sent));
    const top = niceMax(max);
    const hover = this._hover != null ? buckets[this._hover] : null;
    const labelEvery = Math.max(1, Math.ceil(buckets.length / 6));
    return html`
      <div class="chart" @mouseleave=${() => (this._hover = null)}>
        <div class="y-axis">
          <span>${top}</span><span>${top / 2}</span><span>0</span>
        </div>
        <div class="plot">
          <div class="grid"><i></i><i></i><i></i></div>
          <div class="cols">
            ${buckets.map(
              (b, i) => html`<div
                class="col ${this._hover === i ? "hover" : ""}"
                @mouseenter=${() => (this._hover = i)}
              >
                <div class="stack">
                  ${b.sent
                    ? html`<div class="seg ${b.received ? "" : "end"}" style="height:${(b.sent / top) * 100}%;background:${c.sent}"></div>`
                    : nothing}
                  ${b.received
                    ? html`<div class="seg end" style="height:${(b.received / top) * 100}%;background:${c.received}"></div>`
                    : nothing}
                </div>
                <div class="fail-row">${b.failed ? html`<i class="dot" style="background:${c.failed}"></i>` : nothing}</div>
              </div>`
            )}
          </div>
          <div class="x-axis">
            ${buckets.map(
              (b, i) => html`<span>${i % labelEvery === 0 ? fmtClock(b.t) : ""}</span>`
            )}
          </div>
          ${hover
            ? html`<div
                class="tooltip"
                style="left:${((this._hover + 0.5) / buckets.length) * 100}%;"
                data-side=${this._hover > buckets.length / 2 ? "left" : "right"}
              >
                <b>${fmtClock(hover.t)} – ${fmtClock(hover.t + size)}</b>
                <div><i class="swatch" style="background:${c.received}"></i>Received <b>${hover.received}</b></div>
                <div><i class="swatch" style="background:${c.sent}"></i>Sent <b>${hover.sent}</b></div>
                <div><i class="dot" style="background:${c.failed}"></i>Failed sends <b>${hover.failed}</b></div>
              </div>`
            : nothing}
        </div>
      </div>
    `;
  }

  _renderTypes(st, hours) {
    const d = st.device;
    const perHour = (count) => (hours >= 1 / 60 ? ` · ${num(Math.round((count / hours) * 10) / 10)}/h` : "");
    return html`
      <div class="card">
        <div class="section-label">
          Message types · ${this._deviceName(this._statsDevice)}
          ${d ? html`<span class="muted small">${d.messages} messages${d.per_hour != null ? `, ${num(d.per_hour)} per hour` : ""}</span>` : nothing}
        </div>
        <table class="kv types">
          ${st.device_types.map(
            (t) => html`<tr>
              <th class="dir">${t.direction === "in" ? "←" : "→"}</th>
              <td>${t.cluster}</td>
              <td>${t.command.replace(/_/g, " ")}</td>
              <td class="num"><b>${t.count}</b><span class="muted small">${perHour(t.count)}</span></td>
            </tr>`
          )}
        </table>
      </div>
    `;
  }

  _renderStatsTable(st) {
    const cols = [
      ["device", "Device", "", (d) => this._deviceName(d.ieee)],
      ["messages", "Msgs / h", "Messages sent and received per hour", (d) => d.per_hour ?? d.messages],
      ["share", "Share", "Share of all messages in this window", (d) => d.share],
      ["own_per_hour", "Own / h", "Messages the device sent on its own (reports, commands), not replies", (d) => d.own_per_hour ?? d.own],
      ["reads_per_hour", "ZHA reads / h", "Attribute reads ZHA sent to the device that it answered (polling)", (d) => d.reads_per_hour ?? d.reads],
      ["fail_rate", "Failed", "Share of messages sent to the device that failed", (d) => d.fail_rate],
      ["latency_avg", "Reply", "Average time from send confirmation to the device's reply", (d) => d.latency_avg],
      [
        "rssi_avg",
        "RSSI",
        "Signal of received messages as measured by the coordinator (average, weakest). It's the last hop: for a device whose messages are relayed by a router, it's that router's signal.",
        (d) => d.rssi_avg,
      ],
      ["link", "Link", "How the device reached the coordinator at ZHA's last network scan", (d) => this._link(d.ieee).text],
      ["joins", "Rejoins", "Joins and rejoins in this window", (d) => d.joins],
      ["types", "Main messages", "", (d) => ""],
    ];
    const rows = this._sortRows(
      "stats",
      st.devices.filter((d) => this._devices[d.ieee]?.role !== "Coordinator"),
      Object.fromEntries(cols.filter((c) => c[0] !== "types").map((c) => [c[0], c[3]]))
    );
    return html`
      <div class="card table-wrap stats-table">
        <table>
          <thead>
            <tr>
              ${cols.map(([key, label, title]) =>
                key === "types"
                  ? html`<th>${label}</th>`
                  : this._th("stats", key, label, { num: key !== "device" && key !== "link", text: key === "device" || key === "link", title })
              )}
            </tr>
          </thead>
          <tbody>
            ${rows.map((d) => {
              const link = this._link(d.ieee);
              const main = d.types.slice(0, 2);
              return html`<tr class=${this._statsDevice === d.ieee ? "selected" : ""} @click=${() => this._setStatsDevice(d.ieee)}>
                <td>${this._deviceName(d.ieee)}</td>
                <td class="num">${num(d.per_hour ?? d.messages)}</td>
                <td class="num">${pct(d.share)}</td>
                <td class="num">${num(d.own_per_hour ?? d.own) || ""}</td>
                <td class="num">${d.reads ? num(d.reads_per_hour ?? d.reads) : ""}</td>
                <td class="num ${d.fail_rate >= 0.1 ? "bad" : ""}" title=${d.sent ? `${d.failed} of ${d.sent}` : ""}>
                  ${d.fail_rate ? pct(d.fail_rate) : d.sent ? html`<span class="muted">0%</span>` : ""}
                </td>
                <td class="num" title=${d.latency_max != null ? `longest ${fmtMs(d.latency_max)}` : ""}>
                  ${fmtMs(d.latency_avg)}
                </td>
                <td class="num" title=${d.rssi_min != null ? `${d.rssi_min} to ${d.rssi_max} dBm, LQI ${d.lqi_avg}` : ""}>
                  ${d.rssi_avg != null ? html`${Math.round(d.rssi_avg)} <span class="muted small">(${d.rssi_min})</span>` : ""}
                </td>
                <td title=${link.title}>${link.text}</td>
                <td class="num ${d.joins ? "bad" : ""}">${d.joins || ""}</td>
                <td class="muted" title=${d.types.map((t) => `${t.direction === "in" ? "←" : "→"} ${t.cluster} ${t.command}: ${t.count}`).join("\n")}>
                  ${main.map((t) => `${t.direction === "in" ? "←" : "→"} ${t.cluster} ${t.command.replace(/_/g, " ")}`).join(", ")}
                </td>
              </tr>`;
            })}
          </tbody>
        </table>
        ${!rows.length ? html`<div class="empty">No messages in this window.</div>` : nothing}
      </div>
    `;
  }

  // --- health -----------------------------------------------------------------
  _renderHealth() {
    const h = this._health;
    if (!h) return html`<div class="card">Loading…</div>`;
    const devices = h.devices
      .filter((d) => this._devices[d.ieee]?.role !== "Coordinator")
      .slice()
      .sort(
        (a, b) =>
          (HEALTH_STATES[a.state]?.order ?? 9) - (HEALTH_STATES[b.state]?.order ?? 9) ||
          this._deviceName(a.ieee).localeCompare(this._deviceName(b.ieee))
      );
    const typeOf = (ieee) => {
      const info = this._devices[ieee] || {};
      return [info.role === "EndDevice" ? "end device" : info.role?.toLowerCase(), info.power].filter(Boolean).join(", ");
    };
    const sortedDevices = this._sortRows("health", devices, {
      device: (d) => this._deviceName(d.ieee),
      type: (d) => typeOf(d.ieee),
      state: (d) => HEALTH_STATES[d.state]?.order ?? 9,
      heard: (d) => d.last_heard || d.last_seen,
      interval: (d) => d.interval,
      silent_after: (d) => d.silent_after,
      joins: (d) => (d.joins_24h ? d.joins_24h * 1000 + d.joins_1h : null),
      link: (d) => this._link(d.ieee).text,
    });
    const silent = devices.filter((d) => d.state === "silent");
    const rejoining = devices.filter((d) => d.joins_24h);
    const [sent, failed] = h.failures_1h || [0, 0];
    const counters = this._sortRows(
      "counters",
      (h.counters || []).filter((c) => this._allCounters || c.since_start),
      {
        name: (c) => c.name.replace(/_/g, " ").toLowerCase(),
        value: (c) => c.value,
        since_start: (c) => c.since_start,
        last_hour: (c) => c.last_hour,
        last_5min: (c) => c.last_5min,
      }
    );
    return html`<div class="page">
      <div class="card health-summary">
        ${!h.capturing
          ? html`<span class="chip warn">capture off</span> <span class="muted">Health is only measured while capturing.</span>`
          : silent.length
            ? html`<span class="chip bad-chip">${silent.length} silent</span>
                <span>${silent.map((d) => this._deviceName(d.ieee)).join(", ")}</span>`
            : html`<span class="chip ok">ok</span> <span>No device is quieter than usual.</span>`}
        ${rejoining.length
          ? html`<span><b>${rejoining.length}</b> device${rejoining.length > 1 ? "s" : ""} rejoined in 24 h</span>`
          : nothing}
        ${h.capturing && h.failures_1h
          ? html`<span title="Messages the coordinator sent in the last hour that failed"
              >Failed sends, last hour: <b class=${sent && failed / sent >= 0.05 ? "bad" : ""}>${failed}</b> of ${sent}${sent
                ? ` (${pct(failed / sent, 1)})`
                : ""}</span
            >`
          : nothing}
        <div class="muted small">
          Each device's usual interval is learned while capturing. A device is silent when it has been quiet for 3 times
          its usual interval and 1.5 times its longest gap, and at least 15 minutes (6 hours for battery devices). The
          sensors <i>ZHA Viewer silent devices</i> and <i>ZHA Viewer failed sends</i> show the same in Home Assistant.
        </div>
      </div>
      <div class="card table-wrap health-table">
        <table>
          <thead>
            <tr>
              ${this._th("health", "device", "Device", { text: true })}
              ${this._th("health", "type", "Type", { text: true })}
              ${this._th("health", "state", "State", { text: true })}
              ${this._th("health", "heard", "Last heard")}
              ${this._th("health", "interval", "Usual interval", { num: true, title: "Typical time between messages (90th percentile of the gaps)" })}
              ${this._th("health", "silent_after", "Silent after", { num: true, title: "Flagged silent after this long" })}
              ${this._th("health", "joins", "Rejoins", { num: true, title: "Joins and rejoins, last hour / last 24 hours" })}
              ${this._th("health", "link", "Link", { text: true, title: "How the device reached the coordinator at ZHA's last network scan" })}
            </tr>
          </thead>
          <tbody>
            ${sortedDevices.map((d) => {
              const state = HEALTH_STATES[d.state] || { label: d.state, text: "" };
              const link = this._link(d.ieee);
              const heard = d.last_heard || d.last_seen;
              return html`<tr class="state-${d.state}" @click=${() => this._showDeviceMessages(d.ieee)}>
                <td>${this._deviceName(d.ieee)}</td>
                <td class="muted">${typeOf(d.ieee)}</td>
                <td><span class="chip small-chip state ${d.state}" title=${state.text}>${state.label}</span></td>
                <td title=${heard ? fmtDate(heard) + (d.last_heard ? "" : " (seen by ZHA before this capture)") : ""}>
                  ${ago(heard)}${!d.last_heard && d.last_seen ? html` <span class="muted small">(ZHA)</span>` : nothing}
                </td>
                <td class="num">${d.interval != null ? fmtInterval(d.interval) : d.samples ? html`<span class="muted small">${d.samples} gaps</span>` : ""}</td>
                <td class="num">${fmtInterval(d.silent_after)}</td>
                <td class="num ${d.joins_1h ? "bad" : ""}">${d.joins_24h ? `${d.joins_1h} / ${d.joins_24h}` : ""}</td>
                <td title=${link.title}>${link.text}</td>
              </tr>`;
            })}
          </tbody>
        </table>
      </div>
      <div class="card counters">
        <div class="section-label">
          Coordinator counters
          <label class="small"
            ><input type="checkbox" .checked=${this._allCounters} @change=${(e) => (this._allCounters = e.target.checked)} />
            Show unchanged</label
          >
        </div>
        ${!h.counters?.length
          ? html`<div class="muted small">
              ${h.capturing ? "Read once a minute: the first reading comes within a minute." : "Read only while capturing."}
            </div>`
          : html`<table class="kv counter-table">
              <thead>
                <tr>
                  ${this._th("counters", "name", "Counter", { text: true })}
                  ${this._th("counters", "value", "Total", { num: true })}
                  ${this._th("counters", "since_start", "Since capture start", { num: true })}
                  ${this._th("counters", "last_hour", "Last hour", { num: true })}
                  ${this._th("counters", "last_5min", "Last 5 min", { num: true })}
                </tr>
              </thead>
              ${counters.map(
                (c) => html`<tr>
                  <th title=${c.group}>${c.name.replace(/_/g, " ").toLowerCase()} <span class="muted small">${c.group}</span></th>
                  <td class="num">${c.value}</td>
                  <td class="num">${c.since_start || ""}</td>
                  <td class="num">${c.last_hour || ""}</td>
                  <td class="num">${c.last_5min || ""}</td>
                </tr>`
              )}
            </table>
            <div class="muted small">
              Kept by the radio library (bellows/zigpy), which reads them from the dongle itself; reading them sends
              nothing over Zigbee.${counters.length ? "" : " No counter has changed since capturing started."}
            </div>`}
      </div>
    </div>`;
  }

  _renderFilters() {
    const f = this._filters;
    return html`
      <div class="card filters">
        <select .value=${f.ieee} @change=${(e) => this._setFilter("ieee", e.target.value)}>
          <option value="">All devices</option>
          ${this._sortedDevices().map(
            ([ieee, d]) =>
              html`<option value=${ieee} ?selected=${f.ieee === ieee}>${d.name}${d.area ? ` (${d.area})` : ""}</option>`
          )}
        </select>
        <select .value=${f.direction} @change=${(e) => this._setFilter("direction", e.target.value)}>
          <option value="">In + out</option>
          <option value="in">Received</option>
          <option value="out">Sent</option>
        </select>
        <select .value=${f.kind} @change=${(e) => this._setFilter("kind", e.target.value)}>
          ${Object.entries(KIND_FILTERS).map(([v, l]) => html`<option value=${v} ?selected=${f.kind === v}>${l}</option>`)}
        </select>
        <select .value=${f.issue} @change=${(e) => this._setFilter("issue", e.target.value)}>
          <option value="" ?selected=${!f.issue}>Any delivery</option>
          <option value="any" ?selected=${f.issue === "any"}>Any problem</option>
          ${Object.entries(ISSUES).map(
            ([k, v]) => html`<option value=${k} ?selected=${f.issue === k}>Problem: ${v.label}</option>`
          )}
        </select>
        <label><input type="checkbox" .checked=${f.failed_only} @change=${(e) => this._setFilter("failed_only", e.target.checked)} /> Failed only</label>
        <label title="Messages with unknown attributes, commands or bytes, to investigate"
          ><input type="checkbox" .checked=${f.undecoded} @change=${(e) => this._setFilter("undecoded", e.target.checked)} /> Not fully
          decoded</label
        >
        <label title="The coordinator hearing its own broadcasts"
          ><input type="checkbox" .checked=${f.hide_loopback} @change=${(e) => this._setFilter("hide_loopback", e.target.checked)} /> Hide loopback</label
        >
        <input
          class="search"
          type="search"
          placeholder="Search cluster, command, data, payload, IEEE…"
          .value=${f.text}
          @input=${(e) => this._setFilter("text", e.target.value)}
        />
        <button ?disabled=${!this._filtersChanged()} @click=${this._clearFilters} title="Back to the default view">
          Clear filters
        </button>
      </div>
    `;
  }

  _renderTable() {
    return html`
      <div class="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th></th>
              <th>From</th>
              <th>To</th>
              <th>Cluster</th>
              <th>Command</th>
              <th>Data</th>
              <th class="num">LQI</th>
              <th class="num">RSSI</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${this._rows.map((r) => this._renderRow(r))}
          </tbody>
        </table>
        ${!this._rows.length && !this._loading
          ? html`<div class="empty">No messages${this._status?.messages ? " match the filters" : " captured yet"}.</div>`
          : nothing}
        ${this._hasOlder
          ? html`<button class="older" ?disabled=${this._loading} @click=${this._loadOlder}>Load older</button>`
          : nothing}
      </div>
    `;
  }

  _renderRow(r) {
    const failed = r.status === "failed";
    const arrow = r.direction === "in" ? "←" : r.direction === "out" ? "→" : "·";
    return html`
      <tr
        class="${failed ? "failed" : ""} ${this._selected?.id === r.id ? "selected" : ""} kind-${r.kind}"
        @click=${() => (this._selected = this._selected?.id === r.id ? null : r)}
      >
        <td class="mono" title=${fmtDate(r.ts)}>${fmtTime(r.ts)}</td>
        <td class="dir" title=${KIND_LABEL[r.kind] || r.kind}>${arrow}</td>
        <td>${this._deviceName(r.src_ieee, r.src_nwk)}</td>
        <td>${this._target(r)}</td>
        <td>${this._cluster(r)}</td>
        <td>${this._command(r)}</td>
        <td class="data" title=${r.summary || ""}>${this._decodeMark(r)}${r.summary || ""}</td>
        <td class="num">${r.lqi ?? ""}</td>
        <td class="num">${r.rssi ?? ""}</td>
        <td>
          ${failed ? html`<span class="bad">${r.status_name || "failed"}</span>` : r.status === "ok" ? "ok" : ""}
          ${issueList(r)
            .filter((k) => k !== "delivery_failed")
            .map((k) => html` <span class="badge issue-${k}" title=${ISSUES[k]?.text || k}>${ISSUES[k]?.label || k}</span>`)}
          ${r.pair_id && r.latency_ms != null ? html`<span class="muted small"> ${r.latency_ms} ms</span>` : nothing}
        </td>
      </tr>
    `;
  }

  _decodeMark(r) {
    if (r.decode_status !== "partial" && r.decode_status !== "raw") return nothing;
    const issues = r.decoded?.issues?.join("\n") || "";
    return html`<span class="mark" title=${`Not fully decoded:\n${issues}`}>?</span>`;
  }

  _renderLinks(r) {
    const list = issueList(r);
    const pairLabel = r.direction === "out" ? (list.includes("ack_lost_likely") ? "Heard meanwhile" : "Reply") : "Request";
    if (!list.length && !r.pair_id && !r.first_id) return nothing;
    return html`
      ${list.length
        ? html`<ul class="problems-list">
            ${list.map(
              (k) => html`<li><span class="badge issue-${k}">${ISSUES[k]?.label || k}</span> ${ISSUES[k]?.text || ""}</li>`
            )}
          </ul>`
        : nothing}
      <div class="links">
        ${r.pair_id
          ? html`<a @click=${() => this._select(r.pair_id)}>${pairLabel} #${r.pair_id}</a>${r.latency_ms != null
                ? html` <span class="muted">(${r.latency_ms} ms after the send was confirmed)</span>`
                : nothing}`
          : nothing}
        ${r.first_id ? html`<a @click=${() => this._select(r.first_id)}>Original #${r.first_id}</a>` : nothing}
      </div>
    `;
  }

  _renderDecoded(r) {
    const d = r.decoded;
    if (!d || !r.decode_status) return nothing;
    const label = { full: "decoded", partial: "partly decoded", raw: "not decoded" }[r.decode_status];
    const attrs = d.attributes || [];
    const fields = d.fields ? Object.entries(d.fields) : [];
    const show = (v) => (v != null && typeof v === "object" ? JSON.stringify(v) : String(v));
    return html`
      <div class="section-label">
        Decoded${d.command ? html` · <b>${d.command.replace(/_/g, " ")}</b>` : nothing}
        <span class="chip small-chip ${r.decode_status === "full" ? "ok" : "warn"}">${label}</span>
      </div>
      ${attrs.length
        ? html`<table class="kv attrs">
            ${attrs.map(
              (a) => html`<tr>
                <th title=${a.id != null ? hex4(a.id) : ""}>
                  ${a.label || a.name || (a.id != null ? hex4(a.id) : "all")}
                  ${a.label && a.name ? html`<div class="muted small">${a.name}</div>` : nothing}
                </th>
                <td>
                  ${"value" in a
                    ? html`<b>${a.scale_assumed ? "~" : ""}${show(a.value)}${a.unit ? ` ${a.unit}` : ""}</b>
                        ${a.raw !== a.value ? html`<span class="muted"> (raw ${show(a.raw)})</span>` : nothing}`
                    : "raw" in a
                      ? show(a.raw)
                      : nothing}
                  ${a.status && a.status !== "SUCCESS" ? html`<span class="bad">${a.status}</span>` : nothing}
                  ${a.min_interval != null ? html`every ${a.min_interval}–${a.max_interval} s` : nothing}
                  ${a.type ? html`<span class="muted small"> ${a.type}</span>` : nothing}
                  ${a.record ? html`<span class="muted small">${show(a.record)}</span>` : nothing}
                </td>
              </tr>`
            )}
          </table>`
        : nothing}
      ${fields.length
        ? html`<table class="kv">
            ${fields.map(([k, v]) => html`<tr><th>${k}</th><td>${show(v)}</td></tr>`)}
          </table>`
        : nothing}
      ${d.datapoints?.length
        ? html`<table class="kv attrs">
            ${d.datapoints.map(
              (p) => html`<tr>
                <th>
                  ${p.names?.length
                    ? p.names.map(
                        (n) => html`<div>${n.name}${n.endpoint ? html`<span class="muted small"> ep ${n.endpoint}</span>` : nothing}</div>`
                      )
                    : html`<span class="muted">unnamed</span>`}
                  <div class="muted small">dp ${p.dp}</div>
                </th>
                <td>
                  ${p.names?.some((n) => "value" in n)
                    ? html`<b>${p.names.map((n) => ("value" in n ? show(n.value) + (n.unit ? ` ${n.unit}` : "") : "")).filter(Boolean).join(", ")}</b>
                        <span class="muted"> (raw ${show(p.raw)})</span>`
                    : html`<b>${show(p.raw)}</b>`}
                  <span class="muted small"> ${p.type}</span>
                </td>
              </tr>`
            )}
          </table>`
        : nothing}
      ${d.definition ? html`<div class="muted small">Definitions from ${d.definition}</div>` : nothing}
      ${attrs.some((a) => a.scale_assumed)
        ? html`<div class="muted small">~ The device's multiplier/divisor isn't known yet, so 1 was assumed.</div>`
        : nothing}
      ${d.unparsed_hex ? html`<div class="muted small">Not decoded: <span class="mono">${d.unparsed_hex}</span></div>` : nothing}
      ${d.issues?.length
        ? html`<ul class="issues">
            ${d.issues.map((i) => html`<li>${i}</li>`)}
          </ul>`
        : nothing}
    `;
  }

  _renderDevice(r) {
    const ieee = r.direction === "out" ? r.dst_ieee : r.src_ieee;
    const d = ieee && this._devices[ieee];
    if (!d || d.role === "Coordinator") return nothing;
    const rows = [
      ["Name", d.name + (d.area ? ` (${d.area})` : "")],
      ["Model", [d.manufacturer, d.model].filter(Boolean).join(" · ")],
      ["Type", [d.role, d.power].filter(Boolean).join(", ")],
      ["Quirk", d.quirk || "none"],
    ].filter(([, v]) => v);
    return html`
      <div class="section-label">Device</div>
      <table class="kv">
        ${rows.map(([k, v]) => html`<tr><th>${k}</th><td>${v}</td></tr>`)}
      </table>
    `;
  }

  _renderDetails(r) {
    const fields = [
      ["Time", fmtDate(r.ts) + " · " + fmtTime(r.ts)],
      ["Type", KIND_LABEL[r.kind] || r.kind],
      ["From", `${this._deviceName(r.src_ieee, r.src_nwk)}  ${r.src_ieee || ""} ${hex4(r.src_nwk)}`],
      ["To", `${this._target(r)}  ${r.dst_ieee || ""} ${hex4(r.dst_nwk)}`],
      ["Delivery", r.dst_mode],
      ["Profile / cluster", r.profile != null ? `${hex4(r.profile)} / ${hex4(r.cluster)} ${r.cluster_name || ""}` : null],
      ["Endpoints", r.src_ep != null ? `${r.src_ep} → ${r.dst_ep}` : null],
      ["Frame", [r.frame_kind, r.zcl_direction?.replace("_", " ")].filter(Boolean).join(", ")],
      ["Command", r.command_id != null ? `0x${r.command_id.toString(16).padStart(2, "0")} ${r.command_name || ""}` : null],
      ["Manufacturer", r.manufacturer != null ? hex4(r.manufacturer) : null],
      ["TSN / APS seq", [r.tsn, r.aps_seq].map((v) => v ?? "–").join(" / ")],
      ["LQI / RSSI", r.lqi != null ? `${r.lqi} / ${r.rssi} dBm` : null],
      ["Status", r.status ? `${r.status} ${r.status_name || ""} ${r.status_code != null ? `(0x${r.status_code.toString(16)})` : ""}` : null],
      ["Relays", r.relays ? r.relays.map((n) => this._nameForNwk(n)).join(" → ") || "direct" : null],
      ["EZSP type", r.ezsp_type],
      ["Detail", r.detail ? JSON.stringify(r.detail) : null],
    ].filter(([, v]) => v != null && v !== "");
    const payload = r.payload_hex ? r.payload_hex.match(/.{1,2}/g).join(" ") : null;
    return html`
      <div class="card details">
        <div class="details-head">
          <b>Message #${r.id}</b>
          <button @click=${() => (this._selected = null)}>Close</button>
        </div>
        ${this._renderLinks(r)} ${this._renderDecoded(r)} ${this._renderDevice(r)}
        <div class="section-label">Message</div>
        <table class="kv">
          ${fields.map(([k, v]) => html`<tr><th>${k}</th><td>${v}</td></tr>`)}
        </table>
        ${payload
          ? html`<div class="payload-label">Payload (${r.payload_len} bytes)</div>
              <pre class="payload">${payload}</pre>`
          : r.kind === "tx"
            ? html`<div class="muted small">
                Contents of sent messages are not recorded. You can turn on "Record outgoing message contents" in the
                integration options (read the caution there first).
              </div>`
            : nothing}
      </div>
    `;
  }

  static styles = css`
    :host {
      display: block;
      /* The panel's container in Home Assistant has no set height, so take the screen's:
         then the log scrolls inside its own box and the page itself never scrolls. */
      height: 100vh;
      height: 100dvh;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
      font-size: 14px;
    }
    .toolbar {
      display: flex;
      align-items: center;
      height: var(--header-height, 56px);
      padding: 0 12px;
      background: var(--app-header-background-color, var(--primary-color));
      color: var(--app-header-text-color, #fff);
      border-bottom: var(--app-header-border-bottom, none);
      box-sizing: border-box;
    }
    .title {
      font-size: 20px;
      margin-left: 8px;
    }
    .content {
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      height: calc(100% - var(--header-height, 56px));
      box-sizing: border-box;
    }
    .card {
      background: var(--card-background-color);
      border-radius: var(--ha-card-border-radius, 12px);
      border: 1px solid var(--divider-color);
      padding: 8px 12px;
    }
    .status,
    .filters {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 16px;
    }
    .spacer {
      flex: 1;
    }
    .chip {
      padding: 2px 10px;
      border-radius: 12px;
      background: var(--disabled-color, #999);
      color: #fff;
      font-size: 12px;
      text-transform: capitalize;
    }
    .chip.ok {
      background: var(--success-color, #43a047);
    }
    .chip.warn {
      background: var(--warning-color, #ffa600);
    }
    .bad {
      color: var(--error-color, #db4437);
    }
    .muted {
      color: var(--secondary-text-color);
    }
    .small {
      font-size: 12px;
    }
    button {
      background: transparent;
      color: var(--primary-color);
      border: 1px solid var(--primary-color);
      border-radius: 6px;
      padding: 4px 12px;
      cursor: pointer;
      font: inherit;
    }
    button.danger {
      color: var(--error-color, #db4437);
      border-color: var(--error-color, #db4437);
    }
    select,
    input.search {
      background: var(--card-background-color);
      color: var(--primary-text-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
      padding: 4px 8px;
      font: inherit;
    }
    input.search {
      flex: 1;
      min-width: 200px;
    }
    .main {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: 1fr;
      /* One row that may shrink below its content, so the table scrolls inside it. */
      grid-template-rows: minmax(0, 1fr);
      gap: 12px;
    }
    .main.with-details {
      grid-template-columns: minmax(0, 1fr) 380px;
    }
    .table-wrap {
      overflow: auto;
      padding: 0;
    }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    thead th {
      position: sticky;
      top: 0;
      background: var(--card-background-color);
      text-align: left;
      font-weight: 500;
      color: var(--secondary-text-color);
      border-bottom: 1px solid var(--divider-color);
      padding: 6px 8px;
      white-space: nowrap;
    }
    tbody td {
      padding: 4px 8px;
      border-bottom: 1px solid var(--divider-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 260px;
    }
    tbody tr {
      cursor: pointer;
    }
    tbody tr:hover {
      background: var(--secondary-background-color);
    }
    tbody tr.selected {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15);
    }
    tbody tr.failed td {
      color: var(--error-color, #db4437);
    }
    tbody tr.kind-join td,
    tbody tr.kind-route_error td {
      font-style: italic;
    }
    .mono,
    .payload {
      font-family: var(--code-font-family, ui-monospace, monospace);
    }
    .num {
      text-align: right;
    }
    .dir {
      text-align: center;
      font-weight: bold;
    }
    .empty {
      padding: 24px;
      text-align: center;
      color: var(--secondary-text-color);
    }
    .older {
      margin: 8px auto;
      display: block;
    }
    .details {
      overflow: auto;
      overscroll-behavior: contain;
      /* Never taller than the list beside it. Sticky in case the page scrolls after all. */
      position: sticky;
      top: 0;
      align-self: start;
      max-height: 100%;
      box-sizing: border-box;
    }
    .section-label {
      margin: 12px 0 4px;
      color: var(--secondary-text-color);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .details-head + .section-label {
      margin-top: 0;
    }
    .small-chip {
      font-size: 11px;
      padding: 0 8px;
      text-transform: none;
    }
    td.data {
      max-width: 360px;
    }
    .mark {
      display: inline-block;
      width: 16px;
      height: 16px;
      line-height: 16px;
      margin-right: 6px;
      border-radius: 50%;
      background: var(--warning-color, #ffa600);
      color: #fff;
      font-size: 11px;
      font-weight: bold;
      text-align: center;
    }
    .issues {
      margin: 6px 0 0;
      padding-left: 18px;
      color: var(--warning-color, #ffa600);
    }
    .tabs {
      display: flex;
      gap: 4px;
      margin-bottom: -4px;
    }
    .tab {
      border: none;
      border-bottom: 2px solid transparent;
      border-radius: 0;
      color: var(--secondary-text-color);
      padding: 6px 14px;
    }
    .tab.active {
      color: var(--primary-color);
      border-bottom-color: var(--primary-color);
    }
    .count {
      background: var(--warning-color, #ffa600);
      color: #fff;
      border-radius: 10px;
      padding: 0 6px;
      font-size: 11px;
    }
    .badge {
      display: inline-block;
      padding: 0 6px;
      border-radius: 8px;
      font-size: 11px;
      color: #fff;
      background: var(--secondary-text-color);
      font-style: normal;
    }
    .badge.issue-ack_lost,
    .badge.issue-ack_lost_likely {
      background: var(--warning-color, #ffa600);
    }
    .badge.issue-delivery_failed,
    .badge.issue-no_reply,
    .badge.issue-burst {
      background: var(--error-color, #db4437);
    }
    .badge.issue-retry,
    .badge.issue-duplicate {
      background: var(--info-color, #039be5);
    }
    .problems-intro {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 18px;
      align-items: center;
    }
    .problems-intro .muted {
      flex-basis: 100%;
    }
    .problems {
      flex: 1;
      min-height: 0;
    }
    .problems tbody tr.has-problems td:first-child {
      font-weight: 500;
    }
    .problems-list {
      margin: 0 0 8px;
      padding-left: 0;
      list-style: none;
    }
    .problems-list li {
      margin-bottom: 4px;
    }
    .links {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 4px;
    }
    .links a {
      color: var(--primary-color);
      cursor: pointer;
      text-decoration: underline;
    }
    .clickable {
      cursor: pointer;
      text-decoration: underline dotted;
    }
    .details-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .kv th {
      text-align: left;
      font-weight: 500;
      color: var(--secondary-text-color);
      padding: 2px 8px 2px 0;
      vertical-align: top;
      white-space: nowrap;
    }
    .kv td {
      padding: 2px 0;
      word-break: break-all;
    }
    .payload-label {
      margin-top: 12px;
      color: var(--secondary-text-color);
    }
    .payload {
      white-space: pre-wrap;
      word-break: break-all;
      background: var(--secondary-background-color);
      padding: 8px;
      border-radius: 6px;
      margin: 4px 0 0;
    }
    .error {
      background: var(--error-color, #db4437);
      color: #fff;
      padding: 8px 12px;
      border-radius: 8px;
    }
    .capture {
      font-weight: 500;
    }
    .content {
      overflow-y: auto;
    }
    /* The log: only the table and the details scroll, each inside its own card. */
    .content.fixed {
      overflow: visible;
    }
    .content.fixed .table-wrap {
      overscroll-behavior: contain;
    }
    .page {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .tiles {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px;
    }
    .tile-value {
      font-size: 24px;
      font-weight: 500;
    }
    .chart-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 12px;
      margin-bottom: 8px;
    }
    .small-btn {
      padding: 1px 8px;
      font-size: 12px;
    }
    .legend {
      display: flex;
      gap: 14px;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .swatch {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 2px;
      margin-right: 5px;
      vertical-align: -1px;
    }
    .dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-right: 5px;
    }
    .chart {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 6px;
      height: 220px;
    }
    .y-axis {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: flex-end;
      padding-bottom: 30px;
      font-size: 11px;
      color: var(--secondary-text-color);
      line-height: 1;
      margin-top: -5px;
    }
    .plot {
      position: relative;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .grid {
      position: absolute;
      inset: 0 0 30px 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      pointer-events: none;
    }
    .grid i {
      border-top: 1px solid var(--divider-color);
    }
    .cols {
      flex: 1;
      display: flex;
      gap: 2px;
      min-height: 0;
      position: relative;
    }
    .col {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      border-radius: 4px 4px 0 0;
    }
    .col.hover {
      background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06);
    }
    .stack {
      flex: 1;
      display: flex;
      flex-direction: column-reverse;
      gap: 2px;
      min-height: 0;
    }
    .seg {
      flex: none;
      min-height: 1px;
    }
    .seg.end {
      border-radius: 4px 4px 0 0;
    }
    .fail-row {
      height: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-top: 1px solid var(--secondary-text-color);
    }
    .fail-row .dot {
      margin: 0;
    }
    .x-axis {
      display: flex;
      gap: 2px;
      height: 16px;
      font-size: 11px;
      color: var(--secondary-text-color);
    }
    .x-axis span {
      flex: 1;
      min-width: 0;
      white-space: nowrap;
      overflow: visible;
    }
    .tooltip {
      position: absolute;
      top: 4px;
      transform: translateX(10px);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
      padding: 6px 10px;
      font-size: 12px;
      pointer-events: none;
      white-space: nowrap;
      z-index: 2;
    }
    .tooltip[data-side="left"] {
      transform: translateX(calc(-100% - 10px));
    }
    .tooltip div {
      margin-top: 2px;
    }
    .types {
      width: auto;
    }
    .types td {
      padding-right: 24px;
      word-break: normal;
    }
    th.sortable {
      cursor: pointer;
      user-select: none;
      white-space: nowrap;
    }
    th.sortable:hover {
      color: var(--primary-text-color);
    }
    th .arrow {
      display: inline-block;
      width: 1em;
      font-size: 10px;
      text-align: center;
    }
    th.sorted {
      color: var(--primary-color);
    }
    .stats-table td:last-child {
      max-width: 420px;
    }
    .health-summary {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 18px;
      align-items: center;
    }
    .health-summary .muted {
      flex-basis: 100%;
    }
    .chip.bad-chip,
    .chip.state.silent,
    .count.bad-count {
      background: var(--error-color, #db4437);
    }
    .chip.state.ok {
      background: var(--success-color, #43a047);
    }
    .chip.state.not_heard {
      background: var(--warning-color, #ffa600);
    }
    .health-table tr.state-silent td:first-child {
      font-weight: 500;
      color: var(--error-color, #db4437);
    }
    .counters label {
      margin-left: auto;
    }
    .counter-table {
      width: auto;
    }
    .counter-table td {
      padding-left: 24px;
      word-break: normal;
    }
    .counter-table thead th {
      position: static;
    }
    @media (max-width: 900px) {
      .main.with-details {
        grid-template-columns: 1fr;
      }
      /* Narrow screens: the details float over the bottom of the list. */
      .details {
        position: fixed;
        left: 8px;
        right: 8px;
        bottom: 8px;
        max-height: 60vh;
        z-index: 5;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
      }
    }
  `;
}

customElements.define("zha-viewer-panel", ZhaViewerPanel);
