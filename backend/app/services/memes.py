"""Meme battle: people tap the funnier of two memes, an Elo score ranks them."""

import json

import redis

from app.services import media
from app.services.db import client, get_all, key, now_ms

K_FACTOR = 24
START_RATING = 1000.0
MAX_PENDING = 100
VOTE_MEMORY_SECONDS = 3 * 24 * 3600

# Starter memes shipped with the frontend (frontend/public/memes), added once.
SEEDS = [
    ("hack-coffee", "My only teammate still awake"),
    ("hack-3am", "My code at 3 AM"),
    ("hack-demo", "Demo in 5 minutes"),
    ("hack-wifi", "1 bar, 1000 people"),
    ("hack-sleep", "Sleep: not packed"),
    ("u6-landscape", "When the U6 is on time"),
    ("stairs-portrait", "Me, taking the stairs"),
    ("wiesn-wide", "September. We call it Oktoberfest"),
    ("bike-tall", "Munich cyclists in the rain"),
    ("brezn-4x5", "Breakfast, but make it a knot"),
]


def seed() -> None:
    """Adds the starter memes to an empty database. Deleted ones don't come back."""
    db = client()
    if not db.set(key("memes", "seeded"), "1", nx=True):
        return
    pipe = db.pipeline()
    for index, (name, title) in enumerate(SEEDS):
        meme_id = f"seed-{name}"
        pipe.hset(
            key("meme", meme_id),
            mapping=_record(meme_id, title, f"/memes/{name}.jpg", "approved", now_ms() + index),
        )
        pipe.sadd(key("memes"), meme_id)
    pipe.execute()


def _record(meme_id: str, title: str, image: str, status: str, created_at: int) -> dict:
    return {
        "id": meme_id,
        "title": title,
        "image": image,  # "/memes/..." for starter memes, otherwise an uploaded file name
        "status": status,
        "rating": START_RATING,
        "wins": 0,
        "duels": 0,
        "created_at": created_at,
    }


def _meme(raw: dict, media_base: str) -> dict:
    image = raw["image"]
    return {
        "id": raw["id"],
        "title": raw.get("title", ""),
        "src": image if image.startswith("/") else f"{media_base}/{image}",
        "rating": round(float(raw.get("rating", START_RATING)), 1),
        "wins": int(raw.get("wins", 0)),
        "duels": int(raw.get("duels", 0)),
        "status": raw.get("status", "pending"),
        "created_at": int(raw.get("created_at", 0)),
    }


def _raw_all() -> list[dict]:
    seed()
    return get_all([key("meme", i) for i in client().smembers(key("memes"))])


def board() -> dict:
    """Approved memes, best first. Titles stay private for now (file names and captions can contain
    names); the field stays, empty, so pages that are already open keep working."""
    memes = [{**_meme(m, "/api/media"), "title": ""} for m in _raw_all() if m.get("status") == "approved"]
    memes.sort(key=lambda m: (-m["rating"], m["created_at"]))
    db = client()
    duel = db.get(key("memes", "last_duel"))
    return {
        "memes": memes,
        "votes": int(db.get(key("memes", "votes")) or 0),
        "last_duel": json.loads(duel) if duel else None,
    }


def all_for_admin() -> list[dict]:
    memes = [_meme(m, "/api/admin/media") for m in _raw_all()]
    return sorted(memes, key=lambda m: -m["created_at"])


def get_for_admin(meme_id: str) -> dict | None:
    raw = client().hgetall(key("meme", meme_id))
    return _meme(raw, "/api/admin/media") if raw else None


def is_public_image(name: str) -> bool:
    return any(m.get("image") == name and m.get("status") == "approved" for m in _raw_all())


def pending_count() -> int:
    return sum(1 for m in _raw_all() if m.get("status") == "pending")


def raw_uploads() -> list[dict]:
    """Memes that people or the team uploaded (without the starter memes)."""
    return [m for m in _raw_all() if not m["id"].startswith("seed-")]


def add(title: str, image_name: str, status: str) -> dict:
    seed()
    db = client()
    meme_id = f"m{db.incr(key('seq', 'meme'))}"
    pipe = db.pipeline()
    pipe.hset(key("meme", meme_id), mapping=_record(meme_id, title, image_name, status, now_ms()))
    pipe.sadd(key("memes"), meme_id)
    pipe.execute()
    return get_for_admin(meme_id)


def update(meme_id: str, changes: dict) -> dict | None:
    if not client().exists(key("meme", meme_id)):
        return None
    fields = {k: v for k, v in changes.items() if v is not None}
    if fields:
        client().hset(key("meme", meme_id), mapping=fields)
    return get_for_admin(meme_id)


def delete(meme_id: str) -> bool:
    db = client()
    raw = db.hgetall(key("meme", meme_id))
    if not raw:
        return False
    pipe = db.pipeline()
    pipe.delete(key("meme", meme_id))
    pipe.srem(key("memes"), meme_id)
    pipe.execute()
    media.remove(raw.get("image", ""))
    return True


def _rank(meme_id: str, ratings: dict[str, float]) -> int:
    return sum(1 for r in ratings.values() if r > ratings[meme_id])


def vote(winner_id: str, loser_id: str, voter_id: str) -> bool | None:
    """Counts a vote. False: this device already voted on this pair. None: unknown meme."""
    if winner_id == loser_id:
        return None
    ratings = {
        m["id"]: float(m["rating"]) for m in _raw_all() if m.get("status") == "approved"
    }
    if winner_id not in ratings or loser_id not in ratings:
        return None

    db = client()
    first, second = sorted([winner_id, loser_id])
    marker = key("voted", voter_id, first, second)
    if not db.set(marker, "1", nx=True, ex=VOTE_MEMORY_SECONDS):
        return False

    winner_key, loser_key = key("meme", winner_id), key("meme", loser_id)
    with db.pipeline() as pipe:
        while True:  # retried if someone else votes on the same memes at the same moment
            try:
                pipe.watch(winner_key, loser_key)
                winner = pipe.hget(winner_key, "rating")
                loser = pipe.hget(loser_key, "rating")
                if winner is None or loser is None:  # deleted in the meantime
                    return None
                expected = 1 / (1 + 10 ** ((float(loser) - float(winner)) / 400))
                gain = K_FACTOR * (1 - expected)
                before = {**ratings, winner_id: float(winner), loser_id: float(loser)}
                after = {**before, winner_id: float(winner) + gain, loser_id: float(loser) - gain}
                duel = {
                    "winner": winner_id,
                    "loser": loser_id,
                    "at": now_ms(),
                    "rose": max(_rank(winner_id, before) - _rank(winner_id, after), 0),
                }
                pipe.multi()
                pipe.hset(winner_key, "rating", after[winner_id])
                pipe.hset(loser_key, "rating", after[loser_id])
                pipe.hincrby(winner_key, "wins", 1)
                pipe.hincrby(winner_key, "duels", 1)
                pipe.hincrby(loser_key, "duels", 1)
                pipe.incr(key("memes", "votes"))
                pipe.set(key("memes", "last_duel"), json.dumps(duel))
                pipe.execute()
                return True
            except redis.WatchError:
                continue
