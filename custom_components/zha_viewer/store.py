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
    "relays": "TEXT",
    "ezsp_type": "TEXT",
    "detail": "TEXT",
    "direction": "TEXT",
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
        return [dict(r) for r in rows]

    def summary(self) -> dict[str, Any]:
        conn = self.conn
        by_kind = dict(
            conn.execute("SELECT kind, COUNT(*) FROM messages GROUP BY kind").fetchall()
        )
        failed = conn.execute(
            "SELECT COUNT(*) FROM messages WHERE status = 'failed'"
        ).fetchone()[0]
        first, last = conn.execute("SELECT MIN(ts), MAX(ts) FROM messages").fetchone()
        return {
            "messages": sum(by_kind.values()),
            "by_kind": by_kind,
            "failed": failed,
            "first_ts": first,
            "last_ts": last,
            "used_bytes": self.used_bytes(),
            "max_bytes": self.max_bytes,
            "evicted": self.evicted,
            "storage": "memory" if self.path == MEMORY else self.path,
        }

    def export_jsonl(self, path: Path) -> int:
        """Write every stored message, oldest first, as JSON Lines."""
        path.parent.mkdir(parents=True, exist_ok=True)
        written = 0
        with path.open("w", encoding="utf-8") as fh:
            for row in self.conn.execute("SELECT * FROM messages ORDER BY id"):
                record = dict(row)
                for key in ("relays", "detail"):
                    if record.get(key):
                        record[key] = json.loads(record[key])
                fh.write(json.dumps(record, separators=(",", ":")) + "\n")
                written += 1
        return written
