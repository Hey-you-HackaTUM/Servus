from app.shared.errors.domain_error import DomainError


class CodeTaken(DomainError):
    """The wished-for sticker code exists already or is reserved."""
