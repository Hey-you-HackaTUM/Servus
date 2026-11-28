"""QR tags: a sticker carries a short code, the code points to a quest.

The code never changes once printed. What it opens (the quest) and where it hangs (the label)
can change at any time, so a sticker never has to be reprinted.
"""

import secrets
import sqlite3

from app.services.db import connect, now_ms

# No 0/O and 1/I, so a code can be read off a sticker and typed in by hand.
ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
CODE_LENGTH = 5

# A sticker opens <host>/<code>, so a code must not clash with a page or folder of the app.
RESERVED = {"API", "ASSETS", "DATA", "MEMES", "SCREEN", "WALL", "S", "PREVIEW", "ADMIN", "DOCS", "OPENAPI.JSON"}

_SELECT = """
SELECT t.id, t.quest, t.label, t.active, t.created_at,
       COUNT(s.tag_id) AS scans, MAX(s.created_at) AS last_scan
FROM tags t LEFT JOIN scans s ON s.tag_id = t.id
"""


def _row(row: sqlite3.Row) -> dict:
    return {**dict(row), "active": bool(row["active"])}


def _new_code(db: sqlite3.Connection) -> str:
    while True:
        code = "".join(secrets.choice(ALPHABET) for _ in range(CODE_LENGTH))
        if code not in RESERVED and db.execute("SELECT 1 FROM tags WHERE id = ?", (code,)).fetchone() is None:
            return code


def list_tags(quest: str | None = None) -> list[dict]:
    where, args = ("WHERE t.quest = ?", (quest,)) if quest else ("", ())
    with connect() as db:
        rows = db.execute(f"{_SELECT} {where} GROUP BY t.id ORDER BY t.created_at DESC, t.id", args).fetchall()
    return [_row(r) for r in rows]


def get_tag(tag_id: str) -> dict | None:
    with connect() as db:
        row = db.execute(f"{_SELECT} WHERE t.id = ? GROUP BY t.id", (tag_id.upper(),)).fetchone()
    return _row(row) if row else None


def create_tag(quest: str, label: str, tag_id: str | None = None) -> dict | None:
    """Returns None if the wished-for code is taken or reserved."""
    if tag_id and tag_id.upper() in RESERVED:
        return None
    with connect() as db:
        code = tag_id.upper() if tag_id else _new_code(db)
        try:
            db.execute(
                "INSERT INTO tags (id, quest, label, created_at) VALUES (?, ?, ?, ?)",
                (code, quest, label, now_ms()),
            )
        except sqlite3.IntegrityError:
            return None
    return get_tag(code)


def update_tag(tag_id: str, changes: dict) -> dict | None:
    fields = {k: v for k, v in changes.items() if k in ("quest", "label", "active") and v is not None}
    if fields:
        sets = ", ".join(f"{k} = ?" for k in fields)
        with connect() as db:
            db.execute(f"UPDATE tags SET {sets} WHERE id = ?", (*fields.values(), tag_id.upper()))
    return get_tag(tag_id)


def add_scan(tag_id: str) -> bool:
    with connect() as db:
        row = db.execute("SELECT active FROM tags WHERE id = ?", (tag_id.upper(),)).fetchone()
        if row is None or not row["active"]:
            return False
        db.execute("INSERT INTO scans (tag_id, created_at) VALUES (?, ?)", (tag_id.upper(), now_ms()))
    return True
