"""Access to the NoSQL database (Valkey, through the redis client library).

Only the repositories of the features talk to the database. All keys start with "hy:":

    hy:challenge:<slug>          hash    title, instruction, paused, visitor_uploads (set in the quest desk)
    hy:meme:<id>                 hash    a meme and its voting score
    hy:memes                     set     ids of all memes
    hy:memes:votes               string  number of counted votes
    hy:memes:last_duel           string  the latest duel as JSON
    hy:memes:seeded              string  set once the starter memes were added
    hy:voted:<voter>:<a>:<b>     string  this browser voted on this pair (kept for three days)
    hy:compliment:<id>           hash    a compliment
    hy:compliments:<status>      zset    ids by the time of the last status change
    hy:coffee:cups               list    one timestamp per counted cup
    hy:tag:<CODE>                hash    a QR sticker, including its scan count
    hy:tags                      set     all sticker codes
    hy:tags:seeded               string  set once the starter stickers were added
    hy:seq:<name>                string  counter for new ids
    hy:review:<kind>:<id>        hash    AI advice and the current decision
    hy:reviewlog:<kind>:<id>     list    history as JSON, oldest first
    hy:moderation:queue          list    "<kind>:<id>" waiting for the AI check
    hy:moderation:processing     list    being checked right now
    hy:moderation:mode           string  "auto" or "suggest"

When the layout changes, keep reading old records (add fields with defaults),
so a new release works with existing data and a rollback stays possible.
"""

from functools import cache
from typing import cast

import redis

from app.config import settings
from app.infrastructure.database.valkey import Valkey

PREFIX = "hy:"


@cache
def _client(url: str) -> Valkey:
    if url == "memory://":
        import fakeredis  # development and tests only

        return cast(Valkey, fakeredis.FakeRedis(decode_responses=True))
    return cast(Valkey, redis.Redis.from_url(url, decode_responses=True, socket_timeout=5, socket_connect_timeout=5))


def client() -> Valkey:
    return _client(settings.valkey_url)


def key(*parts: object) -> str:
    return PREFIX + ":".join(str(p) for p in parts)


def get_all(keys: list[str]) -> list[dict[str, str]]:
    """Several hashes in one round trip. Missing ones are left out."""
    pipe = client().pipeline()
    for k in keys:
        pipe.hgetall(k)
    return [cast(dict[str, str], h) for h in pipe.execute() if h]
