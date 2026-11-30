import redis
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.infrastructure.database import client

router = APIRouter(tags=["health"])


class Health(BaseModel):
    status: str


@router.get("/health", response_model=Health)
@router.head("/health", include_in_schema=False)  # many uptime monitors use HEAD
def health() -> Health:
    """OK only if the database answers too. Deployments rely on this."""
    try:
        client().ping()
    except redis.RedisError as error:
        raise HTTPException(503, "Database unreachable") from error
    return Health(status="ok")
