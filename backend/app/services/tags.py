"""QR tags: a sticker carries a short code, the code points to a quest.

The code never changes once printed. What it opens (the quest) and where it hangs (the label)
can change at any time, so a sticker never has to be reprinted.
"""

import secrets

from app.services.db import client, get_all, key, now_ms

# No 0/O and 1/I, so a code can be read off a sticker and typed in by hand.
ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
CODE_LENGTH = 5

# A sticker opens <host>/<code>, so a code must not clash with a page or folder of the app.
RESERVED = {"API", "ASSETS", "DATA", "MEMES", "SCREEN", "WALL", "S", "PREVIEW", "ADMIN", "DOCS", "OPENAPI.JSON"}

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


def _create(code: str, quest: str, label: str, created_at: int) -> bool:
    db = client()
    # "id" doubles as the lock: only the first writer of a code wins
    if not db.hsetnx(key("tag", code), "id", code):
        return False
    pipe = db.pipeline()
    pipe.hset(
        key("tag", code),
        mapping={"quest": quest, "label": label, "active": "1", "scans": 0, "created_at": created_at},
    )
    pipe.sadd(key("tags"), code)
    pipe.execute()
    return True


def seed() -> None:
    if client().set(key("tags", "seeded"), "1", nx=True):
        for code, quest, label in SEED_TAGS:
            _create(code, quest, label, 0)


def _tag(raw: dict) -> dict:
    return {
        "id": raw["id"],
        "quest": raw["quest"],
        "label": raw.get("label", ""),
        "active": raw.get("active") == "1",
        "created_at": int(raw.get("created_at", 0)),
        "scans": int(raw.get("scans", 0)),
        "last_scan": int(raw["last_scan"]) if raw.get("last_scan") else None,
    }


def list_tags(quest: str | None = None) -> list[dict]:
    seed()
    tags = [_tag(t) for t in get_all([key("tag", c) for c in client().smembers(key("tags"))]) if "quest" in t]
    return sorted((t for t in tags if not quest or t["quest"] == quest), key=lambda t: (-t["created_at"], t["id"]))


def get_tag(code: str) -> dict | None:
    seed()
    raw = client().hgetall(key("tag", code.upper()))
    return _tag(raw) if "quest" in raw else None


def create_tag(quest: str, label: str, code: str | None = None) -> dict | None:
    """Returns None if the wished-for code is taken or reserved."""
    seed()
    if code:
        code = code.upper()
        if code in RESERVED or not _create(code, quest, label, now_ms()):
            return None
        return get_tag(code)
    while True:
        code = "".join(secrets.choice(ALPHABET) for _ in range(CODE_LENGTH))
        if code not in RESERVED and _create(code, quest, label, now_ms()):
            return get_tag(code)


def update_tag(code: str, changes: dict) -> dict | None:
    if get_tag(code) is None:
        return None
    fields = {k: v for k, v in changes.items() if k in ("quest", "label", "active") and v is not None}
    if "active" in fields:
        fields["active"] = "1" if fields["active"] else "0"
    if fields:
        client().hset(key("tag", code.upper()), mapping=fields)
    return get_tag(code)


def add_scan(code: str) -> bool:
    """Counts a scan. Nothing about the person is stored: no IP, no device, no location."""
    tag = get_tag(code)
    if tag is None or not tag["active"]:
        return False
    pipe = client().pipeline()
    pipe.hincrby(key("tag", code.upper()), "scans", 1)
    pipe.hset(key("tag", code.upper()), "last_scan", now_ms())
    pipe.execute()
    return True
