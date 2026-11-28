"""SQLite storage for the three challenges."""

import sqlite3
import time
from collections.abc import Iterator
from contextlib import contextmanager

from app.config import settings

CUP_ML = {"espresso": 40, "cup": 200, "mug": 350}
MAX_PENDING = 300
WALL_LIMIT = 30

SCHEMA = """
CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    challenge TEXT NOT NULL,
    text TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at INTEGER NOT NULL,
    reactions INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS cups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ml INTEGER NOT NULL,
    created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS paused (challenge TEXT PRIMARY KEY);
"""


@contextmanager
def connect() -> Iterator[sqlite3.Connection]:
    settings.db_path.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(settings.db_path, timeout=10)
    db.row_factory = sqlite3.Row
    try:
        db.executescript(SCHEMA)
        with db:  # commits on success
            yield db
    finally:
        db.close()


def now_ms() -> int:
    return int(time.time() * 1000)


def is_paused(challenge: str) -> bool:
    with connect() as db:
        return db.execute("SELECT 1 FROM paused WHERE challenge = ?", (challenge,)).fetchone() is not None


def set_paused(challenge: str, paused: bool) -> None:
    with connect() as db:
        if paused:
            db.execute("INSERT OR IGNORE INTO paused (challenge) VALUES (?)", (challenge,))
        else:
            db.execute("DELETE FROM paused WHERE challenge = ?", (challenge,))


def add_entry(challenge: str, text: str) -> int | None:
    """Store a submission for review. Returns None if the review queue is full."""
    with connect() as db:
        pending = db.execute("SELECT COUNT(*) FROM entries WHERE status = 'pending'").fetchone()[0]
        if pending >= MAX_PENDING:
            return None
        cursor = db.execute(
            "INSERT INTO entries (challenge, text, created_at) VALUES (?, ?, ?)",
            (challenge, text, now_ms()),
        )
        return cursor.lastrowid


def react(entry_id: int) -> bool:
    with connect() as db:
        cursor = db.execute(
            "UPDATE entries SET reactions = reactions + 1 WHERE id = ? AND status = 'approved'",
            (entry_id,),
        )
        return cursor.rowcount == 1


def add_cup(size: str) -> None:
    with connect() as db:
        db.execute("INSERT INTO cups (ml, created_at) VALUES (?, ?)", (CUP_ML[size], now_ms()))


def approve(entry_id: int, text: str) -> bool:
    with connect() as db:
        cursor = db.execute(
            "UPDATE entries SET status = 'approved', text = ? WHERE id = ?", (text, entry_id)
        )
        return cursor.rowcount == 1


def delete(entry_id: int) -> bool:
    with connect() as db:
        return db.execute("DELETE FROM entries WHERE id = ?", (entry_id,)).rowcount == 1


def all_entries() -> list[dict]:
    with connect() as db:
        rows = db.execute("SELECT * FROM entries ORDER BY id DESC LIMIT 500").fetchall()
        return [dict(row) for row in rows]


def public_state() -> dict:
    """Everything the public pages may show. Pending submissions are never included."""
    with connect() as db:
        paused = {row[0] for row in db.execute("SELECT challenge FROM paused")}

        def entry_board(challenge: str) -> dict:
            count = db.execute(
                "SELECT COUNT(*) FROM entries WHERE challenge = ? AND status = 'approved'",
                (challenge,),
            ).fetchone()[0]
            rows = db.execute(
                "SELECT * FROM entries WHERE challenge = ? AND status = 'approved' "
                "ORDER BY id DESC LIMIT ?",
                (challenge, WALL_LIMIT),
            ).fetchall()
            return {
                "paused": challenge in paused,
                "count": count,
                "entries": [dict(row) for row in rows],
            }

        cups, ml = db.execute("SELECT COUNT(*), COALESCE(SUM(ml), 0) FROM cups").fetchone()
        return {
            "meme": entry_board("meme"),
            "compliments": entry_board("compliments"),
            "coffee": {"paused": "coffee" in paused, "cups": cups, "ml": ml},
        }
