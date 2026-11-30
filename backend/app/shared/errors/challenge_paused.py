from app.shared.errors.domain_error import DomainError


class ChallengePaused(DomainError):
    """The challenge takes no input at the moment."""
