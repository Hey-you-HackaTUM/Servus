"""QR stickers and their scan counts, as stored in Valkey. Codes are stored upper case."""

from app.features.tags.models import TagRecord
from app.infrastructure.database import client, get_all, key


def _from_hash(raw: dict[str, str]) -> TagRecord:
    return TagRecord(
        id=raw["id"],
        quest=raw["quest"],
        label=raw.get("label", ""),
        active=raw.get("active") == "1",
        created_at=int(raw.get("created_at", 0)),
        scans=int(raw.get("scans", 0)),
        last_scan=int(raw["last_scan"]) if raw.get("last_scan") else None,
    )


def mark_seeded() -> bool:
    """True for the first caller only, so the starter stickers are added exactly once."""
    return bool(client().set(key("tags", "seeded"), "1", nx=True))


def create(code: str, quest: str, label: str, created_at: int) -> bool:
    """False if the code exists already."""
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


def find_all() -> list[TagRecord]:
    hashes = get_all([key("tag", code) for code in client().smembers(key("tags"))])
    return [_from_hash(raw) for raw in hashes if "quest" in raw]  # without "quest": creation not finished


def find(code: str) -> TagRecord | None:
    raw = client().hgetall(key("tag", code))
    return _from_hash(raw) if "quest" in raw else None


def update(code: str, quest: str | None = None, label: str | None = None, active: bool | None = None) -> None:
    """Changes the given fields; None leaves a field as it is."""
    fields: dict[str, str] = {}
    if quest is not None:
        fields["quest"] = quest
    if label is not None:
        fields["label"] = label
    if active is not None:
        fields["active"] = "1" if active else "0"
    if fields:
        client().hset(key("tag", code), mapping=fields)


def count_scan(code: str, at: int) -> None:
    pipe = client().pipeline()
    pipe.hincrby(key("tag", code), "scans", 1)
    pipe.hset(key("tag", code), "last_scan", at)
    pipe.execute()
