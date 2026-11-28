"""Compliment board. Free text is only public after a person approved it."""

from app.services.db import client, get_all, key, now_ms

MAX_PENDING = 300
STATUSES = ("pending", "approved", "rejected")
BOARD_LIMIT = 60


def _list(status: str, limit: int) -> list[dict]:
    ids = client().zrevrange(key("compliments", status), 0, limit - 1)
    return [
        {"id": c["id"], "text": c["text"], "status": c["status"], "created_at": int(c["created_at"])}
        for c in get_all([key("compliment", i) for i in ids])
    ]


def board() -> dict:
    return {"total": client().zcard(key("compliments", "approved")), "items": _list("approved", BOARD_LIMIT)}


def all_for_admin() -> list[dict]:
    return _list("pending", MAX_PENDING) + _list("approved", 200)


def for_moderation() -> list[dict]:
    return all_for_admin() + _list("rejected", 200)


def pending_count() -> int:
    return client().zcard(key("compliments", "pending"))


def add(text: str) -> str | None:
    """Stores a compliment for review. None if the review queue is full."""
    db = client()
    if pending_count() >= MAX_PENDING:
        return None
    compliment_id = f"c{db.incr(key('seq', 'compliment'))}"
    created = now_ms()
    pipe = db.pipeline()
    pipe.hset(
        key("compliment", compliment_id),
        mapping={"id": compliment_id, "text": text, "status": "pending", "created_at": created},
    )
    pipe.zadd(key("compliments", "pending"), {compliment_id: created})
    pipe.execute()
    return compliment_id


def get(compliment_id: str) -> dict | None:
    return client().hgetall(key("compliment", compliment_id)) or None


def set_status(compliment_id: str, status: str, text: str | None = None) -> bool:
    db = client()
    record = db.hgetall(key("compliment", compliment_id))
    if not record:
        return False
    pipe = db.pipeline()
    fields = {"status": status} if text is None else {"status": status, "text": text}
    pipe.hset(key("compliment", compliment_id), mapping=fields)
    for other in STATUSES:
        if other != status:
            pipe.zrem(key("compliments", other), compliment_id)
    # time of the last status change; an edit without a change keeps its place
    if record["status"] != status:
        pipe.zadd(key("compliments", status), {compliment_id: now_ms()})
    pipe.execute()
    return True


def approve(compliment_id: str, text: str) -> bool:
    return set_status(compliment_id, "approved", text)


def delete(compliment_id: str) -> bool:
    pipe = client().pipeline()
    pipe.delete(key("compliment", compliment_id))
    for status in STATUSES:
        pipe.zrem(key("compliments", status), compliment_id)
    return pipe.execute()[0] == 1
