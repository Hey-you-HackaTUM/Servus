"""Turns the errors a service raises into HTTP answers, in the shape FastAPI uses for its own errors."""

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.shared.errors import ChallengePaused, CodeTaken, DomainError, NotFound, QueueFull, UploadsClosed

STATUS_CODES: dict[type[Exception], int] = {
    NotFound: 404,
    UploadsClosed: 403,
    ChallengePaused: 409,
    CodeTaken: 409,
    QueueFull: 503,
}


def _answer(_: Request, error: Exception) -> JSONResponse:
    return JSONResponse({"detail": str(error)}, status_code=STATUS_CODES[type(error)])


def install_error_handlers(app: FastAPI) -> None:
    """Every app needs this: without it a service error would become a 500."""
    app.add_exception_handler(DomainError, _answer)
