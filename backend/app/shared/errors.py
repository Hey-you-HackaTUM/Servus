"""What can go wrong in a use case.

Services raise these; app/infrastructure/error_handlers.py turns them into HTTP answers. The message is shown
to the person using the page, so it is written for them.
"""


class DomainError(Exception):
    """Base class of all errors a service raises on purpose."""


class NotFound(DomainError):
    """The meme, compliment, picture or sticker does not exist (or is not public)."""


class ChallengePaused(DomainError):
    """The challenge takes no input at the moment."""


class UploadsClosed(DomainError):
    """Visitors may not upload to this challenge."""


class QueueFull(DomainError):
    """Too many submissions are waiting for review."""


class CodeTaken(DomainError):
    """The wished-for sticker code exists already or is reserved."""
