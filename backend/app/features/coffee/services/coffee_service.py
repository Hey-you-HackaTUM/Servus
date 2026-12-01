"""Coffee counter: one timestamp per cup."""

from app.config import settings
from app.features.challenges.services import challenge_service
from app.features.coffee.models import CoffeeTally
from app.features.coffee.repositories import coffee_repository
from app.shared.helpers import now_ms

HOUR_MS = 3_600_000


def cups_per_hour(cups: list[int], start: int, end: int, now: int) -> list[int]:
    """One bar per hour from `start` until now, at most until `end` (all in milliseconds).
    Cups before or after the event land in the first or last bar."""
    last = max((min(now, end - 1) - start) // HOUR_MS, 0)
    hours = [0] * (last + 1)
    for cup in cups:
        hours[min(max((cup - start) // HOUR_MS, 0), last)] += 1
    return hours


def stats() -> CoffeeTally:
    cups = coffee_repository.cups()
    start = int(settings.event_start.timestamp() * 1000)
    end = int(settings.event_end.timestamp() * 1000)
    return CoffeeTally(total=len(cups), hours=cups_per_hour(cups, start, end, now_ms()))


def add() -> CoffeeTally:
    challenge_service.ensure_active("coffee")
    coffee_repository.add(now_ms())
    return stats()


def remove_latest() -> CoffeeTally:
    """For the quest desk: takes back a mistaken or test tap."""
    coffee_repository.remove_latest()
    return stats()
