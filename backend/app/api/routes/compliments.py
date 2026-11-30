"""Compliment board: reading and sending for everyone; approving and deleting for the quest desk."""

from fastapi import APIRouter, Depends, HTTPException

from app.api.rate_limit import limit
from app.api.routes.challenges import ensure_active
from app.schemas.common import Accepted, Done
from app.schemas.compliments import AdminCompliment, ComplimentBoard, ComplimentText
from app.services import compliments, moderation

public = APIRouter(tags=["challenges"])
admin = APIRouter(prefix="/admin", tags=["admin"])


@public.get("/compliments", response_model=ComplimentBoard)
def get_compliments() -> dict:
    return compliments.board()


@public.post(
    "/compliments",
    status_code=201,
    response_model=Accepted,
    dependencies=[Depends(limit("compliment", 30))],
)
def send_compliment(compliment: ComplimentText) -> Accepted:
    ensure_active("compliments")
    compliment_id = compliments.add(compliment.text)
    if compliment_id is None:
        raise HTTPException(503, "The review queue is full. Try again later.")
    moderation.submitted("compliment", compliment_id)
    return Accepted(status="pending")


@admin.get("/compliments", response_model=list[AdminCompliment])
def list_compliments() -> list[dict]:
    return compliments.all_for_admin()


@admin.post("/compliments/{compliment_id}/approve", response_model=Done)
def approve_compliment(compliment_id: str, body: ComplimentText) -> Done:
    if not moderation.decide("compliment", compliment_id, "approved", body.text):
        raise HTTPException(404, "Compliment not found")
    return Done()


@admin.delete("/compliments/{compliment_id}", response_model=Done)
def delete_compliment(compliment_id: str) -> Done:
    if not compliments.delete(compliment_id):
        raise HTTPException(404, "Compliment not found")
    moderation.forget("compliment", compliment_id)
    return Done()
