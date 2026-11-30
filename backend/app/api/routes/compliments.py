"""Compliment board: reading and sending for everyone; approving and deleting for the quest desk."""

from fastapi import APIRouter, Depends

from app.api.rate_limit import limit
from app.models.compliment import ComplimentRecord, ComplimentWall
from app.schemas.common import Accepted, Done
from app.schemas.compliments import AdminCompliment, ComplimentBoard, ComplimentText
from app.services import compliments, submissions

public = APIRouter(tags=["challenges"])
admin = APIRouter(prefix="/admin", tags=["admin"])


@public.get("/compliments", response_model=ComplimentBoard)
def get_compliments() -> ComplimentWall:
    return compliments.board()


@public.post(
    "/compliments",
    status_code=201,
    response_model=Accepted,
    dependencies=[Depends(limit("compliment", 30))],
)
def send_compliment(compliment: ComplimentText) -> Accepted:
    submissions.submit_compliment(compliment.text)
    return Accepted(status="pending")


@admin.get("/compliments", response_model=list[AdminCompliment])
def list_compliments() -> list[ComplimentRecord]:
    return compliments.all_for_admin()


@admin.post("/compliments/{compliment_id}/approve", response_model=Done)
def approve_compliment(compliment_id: str, body: ComplimentText) -> Done:
    submissions.approve_compliment(compliment_id, body.text)
    return Done()


@admin.delete("/compliments/{compliment_id}", response_model=Done)
def delete_compliment(compliment_id: str) -> Done:
    submissions.remove_compliment(compliment_id)
    return Done()
