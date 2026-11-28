"""Access to the NoSQL database (Valkey, through the redis client library).

All keys start with "hy:". Data layout:

    hy:challenge:<slug>      hash   paused, title, instruction (set in the quest desk)
    hy:meme:<id>             hash   a meme and its voting score
    hy:memes                 set    ids of all memes
    hy:compliment:<id>       hash   a compliment
    hy:compliments:<status>  zset   ids by creation time ("pending" or "approved")
    hy:coffee:cups           list   one timestamp per counted cup
    hy:tag:<CODE>            hash   a QR sticker, including its scan count
    hy:tags                  set    all sticker codes

When the layout changes, keep reading old records (add fields with defaults),
so a new release works with existing data and a rollback stays possible.
"""

import time
from functools import cache

import redis

from app.config import settings

PREFIX = "hy:"


@cache
def _client(url: str) -> redis.Redis:
    if url == "memory://":
        import fakeredis  # development and tests only

        return fakeredis.FakeRedis(decode_responses=True)
    return redis.Redis.from_url(url, decode_responses=True, socket_timeout=5, socket_connect_timeout=5)


def client() -> redis.Redis:
    return _client(settings.valkey_url)


def key(*parts: object) -> str:
    return PREFIX + ":".join(str(p) for p in parts)


def now_ms() -> int:
    return int(time.time() * 1000)


def get_all(keys: list[str]) -> list[dict]:
    """Several hashes in one round trip. Missing ones are left out."""
    pipe = client().pipeline()
    for k in keys:
        pipe.hgetall(k)
    return [h for h in pipe.execute() if h]
