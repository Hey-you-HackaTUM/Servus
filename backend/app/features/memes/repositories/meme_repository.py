"""Memes, their scores and the votes on them, as stored in Valkey."""

import json
from collections.abc import Callable
from dataclasses import asdict
from typing import cast

import redis

from app.features.memes.models import START_RATING, Duel, DuelOutcome, MemeRecord
from app.infrastructure.database import Value, client, get_all, key
from app.shared.helpers import now_ms
from app.shared.models import Status


def _from_hash(raw: dict[str, str]) -> MemeRecord:
    return MemeRecord(
        id=raw["id"],
        title=raw.get("title", ""),
        image=raw["image"],
        status=cast(Status, raw.get("status", "pending")),
        rating=float(raw.get("rating", START_RATING)),
        wins=int(raw.get("wins", 0)),
        duels=int(raw.get("duels", 0)),
        created_at=int(raw.get("created_at", 0)),
    )


def _to_hash(meme: MemeRecord) -> dict[str, Value]:
    return {
        "id": meme.id,
        "title": meme.title,
        "image": meme.image,
        "status": meme.status,
        "rating": meme.rating,
        "wins": meme.wins,
        "duels": meme.duels,
        "created_at": meme.created_at,
    }


def mark_seeded() -> bool:
    """True for the first caller only, so the starter memes are added exactly once."""
    return bool(client().set(key("memes", "seeded"), "1", nx=True))


def next_id() -> str:
    return f"m{client().incr(key('seq', 'meme'))}"


def add(memes: list[MemeRecord]) -> None:
    pipe = client().pipeline()
    for meme in memes:
        pipe.hset(key("meme", meme.id), mapping=_to_hash(meme))
        pipe.sadd(key("memes"), meme.id)
    pipe.execute()


def find_all() -> list[MemeRecord]:
    return [_from_hash(raw) for raw in get_all([key("meme", i) for i in client().smembers(key("memes"))])]


def find(meme_id: str) -> MemeRecord | None:
    raw = client().hgetall(key("meme", meme_id))
    return _from_hash(raw) if raw else None


def exists(meme_id: str) -> bool:
    return bool(client().exists(key("meme", meme_id)))


def update(meme_id: str, title: str | None = None, status: Status | None = None) -> None:
    """Changes the given fields; None leaves a field as it is."""
    fields = {name: value for name, value in (("title", title), ("status", status)) if value is not None}
    if fields:
        client().hset(key("meme", meme_id), mapping=fields)


def delete(meme_id: str) -> None:
    pipe = client().pipeline()
    pipe.delete(key("meme", meme_id))
    pipe.srem(key("memes"), meme_id)
    pipe.execute()


# ---------- votes ----------


def votes() -> int:
    return int(client().get(key("memes", "votes")) or 0)


def last_duel() -> Duel | None:
    raw = client().get(key("memes", "last_duel"))
    if not raw:
        return None
    duel = json.loads(raw)
    return Duel(winner=duel["winner"], loser=duel["loser"], at=duel["at"], rose=duel["rose"])


def remember_vote(voter_id: str, first_id: str, second_id: str, seconds: int) -> bool:
    """True if this browser had not voted on this pair yet. The order of the two memes does not matter."""
    first, second = sorted([first_id, second_id])
    return bool(client().set(key("voted", voter_id, first, second), "1", nx=True, ex=seconds))


def record_duel(winner_id: str, loser_id: str, settle: Callable[[float, float], DuelOutcome]) -> Duel | None:
    """Stores one duel as a single change. `settle` gets both current ratings and returns the new ones.
    None if one of the two memes was deleted in the meantime."""
    winner_key, loser_key = key("meme", winner_id), key("meme", loser_id)
    with client().pipeline() as pipe:
        while True:  # retried if someone else votes on the same memes at the same moment
            try:
                pipe.watch(winner_key, loser_key)
                winner = pipe.hget(winner_key, "rating")
                loser = pipe.hget(loser_key, "rating")
                if winner is None or loser is None:
                    return None
                outcome = settle(float(winner), float(loser))
                duel = Duel(winner=winner_id, loser=loser_id, at=now_ms(), rose=outcome.rose)
                pipe.multi()
                pipe.hset(winner_key, "rating", outcome.winner_rating)
                pipe.hset(loser_key, "rating", outcome.loser_rating)
                pipe.hincrby(winner_key, "wins", 1)
                pipe.hincrby(winner_key, "duels", 1)
                pipe.hincrby(loser_key, "duels", 1)
                pipe.incr(key("memes", "votes"))
                pipe.set(key("memes", "last_duel"), json.dumps(asdict(duel)))
                pipe.execute()
                return duel
            except redis.WatchError:
                continue
