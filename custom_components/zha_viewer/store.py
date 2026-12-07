"""Message storage: SQLite, in memory by default, capped by size.

Every method is blocking and must be called from the single database worker thread.
A file path instead of ":memory:" is enough to move storage to disk later.
"""

from __future__ import annotations

from collections.abc import Iterable
import json
from pathlib import Path
import sqlite3
from typing import Any

from .records import COLUMNS

MEMORY = ":memory:"

_COLUMN_TYPES = {
    "ts": "REAL NOT NULL",
    "kind": "TEXT NOT NULL",
    "src_ieee": "TEXT",
    "dst_ieee": "TEXT",
    "dst_mode": "TEXT",
    "frame_kind": "TEXT",
    "zcl_direction": "TEXT",
    "payload_hex": "TEXT",
    "status": "TEXT",
    "status_name": "TEXT",
    "cluster_name": "TEXT",
    "command_name": "TEXT",
    "relays": "TEXT",
    "ezsp_type": "TEXT",
    "detail": "TEXT",
    "direction": "TEXT",
    "summary": "TEXT",
    "decode_status": "TEXT",
    "decoded": "TEXT",
}

_SCHEMA = (
    "CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, "
    + ", ".join(f"{col} {_COLUMN_TYPES.get(col, 'INTEGER')}" for col in COLUMNS)
    + ")"
)
_INDEXES = (
    "CREATE INDEX IF NOT EXISTS ix_ts ON messages(ts)",
    "CREATE INDEX IF NOT EXISTS ix_src ON messages(src_ieee)",
    "CREATE INDEX IF NOT EXISTS ix_dst ON messages(dst_ieee)",
    "CREATE INDEX IF NOT EXISTS ix_status ON messages(status)",
    "CREATE INDEX IF NOT EXISTS ix_kind ON messages(kind)",
)
_INSERT = (
    f"INSERT INTO messages ({', '.join(COLUMNS)}) "
    f"VALUES ({', '.join('?' for _ in COLUMNS)})"
)


