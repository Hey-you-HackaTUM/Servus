import pytest
from fastapi.testclient import TestClient

from app.admin import app as admin_app
from app.infrastructure.error_handlers import STATUS_CODES
from app.main import app as dev_app
from app.public import app as public_app
from app.shared.errors import DomainError


def test_every_service_error_has_a_status_code() -> None:
    assert set(DomainError.__subclasses__()) == set(STATUS_CODES)


@pytest.mark.parametrize("app", [dev_app, public_app, admin_app], ids=["dev", "public", "admin"])
def test_every_app_answers_service_errors_like_fastapi_does(app) -> None:
    vote = {"winner_id": "seed-hack-demo", "loser_id": "nope", "voter_id": "device-0001"}
    response = TestClient(app).post("/api/memes/vote", json=vote)
    assert (response.status_code, response.json()) == (404, {"detail": "Meme not found"})
