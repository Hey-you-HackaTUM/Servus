"""Coffee counter: one timestamp per cup."""

from app.config import settings
from app.services.db import client, key, now_ms

HOUR_MS = 3_600_000


def stats() -> dict:
    cups = [int(t) for t in client().lrange(key("coffee", "cups"), 0, -1)]
    start = int(settings.event_start.timestamp() * 1000)
    end = int(settings.event_end.timestamp() * 1000)
    last = max((min(now_ms(), end - 1) - start) // HOUR_MS, 0)
    hours = [0] * (last + 1)
    for cup in cups:  # cups before or after the event land in the first or last bar
        hours[min(max((cup - start) // HOUR_MS, 0), last)] += 1
    return {"total": len(cups), "hours": hours}


def add() -> dict:
    client().rpush(key("coffee", "cups"), now_ms())
    return stats()


def remove_latest() -> dict:
    """For the quest desk: takes back a mistaken or test tap."""
    client().rpop(key("coffee", "cups"))
    return stats()
