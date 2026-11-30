"""Shapes that several parts of the API share."""

from typing import Literal

from pydantic import BaseModel

Status = Literal["pending", "approved", "rejected"]

MAX_TITLE = 60


def one_line(value: str) -> str:
    return " ".join(value.split())


class Accepted(BaseModel):
    """A submission was stored and waits for review."""

    status: Status


class Done(BaseModel):
    ok: bool = True
