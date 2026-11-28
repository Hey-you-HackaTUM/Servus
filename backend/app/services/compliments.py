"""Compliment board. Free text is only public after a person approved it."""

from app.services.db import client, get_all, key, now_ms

MAX_PENDING = 300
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


def pending_count() -> int:
    return client().zcard(key("compliments", "pending"))


def add(text: str) -> bool:
    """Stores a compliment for review. False if the review queue is full."""
    db = client()
    if pending_count() >= MAX_PENDING:
        return False
    compliment_id = f"c{db.incr(key('seq', 'compliment'))}"
    created = now_ms()
    pipe = db.pipeline()
    pipe.hset(
        key("compliment", compliment_id),
        mapping={"id": compliment_id, "text": text, "status": "pending", "created_at": created},
    )
    pipe.zadd(key("compliments", "pending"), {compliment_id: created})
    pipe.execute()
    return True


def approve(compliment_id: str, text: str) -> bool:
    db = client()
    record = db.hgetall(key("compliment", compliment_id))
    if not record:
        return False
    pipe = db.pipeline()
    pipe.hset(key("compliment", compliment_id), mapping={"text": text, "status": "approved"})
    pipe.zrem(key("compliments", "pending"), compliment_id)
    # keeps its place in time if it is edited again later
    pipe.zadd(
        key("compliments", "approved"),
        {compliment_id: now_ms() if record["status"] == "pending" else int(record["created_at"])},
    )
    pipe.execute()
    return True


def delete(compliment_id: str) -> bool:
    pipe = client().pipeline()
    pipe.delete(key("compliment", compliment_id))
    pipe.zrem(key("compliments", "pending"), compliment_id)
    pipe.zrem(key("compliments", "approved"), compliment_id)
    return pipe.execute()[0] == 1
