from app.shared.errors.domain_error import DomainError


class UploadsClosed(DomainError):
    """Visitors may not upload to this challenge."""
