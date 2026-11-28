"""Admin routes. Only part of the admin app, which is never exposed to the internet."""

from fastapi import APIRouter, HTTPException

from app.config import settings
from app.models.challenges import ChallengeUpdate, Entry, EntryText, Slug
from app.services import store

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/config")
def config() -> dict[str, str]:
    return {"public_url": settings.public_url}


@router.get("/entries")
def entries() -> list[Entry]:
    return [Entry(**row) for row in store.all_entries()]


@router.post("/entries/{entry_id}/approve")
def approve(entry_id: int, body: EntryText) -> dict[str, str]:
    if not store.approve(entry_id, body.text):
        raise HTTPException(404, "Entry not found")
    return {"status": "approved"}


@router.delete("/entries/{entry_id}")
def delete(entry_id: int) -> dict[str, str]:
    if not store.delete(entry_id):
        raise HTTPException(404, "Entry not found")
    return {"status": "deleted"}


@router.put("/challenges/{slug}")
def update_challenge(slug: Slug, body: ChallengeUpdate) -> dict[str, bool]:
    store.set_paused(slug, body.paused)
    return {"paused": body.paused}
