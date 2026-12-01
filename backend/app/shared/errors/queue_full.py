from app.shared.errors.domain_error import DomainError


class QueueFull(DomainError):
    """Too many submissions are waiting for review."""