class MessageStore:
    """Size-capped message table."""

    def __init__(self, max_bytes: int, path: str = MEMORY) -> None:
        self.max_bytes = max_bytes
        self.path = path
        self.evicted = 0
        self._conn: sqlite3.Connection | None = None

    # -- lifecycle ---------------------------------------------------------
    def open(self) -> None:
        conn = sqlite3.connect(self.path, check_same_thread=False)
        conn.row_factory = sqlite3.Row
        if self.path != MEMORY:
            conn.execute("PRAGMA journal_mode=WAL")
            conn.execute("PRAGMA synchronous=NORMAL")
        conn.execute(_SCHEMA)
        for stmt in _INDEXES:
            conn.execute(stmt)
        conn.commit()
        self._conn = conn

    def close(self) -> None:
        if self._conn is not None:
            self._conn.close()
            self._conn = None

    @property
    def conn(self) -> sqlite3.Connection:
        if self._conn is None:
            raise RuntimeError("store is not open")
        return self._conn

    # -- writing -----------------------------------------------------------
    def insert_many(self, rows: Iterable[dict[str, Any]]) -> int:
        values = [tuple(row.get(col) for col in COLUMNS) for row in rows]
        if not values:
            return 0
        with self.conn:
            self.conn.executemany(_INSERT, values)
        self._enforce_limit()
        return len(values)

    def clear(self) -> None:
        with self.conn:
            self.conn.execute("DELETE FROM messages")

    def used_bytes(self) -> int:
        cur = self.conn
        page_size = cur.execute("PRAGMA page_size").fetchone()[0]
        pages = cur.execute("PRAGMA page_count").fetchone()[0]
        free = cur.execute("PRAGMA freelist_count").fetchone()[0]
        return (pages - free) * page_size

    def _enforce_limit(self) -> None:
        # Deleted pages go to SQLite's freelist and are reused, so "used" pages
        # stay under the cap even though the file/memory never shrinks.
        while self.used_bytes() > self.max_bytes:
            count = self.count()
            if count == 0:
                return
            batch = max(100, count // 10)
            with self.conn:
                self.conn.execute(
                    "DELETE FROM messages WHERE id IN "
                    "(SELECT id FROM messages ORDER BY id LIMIT ?)",
                    (batch,),
                )
            self.evicted += min(batch, count)

    # -- reading -----------------------------------------------------------
    def count(self) -> int:
        return self.conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0]

    def recent(self, limit: int = 100) -> list[dict[str, Any]]:
        rows = self.conn.execute(
            "SELECT * FROM messages ORDER BY id DESC LIMIT ?", (limit,)
        ).fetchall()
        return [_decode(dict(r)) for r in rows]

    def summary(self) -> dict[str, Any]:
        conn = self.conn
        by_kind = dict(
            conn.execute("SELECT kind, COUNT(*) FROM messages GROUP BY kind").fetchall()
        )
        failed = conn.execute(
            "SELECT COUNT(*) FROM messages WHERE status = 'failed'"
        ).fetchone()[0]
        undecoded = conn.execute(
            "SELECT COUNT(*) FROM messages WHERE decode_status IN ('partial', 'raw')"
        ).fetchone()[0]
        first, last = conn.execute("SELECT MIN(ts), MAX(ts) FROM messages").fetchone()
        return {
            "messages": sum(by_kind.values()),
            "by_kind": by_kind,
            "failed": failed,
            "undecoded": undecoded,
            "first_ts": first,
            "last_ts": last,
            "used_bytes": self.used_bytes(),
            "max_bytes": self.max_bytes,
            "evicted": self.evicted,
            "storage": "memory" if self.path == MEMORY else self.path,
        }

    def query(
        self,
        filters: dict[str, Any] | None = None,
        before_id: int | None = None,
        limit: int = 200,
    ) -> list[dict[str, Any]]:
        """Newest-first page of messages matching the filters."""
        where, params = build_where(filters or {})
        if before_id is not None:
            where.append("id < ?")
            params.append(before_id)
        sql = "SELECT * FROM messages"
        if where:
            sql += " WHERE " + " AND ".join(where)
        sql += " ORDER BY id DESC LIMIT ?"
        params.append(max(1, min(limit, 2000)))
        return [_decode(dict(r)) for r in self.conn.execute(sql, params)]

    def rows_after(self, after_id: int, limit: int = 2000) -> list[dict[str, Any]]:
        """Oldest-first messages with id > after_id (used for the live feed)."""
        rows = self.conn.execute(
            "SELECT * FROM messages WHERE id > ? ORDER BY id LIMIT ?", (after_id, limit)
        )
        return [_decode(dict(r)) for r in rows]

    def max_id(self) -> int:
        return self.conn.execute("SELECT COALESCE(MAX(id), 0) FROM messages").fetchone()[0]

    def _iter_export(self, filters: dict[str, Any] | None) -> Iterable[str]:
        where, params = build_where(filters or {})
        sql = "SELECT * FROM messages"
        if where:
            sql += " WHERE " + " AND ".join(where)
        sql += " ORDER BY id"
        for row in self.conn.execute(sql, params):
            yield json.dumps(_decode(dict(row)), separators=(",", ":")) + "\n"

    def export_jsonl(self, path: Path, filters: dict[str, Any] | None = None) -> int:
        """Write matching messages, oldest first, as JSON Lines to a file."""
        path.parent.mkdir(parents=True, exist_ok=True)
        written = 0
        with path.open("w", encoding="utf-8") as fh:
            for line in self._iter_export(filters):
                fh.write(line)
                written += 1
        return written

    def export_jsonl_bytes(self, filters: dict[str, Any] | None = None) -> bytes:
        """Matching messages as JSON Lines, for a browser download."""
        return "".join(self._iter_export(filters)).encode("utf-8")


def _decode(record: dict[str, Any]) -> dict[str, Any]:
    for key in ("relays", "detail", "decoded"):
        if record.get(key):
            record[key] = json.loads(record[key])
    return record


def build_where(filters: dict[str, Any]) -> tuple[list[str], list[Any]]:
    """Translate panel filters into a parameterised WHERE clause."""
    where: list[str] = []
    params: list[Any] = []
    if ieee := filters.get("ieee"):
        where.append("(src_ieee = ? OR dst_ieee = ?)")
        params += [ieee, ieee]
    if direction := filters.get("direction"):
        where.append("direction = ?")
        params.append(direction)
    if kinds := filters.get("kinds"):
        where.append(f"kind IN ({', '.join('?' for _ in kinds)})")
        params += list(kinds)
    if filters.get("failed_only"):
        where.append("status = 'failed'")
    if filters.get("undecoded"):
        where.append("decode_status IN ('partial', 'raw')")
    if (cluster := filters.get("cluster")) is not None:
        where.append("cluster = ?")
        params.append(int(cluster))
    if filters.get("hide_loopback", True):
        where.append("(ezsp_type IS NULL OR ezsp_type NOT LIKE '%LOOPBACK%')")
    if (since := filters.get("since")) is not None:
        where.append("ts >= ?")
        params.append(float(since))
    if text := (filters.get("text") or "").strip():
        like = f"%{text}%"
        where.append(
            "(cluster_name LIKE ? OR command_name LIKE ? OR payload_hex LIKE ? "
            "OR src_ieee LIKE ? OR dst_ieee LIKE ? OR status_name LIKE ? OR summary LIKE ?)"
        )
        params += [like] * 7
    return where, params
