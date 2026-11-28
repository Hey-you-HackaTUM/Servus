"""Review of submissions: who decided what and why.

Every submission is queued for the AI check. Each verdict and each decision by the team is
logged, so city staff can see everything and step in at any time. A decision by a person
always wins: the AI never changes an item that a person has decided.

    hy:review:<kind>:<id>       hash   AI verdict and the current decision
    hy:reviewlog:<kind>:<id>    list   history, oldest first
    hy:moderation:queue         list   "<kind>:<id>" waiting for the AI check
    hy:moderation:processing    list   being checked right now
    hy:moderation:mode          string "auto" or "suggest"
"""

import json
import logging
import threading

from app.config import settings
from app.services import ai_check, compliments, media, memes
from app.services.db import client, key, now_ms

log = logging.getLogger(__name__)

QUEUE = ("moderation", "queue")
PROCESSING = ("moderation", "processing")


def mode() -> str:
    return client().get(key("moderation", "mode")) or "auto"


def set_mode(value: str) -> None:
    client().set(key("moderation", "mode"), value)


def ai_status() -> dict:
    return {"enabled": ai_check.enabled(), "mode": mode(), "model": settings.moderation_model}


def _log(kind: str, item_id: str, by: str, action: str, note: str = "") -> None:
    entry = {"at": now_ms(), "by": by, "action": action, "note": note}
    client().rpush(key("reviewlog", kind, item_id), json.dumps(entry))


def submitted(kind: str, item_id: str, by: str = "visitor") -> None:
    """A new submission: log it and, for visitors, queue the AI check."""
    _log(kind, item_id, by, "submitted")
    if by == "visitor" and ai_check.enabled():
        _enqueue(kind, item_id)


def _enqueue(kind: str, item_id: str) -> None:
    client().hset(key("review", kind, item_id), "checking", "1")
    client().lpush(key(*QUEUE), f"{kind}:{item_id}")


def _get(kind: str, item_id: str) -> dict | None:
    if kind == "compliment":
        return compliments.get(item_id)
    return client().hgetall(key("meme", item_id)) or None


def _set_status(kind: str, item_id: str, status: str, text: str | None = None) -> None:
    if kind == "compliment":
        compliments.set_status(item_id, status, text)
    else:
        memes.update(item_id, {"status": status, "title": text})


def decide(kind: str, item_id: str, status: str, text: str | None = None) -> bool:
    """A decision by the team. Rejected items stay visible in the quest desk."""
    record = _get(kind, item_id)
    if record is None:
        return False
    old_text = record.get("text" if kind == "compliment" else "title", "")
    # marked before the change, so a running AI check cannot override it
    client().hset(
        key("review", kind, item_id),
        mapping={"decided_by": "team", "decided_at": now_ms(), "checking": "0"},
    )
    _set_status(kind, item_id, status, text)
    edited = text is not None and text != old_text
    _log(kind, item_id, "team", status, "text edited" if edited else "")
    return True


def recheck(kind: str, item_id: str) -> bool:
    """Asks the AI again. The advice is stored; a decision by the team stays as it is."""
    if _get(kind, item_id) is None:
        return False
    _log(kind, item_id, "team", "asked the AI to check again")
    _enqueue(kind, item_id)
    return True


def forget(kind: str, item_id: str) -> None:
    """The item was deleted for good: remove its history too."""
    client().delete(key("review", kind, item_id), key("reviewlog", kind, item_id))


