"""QR tags: a sticker carries a short code, the code points to a quest.

The code never changes once printed. What it opens (the quest) and where it hangs (the label)
can change at any time, so a sticker never has to be reprinted.
"""

import secrets

from app.features.tags.models import TagRecord
from app.features.tags.repositories import tag_repository
from app.shared.errors import CodeTaken, NotFound
from app.shared.helpers import now_ms

# No 0/O and 1/I, so a code can be read off a sticker and typed in by hand.
ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
CODE_LENGTH = 5

# A sticker opens <host>/<code>, so a code must not clash with a page or folder of the app.
RESERVED = {"API", "ASSETS", "DATA", "MEMES", "SCREEN", "WALL", "S", "PREVIEW", "ADMIN", "DOCS", "OPENAPI.JSON"}

# Stickers that exist from the start: the three hackaTUM challenges (already printed on the
# posters in design/hackatum: <host>/meme, /coffee, /compliment) and the demo stickers of the city mockup.
SEED_TAGS = [
    ("MEME", "hack-memes", "hackaTUM · Garching"),
    ("COFFEE", "hack-coffee", "hackaTUM · Garching"),
    ("COMPLIMENT", "hack-kind", "hackaTUM · Garching"),
    ("RATHAUS", "meme-week", "Marienplatz · city hall screen"),
    ("A12", "stairway", "U Sendlinger Tor · stairs"),
    ("B07", "eisbach", "Eisbachwelle"),
    ("C33", "servus-bench", "Ratschbankerl, Gärtnerplatz"),
    ("K09", "eisbach", "Eisbach bridge"),
    ("7F3", "valentin", "Karl-Valentin-Brunnen"),
    ("G40", "bus-driver", "Münchner Freiheit · bus stop"),
]


def seed() -> None:
    if tag_repository.mark_seeded():
        for code, quest, label in SEED_TAGS:
            tag_repository.create(code, quest, label, 0)


def list_tags(quest: str | None = None) -> list[TagRecord]:
    """All stickers, or those of one quest, newest first."""
    seed()
    tags = [tag for tag in tag_repository.find_all() if not quest or tag.quest == quest]
    return sorted(tags, key=lambda tag: (-tag.created_at, tag.id))


def get_tag(code: str) -> TagRecord | None:
    seed()
    return tag_repository.find(code.upper())


def require_tag(code: str) -> TagRecord:
    tag = get_tag(code)
    if tag is None:
        raise NotFound("Unknown sticker")
    return tag


def active_tag(code: str) -> TagRecord:
    """What a phone may learn after scanning: paused stickers look like unknown ones."""
    tag = get_tag(code)
    if tag is None or not tag.active:
        raise NotFound("This sticker is not active")
    return tag


def create_tag(quest: str, label: str, code: str | None = None) -> TagRecord:
    """With `code`: a sticker with exactly that code, if it is free. Without: a random code."""
    seed()
    if code:
        code = code.upper()
        if code in RESERVED or not tag_repository.create(code, quest, label, now_ms()):
            raise CodeTaken("This code is taken or reserved")
        return require_tag(code)
    while True:
        code = "".join(secrets.choice(ALPHABET) for _ in range(CODE_LENGTH))
        if code not in RESERVED and tag_repository.create(code, quest, label, now_ms()):
            return require_tag(code)


def update_tag(code: str, quest: str | None = None, label: str | None = None, active: bool | None = None) -> TagRecord:
    """Changes the given fields; None leaves a field as it is."""
    tag = require_tag(code)
    tag_repository.update(tag.id, quest, label, active)
    return require_tag(code)


def add_scan(code: str) -> None:
    """Counts a scan. Nothing about the person is stored: no IP, no device, no location."""
    tag_repository.count_scan(active_tag(code).id, now_ms())
