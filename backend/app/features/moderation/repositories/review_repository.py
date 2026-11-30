"""Review state of submissions, as stored in Valkey: the AI's advice, who decided, the history,
and the queue of items waiting for the AI check."""

import json
from dataclasses import asdict
from typing import cast

from app.features.moderation.models import Actor, AiAdvice, AiDecision, Category, HistoryEntry, Kind, Mode, ReviewRecord
from app.infrastructure.database import client, key
from app.shared.helpers import now_ms

_QUEUE = key("moderation", "queue")
_PROCESSING = key("moderation", "processing")


def _review(kind: Kind, item_id: str) -> str:
    return key("review", kind, item_id)


def _history(kind: Kind, item_id: str) -> str:
    return key("reviewlog", kind, item_id)


# ---------- settings ----------


def mode() -> Mode:
    return cast(Mode, client().get(key("moderation", "mode")) or "auto")


def set_mode(value: Mode) -> None:
    client().set(key("moderation", "mode"), value)


# ---------- one item ----------


def find(kind: Kind, item_id: str) -> ReviewRecord:
    """The review of an item. An item nobody looked at yet has an empty one."""
    raw = client().hgetall(_review(kind, item_id))
    advice = None
    if raw.get("ai_decision"):
        advice = AiAdvice(
            decision=cast(AiDecision, raw["ai_decision"]),
            category=cast(Category, raw["ai_category"]),
            reason=raw["ai_reason"],
            model=raw["ai_model"],
            checked_at=int(raw["ai_checked_at"]),
        )
    return ReviewRecord(
        checking=raw.get("checking") == "1",
        ai=advice,
        decided_by=cast(Actor | None, raw.get("decided_by")),
        decided_at=int(raw["decided_at"]) if raw.get("decided_at") else None,
    )


def is_decided(kind: Kind, item_id: str) -> bool:
    return client().hget(_review(kind, item_id), "decided_by") is not None


def team_decided(kind: Kind, item_id: str, at: int) -> None:
    """Also ends a running AI check, so it cannot override the decision."""
    client().hset(_review(kind, item_id), mapping={"decided_by": "team", "decided_at": at, "checking": "0"})


def ai_advised(kind: Kind, item_id: str, advice: AiAdvice) -> None:
    client().hset(
        _review(kind, item_id),
        mapping={
            "ai_decision": advice.decision,
            "ai_category": advice.category,
            "ai_reason": advice.reason,
            "ai_model": advice.model,
            "ai_checked_at": advice.checked_at,
            "checking": "0",
        },
    )


def ai_decided(kind: Kind, item_id: str, at: int) -> None:
    client().hset(_review(kind, item_id), mapping={"decided_by": "ai", "decided_at": at})


def forget(kind: Kind, item_id: str) -> None:
    client().delete(_review(kind, item_id), _history(kind, item_id))


# ---------- history ----------


def log(kind: Kind, item_id: str, by: Actor, action: str, note: str = "") -> None:
    """Adds a line to the item's history: who did what, and when."""
    entry = HistoryEntry(at=now_ms(), by=by, action=action, note=note)
    client().rpush(_history(kind, item_id), json.dumps(asdict(entry)))


def history(kind: Kind, item_id: str) -> list[HistoryEntry]:
    return [HistoryEntry(**json.loads(entry)) for entry in client().lrange(_history(kind, item_id), 0, -1)]


# ---------- queue of AI checks ----------


def enqueue(kind: Kind, item_id: str) -> None:
    client().hset(_review(kind, item_id), "checking", "1")
    client().lpush(_QUEUE, f"{kind}:{item_id}")


def take_job() -> str | None:
    """Moves the oldest waiting job to "being checked" and returns it. None if nothing waits."""
    return client().lmove(_QUEUE, _PROCESSING, "RIGHT", "LEFT")


def finish_job(job: str) -> None:
    client().lrem(_PROCESSING, 1, job)


def put_job_back(job: str) -> None:
    db = client()
    db.lrem(_PROCESSING, 1, job)
    db.lpush(_QUEUE, job)


def requeue_unfinished() -> None:
    """Jobs that were being checked when the app stopped wait again, ahead of newer ones."""
    while client().lmove(_PROCESSING, _QUEUE, "RIGHT", "RIGHT"):
        pass
