"""Shapes that several parts of the API share."""

from pydantic import BaseModel

from app.shared.models import Status

MAX_TITLE = 60


class Accepted(BaseModel):
    """A submission was stored and waits for review."""

    status: Status


class Done(BaseModel):
    ok: bool = True
