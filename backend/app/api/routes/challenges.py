"""Public challenge routes. Reachable by anyone on the internet."""

from fastapi import APIRouter, Depends, HTTPException

from app.models.challenges import NewCup, NewEntry
from app.services import store
from app.services.rate_limit import limit

router = APIRouter(tags=["challenges"])


def ensure_active(challenge: str) -> None:
    if store.is_paused(challenge):
        raise HTTPException(409, "This challenge is taking a break.")


@router.get("/state")
def state() -> dict:
    return store.public_state()


@router.post("/entries", status_code=201, dependencies=[Depends(limit("entry", 20))])
def create_entry(entry: NewEntry) -> dict[str, str]:
    ensure_active(entry.challenge)
    if store.add_entry(entry.challenge, entry.text) is None:
        raise HTTPException(503, "The review queue is full. Try again later.")
    return {"status": "pending"}


@router.post("/entries/{entry_id}/react", dependencies=[Depends(limit("react", 120))])
def react(entry_id: int) -> dict[str, str]:
    if not store.react(entry_id):
        raise HTTPException(404, "Entry not found")
    return {"status": "ok"}


@router.post("/coffee", status_code=201, dependencies=[Depends(limit("coffee", 40))])
def add_cup(cup: NewCup) -> dict:
    ensure_active("coffee")
    store.add_cup(cup.size)
    return store.public_state()["coffee"]
