from typing import Protocol

from app.shared.models import Status, Submission


class Reviewable(Protocol):
    """A kind of submission, as the review sees it. The service module of each kind provides these
    three functions, so the review never has to know whether it handles a compliment or a meme."""

    def submission(self, item_id: str, /) -> Submission | None: ...
    def submissions(self) -> list[Submission]: ...
    def set_status(self, item_id: str, status: Status, text: str | None = None, /) -> bool: ...
