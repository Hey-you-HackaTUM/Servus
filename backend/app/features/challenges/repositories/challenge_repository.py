"""What the quest desk changed about a challenge. Everything else comes from the defaults."""

from app.features.challenges.models import DEFAULT_TEXTS, ChallengeRecord, Slug
from app.infrastructure.database import client, key


def _flag(value: bool) -> str:
    return "1" if value else "0"


def find(slug: Slug) -> ChallengeRecord:
    stored = client().hgetall(key("challenge", slug))
    title, instruction = DEFAULT_TEXTS[slug]
    return ChallengeRecord(
        slug=slug,
        title=stored.get("title", title),
        instruction=stored.get("instruction", instruction),
        paused=stored.get("paused") == "1",
        visitor_uploads=stored.get("visitor_uploads", "1") == "1",
    )


def is_paused(slug: Slug) -> bool:
    return client().hget(key("challenge", slug), "paused") == "1"


def update(
    slug: Slug,
    paused: bool | None = None,
    title: str | None = None,
    instruction: str | None = None,
    visitor_uploads: bool | None = None,
) -> None:
    """Changes the given fields; None leaves a field as it is."""
    fields: dict[str, str] = {}
    if paused is not None:
        fields["paused"] = _flag(paused)
    if title is not None:
        fields["title"] = title
    if instruction is not None:
        fields["instruction"] = instruction
    if visitor_uploads is not None:
        fields["visitor_uploads"] = _flag(visitor_uploads)
    if fields:
        client().hset(key("challenge", slug), mapping=fields)
