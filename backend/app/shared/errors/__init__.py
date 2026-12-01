"""What can go wrong in a use case.

Services raise these; app/infrastructure/error_handlers.py turns them into HTTP answers. The message is shown
to the person using the page, so it is written for them.
"""

from app.shared.errors.challenge_paused import ChallengePaused
from app.shared.errors.code_taken import CodeTaken
from app.shared.errors.domain_error import DomainError
from app.shared.errors.not_found import NotFound
from app.shared.errors.queue_full import QueueFull
from app.shared.errors.uploads_closed import UploadsClosed

__all__ = [
    "ChallengePaused",
    "CodeTaken",
    "DomainError",
    "NotFound",
    "QueueFull",
    "UploadsClosed",
]
