"""Shapes that several parts of the API share."""

from app.shared.schemas.accepted import Accepted
from app.shared.schemas.done import Done
from app.shared.schemas.limits import MAX_TITLE

__all__ = [
    "MAX_TITLE",
    "Accepted",
    "Done",
]
