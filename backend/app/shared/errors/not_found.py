from app.shared.errors.domain_error import DomainError


class NotFound(DomainError):
    """The meme, compliment, picture or sticker does not exist (or is not public)."""