def process(kind: str, item_id: str) -> None:
    """Runs the AI check for one item and applies the result where that is allowed."""
    record = _get(kind, item_id)
    if record is None:
        return
    text = record.get("text" if kind == "compliment" else "title", "")
    image = None
    verdict = None
    if kind == "meme":
        path = media.path_of(record.get("image", ""))
        if path is None:
            verdict = ai_check.Verdict(decision="unsure", category="unavailable", reason="Picture not found.")
        else:
            image = path.read_bytes()
    verdict = verdict or ai_check.check(kind, text, image)

    review = key("review", kind, item_id)
    db = client()
    if _get(kind, item_id) is None:  # deleted while the AI was looking
        return
    db.hset(
        review,
        mapping={
            "ai_decision": verdict.decision,
            "ai_category": verdict.category,
            "ai_reason": verdict.reason,
            "ai_model": f"{settings.moderation_model} · rules {ai_check.POLICY_VERSION}",
            "ai_checked_at": now_ms(),
            "checking": "0",
        },
    )
    _log(kind, item_id, "ai", f"advised: {verdict.decision}", verdict.reason)

    clear = verdict.decision in ("approve", "reject")
    still_open = db.hget(review, "decided_by") is None and _get(kind, item_id).get("status") == "pending"
    if clear and still_open and mode() == "auto":
        status = "approved" if verdict.decision == "approve" else "rejected"
        db.hset(review, mapping={"decided_by": "ai", "decided_at": now_ms()})
        _set_status(kind, item_id, status)
        _log(kind, item_id, "ai", status)


def process_next() -> bool:
    """Takes one job from the queue. False if there was none."""
    db = client()
    source, target = key(*QUEUE), key(*PROCESSING)
    job = db.lmove(source, target, "RIGHT", "LEFT")
    if job is None:
        return False
    kind, item_id = job.split(":", 1)
    try:
        process(kind, item_id)
    except Exception:
        # back into the queue, so the item doesn't stay "checking" until the next restart
        db.lrem(target, 1, job)
        db.lpush(source, job)
        raise
    db.lrem(target, 1, job)
    return True


def requeue_unfinished() -> None:
    """After a restart: checks that were interrupted run again."""
    while client().lmove(key(*PROCESSING), key(*QUEUE), "RIGHT", "RIGHT"):
        pass


def _work(stop: threading.Event, ready: threading.Event, recover: bool) -> None:
    while not stop.is_set():
        try:
            if recover:
                # Only one worker does this, before any worker takes a job. Otherwise a
                # job that another worker is busy with would be checked a second time.
                requeue_unfinished()
                recover = False
                ready.set()
            if not ready.wait(1):
                continue
            if not process_next():
                stop.wait(1)  # nothing to do
        except Exception:  # database briefly away: try again, never die
            log.exception("Moderation worker")
            stop.wait(5)


def start_workers(count: int = 2) -> threading.Event:
    stop, ready = threading.Event(), threading.Event()
    for number in range(count):
        threading.Thread(
            target=_work, args=(stop, ready, number == 0), name=f"moderation-{number}", daemon=True
        ).start()
    return stop


def _item(kind: str, record: dict, text: str, image: str | None) -> dict:
    db = client()
    review = db.hgetall(key("review", kind, record["id"]))
    ai = None
    if review.get("ai_decision"):
        ai = {
            "decision": review["ai_decision"],
            "category": review["ai_category"],
            "reason": review["ai_reason"],
            "model": review["ai_model"],
            "checked_at": int(review["ai_checked_at"]),
        }
    return {
        "kind": kind,
        "id": record["id"],
        "text": text,
        "image": image,
        "status": record["status"],
        "created_at": record["created_at"],
        "checking": review.get("checking") == "1",
        "ai": ai,
        "decided_by": review.get("decided_by"),
        "decided_at": int(review["decided_at"]) if review.get("decided_at") else None,
        "history": [json.loads(e) for e in db.lrange(key("reviewlog", kind, record["id"]), 0, -1)],
    }


def overview() -> dict:
    uploads = {m["id"] for m in memes.raw_uploads()}
    items = [_item("compliment", c, c["text"], None) for c in compliments.for_moderation()]
    items += [_item("meme", m, m["title"], m["src"]) for m in memes.all_for_admin() if m["id"] in uploads]
    items.sort(key=lambda i: -i["created_at"])
    return {"ai": ai_status(), "items": items}
