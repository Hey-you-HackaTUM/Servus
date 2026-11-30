"""Coffee counter, as stored in Valkey: one timestamp per cup."""

from app.infrastructure.database import client, key


def cups() -> list[int]:
    return [int(at) for at in client().lrange(key("coffee", "cups"), 0, -1)]


def add(at: int) -> None:
    client().rpush(key("coffee", "cups"), at)


def remove_latest() -> None:
    client().rpop(key("coffee", "cups"))
