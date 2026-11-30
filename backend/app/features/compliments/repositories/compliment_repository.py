"""Compliments, as stored in Valkey: one hash each, plus one sorted set of ids per status."""

from typing import cast

from app.features.compliments.models import ComplimentRecord
from app.infrastructure.database import client, get_all, key
from app.shared.helpers import now_ms
from app.shared.models import Status

STATUSES: tuple[Status, ...] = ("pending", "approved", "rejected")


def _from_hash(raw: dict[str, str]) -> ComplimentRecord:
    return ComplimentRecord(
        id=raw["id"], text=raw["text"], status=cast(Status, raw["status"]), created_at=int(raw["created_at"])
    )


def newest(status: Status, limit: int) -> list[ComplimentRecord]:
    ids = client().zrevrange(key("compliments", status), 0, limit - 1)
    return [_from_hash(raw) for raw in get_all([key("compliment", i) for i in ids])]


def count(status: Status) -> int:
    return client().zcard(key("compliments", status))


def add(text: str) -> ComplimentRecord:
    db = client()
    compliment = ComplimentRecord(
        id=f"c{db.incr(key('seq', 'compliment'))}", text=text, status="pending", created_at=now_ms()
    )
    pipe = db.pipeline()
    pipe.hset(
        key("compliment", compliment.id),
        mapping={
            "id": compliment.id,
            "text": compliment.text,
            "status": compliment.status,
            "created_at": compliment.created_at,
        },
    )
    pipe.zadd(key("compliments", "pending"), {compliment.id: compliment.created_at})
    pipe.execute()
    return compliment


def find(compliment_id: str) -> ComplimentRecord | None:
    raw = client().hgetall(key("compliment", compliment_id))
    return _from_hash(raw) if raw else None


def set_status(compliment: ComplimentRecord, status: Status, text: str | None = None) -> None:
    """Moves the compliment to `status`, optionally with a corrected text."""
    pipe = client().pipeline()
    fields = {"status": status} if text is None else {"status": status, "text": text}
    pipe.hset(key("compliment", compliment.id), mapping=fields)
    for other in STATUSES:
        if other != status:
            pipe.zrem(key("compliments", other), compliment.id)
    # time of the last status change; an edit without a change keeps its place
    if compliment.status != status:
        pipe.zadd(key("compliments", status), {compliment.id: now_ms()})
    pipe.execute()


def delete(compliment_id: str) -> bool:
    """False if there was no such compliment."""
    pipe = client().pipeline()
    pipe.delete(key("compliment", compliment_id))
    for status in STATUSES:
        pipe.zrem(key("compliments", status), compliment_id)
    return pipe.execute()[0] == 1
