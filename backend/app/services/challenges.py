"""The three challenges: texts and live/paused state, both editable in the quest desk."""

from app.services.db import client, key

DEFAULTS = {
    "memes": (
        "Meme of hackaTUM",
        "Tap the funnier one, or upload your own meme.",
    ),
    "coffee": (
        "Coffee counter",
        "Got a coffee from this machine? Tap the button. Every cup goes on the big hackaTUM stack.",
    ),
    "compliments": (
        "Compliment board",
        "Say something nice about someone here. After a quick check it lands on the big screen.",
    ),
}


def get(slug: str) -> dict:
    stored = client().hgetall(key("challenge", slug))
    title, instruction = DEFAULTS[slug]
    return {
        "slug": slug,
        "title": stored.get("title", title),
        "instruction": stored.get("instruction", instruction),
        "paused": stored.get("paused") == "1",
        "visitor_uploads": stored.get("visitor_uploads", "1") == "1",
    }


def get_all() -> dict:
    return {slug: get(slug) for slug in DEFAULTS}


def update(slug: str, changes: dict) -> dict:
    fields = {k: v for k, v in changes.items() if v is not None}
    for flag in ("paused", "visitor_uploads"):
        if flag in fields:
            fields[flag] = "1" if fields[flag] else "0"
    if fields:
        client().hset(key("challenge", slug), mapping=fields)
    return get(slug)


def is_paused(slug: str) -> bool:
    return client().hget(key("challenge", slug), "paused") == "1"
