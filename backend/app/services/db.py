"""SQLite storage. One file, no server: enough for the hackathon, easy to move to Postgres later."""

import sqlite3
import time
from collections.abc import Iterator
from contextlib import contextmanager

from app.config import settings

SCHEMA = """
CREATE TABLE IF NOT EXISTS tags (
    id TEXT PRIMARY KEY,               -- the short code inside the QR code, e.g. K7Q2M
    quest TEXT NOT NULL,               -- the quest the sticker opens (quests still live in the frontend mock)
    label TEXT NOT NULL DEFAULT '',    -- where the sticker hangs, e.g. "Coffee machine, Magistrale"
    active INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS scans (
    tag_id TEXT NOT NULL REFERENCES tags(id),
    created_at INTEGER NOT NULL        -- nothing about the person: no IP, no device, no location
);
CREATE INDEX IF NOT EXISTS scans_by_tag ON scans (tag_id);
"""

# Stickers that exist from the start: the three hackaTUM challenges (already printed on the
# posters in design/hackatum: <host>/meme, /coffee, /compliment) and the demo stickers of the city mockup.
SEED_TAGS = [
    ("MEME", "hack-memes", "hackaTUM · meme battle"),
    ("COFFEE", "hack-coffee", "hackaTUM · coffee machine"),
    ("COMPLIMENT", "hack-kind", "hackaTUM · compliment board"),
    ("RATHAUS", "meme-week", "Marienplatz · city hall screen"),
    ("A12", "stairway", "U Sendlinger Tor · stairs"),
    ("B07", "eisbach", "Eisbachwelle"),
    ("C33", "servus-bench", "Ratschbankerl, Gärtnerplatz"),
    ("K09", "eisbach", "Eisbach bridge"),
    ("7F3", "valentin", "Karl-Valentin-Brunnen"),
    ("G40", "bus-driver", "Münchner Freiheit · bus stop"),
]


def now_ms() -> int:
    return int(time.time() * 1000)


@contextmanager
def connect() -> Iterator[sqlite3.Connection]:
    settings.db_path.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(settings.db_path, timeout=10)
    db.row_factory = sqlite3.Row
    try:
        db.executescript(SCHEMA)
        with db:  # commits on success
            db.executemany(
                "INSERT OR IGNORE INTO tags (id, quest, label, created_at) VALUES (?, ?, ?, ?)",
                [(*tag, 0) for tag in SEED_TAGS],
            )
            yield db
    finally:
        db.close()
