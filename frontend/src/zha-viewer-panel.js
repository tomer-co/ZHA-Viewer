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
      await Promise.all([this._loadDevices(), this._loadStatus()]);
      await this._reload();
      this._unsub = await this.hass.connection.subscribeMessage((ev) => this._onRows(ev.rows, ev.updates), {
        type: "zha_viewer/subscribe",
      });
      this._timer = setInterval(() => {
        this._loadStatus();
        if (this._tab === "problems") this._loadProblems();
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
      this._problems = await this.hass.callWS({
        type: "zha_viewer/problems",
        filters: { hide_loopback: this._filters.hide_loopback },
      });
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
      <div class="content">
        ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
        ${this._renderStatus(s)} ${this._renderTabs(s)}
        ${this._tab === "problems"
          ? this._renderProblems()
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

  _renderTabs(s) {
    const problems = s?.issues ? Object.values(s.issues).reduce((a, b) => a + b, 0) : 0;
    return html`
      <div class="tabs">
        <button class="tab ${this._tab === "messages" ? "active" : ""}" @click=${() => this._setTab("messages")}>
          Messages
        </button>
        <button class="tab ${this._tab === "problems" ? "active" : ""}" @click=${() => this._setTab("problems")}>
          Problems${problems ? html` <span class="count">${problems}</span>` : nothing}
        </button>
      </div>
    `;
  }

  _renderProblems() {
    const list = this._problems;
    if (!list) return html`<div class="card">Loading…</div>`;
    const totals = this._status?.issues || {};
    const rows = list
      .filter((p) => this._devices[p.ieee]?.role !== "Coordinator")
      .map((p) => ({
        ...p,
        problems: Object.keys(ISSUES).reduce((a, k) => a + (p[k] || 0), 0),
        rate: p.sent ? p.failed / p.sent : 0,
      }))
      .sort((a, b) => b.problems - a.problems || b.rate - a.rate || b.sent + b.received - (a.sent + a.received));
    const pct = (v) => (v ? `${Math.round(v * 100)}%` : "");
    const ago = (ts) => {
      if (!ts) return "—";
      const sec = Date.now() / 1000 - ts;
      if (sec < 90) return `${Math.round(sec)} s ago`;
      if (sec < 5400) return `${Math.round(sec / 60)} min ago`;
      return `${(sec / 3600).toFixed(1)} h ago`;
    };
    return html`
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
              <th>Device</th>
              <th class="num">Sent</th>
              <th class="num">Received</th>
              <th class="num">Failed</th>
              <th class="num">Fail rate</th>
              ${Object.entries(ISSUES)
                .filter(([k]) => k !== "delivery_failed")
                .map(([k, v]) => html`<th class="num" title=${v.text}>${v.label}</th>`)}
              <th class="num" title="Average time from send confirmation to reply">Reply</th>
              <th>Last heard</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(
              (p) => html`<tr class=${p.problems ? "has-problems" : ""} @click=${() => this._showDeviceProblems(p.ieee)}>
                <td>${this._deviceName(p.ieee)}</td>
                <td class="num">${p.sent || ""}</td>
                <td class="num">${p.received || ""}</td>
                <td class="num ${p.failed ? "bad" : ""}">${p.failed || ""}</td>
                <td class="num ${p.rate >= 0.1 ? "bad" : ""}">${pct(p.rate)}</td>
                ${Object.keys(ISSUES)
                  .filter((k) => k !== "delivery_failed")
                  .map((k) => html`<td class="num">${p[k] || ""}</td>`)}
                <td class="num">${p.avg_latency_ms != null ? `${p.avg_latency_ms} ms` : ""}</td>
                <td>${ago(p.last_heard)}</td>
              </tr>`
            )}
          </tbody>
        </table>
        ${!rows.length ? html`<div class="empty">No messages yet.</div>` : nothing}
      </div>
    `;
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
      height: 100%;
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
      /* Stays in view even if the page itself scrolls. */
      position: sticky;
      top: 0;
      align-self: start;
      max-height: calc(100vh - var(--header-height, 56px) - 24px);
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
