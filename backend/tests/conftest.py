import os

import pytest

from app.api import rate_limit
from app.config import settings
from app.repositories import db


@pytest.fixture(autouse=True)
def fresh_state(tmp_path, monkeypatch):
    """Every test gets an empty in-memory database and its own upload folder."""
    # TEST_VALKEY_URL runs the tests against a real server. Its data is WIPED before each test.
    monkeypatch.setattr(settings, "valkey_url", os.environ.get("TEST_VALKEY_URL", "memory://"))
    monkeypatch.setattr(settings, "data_dir", tmp_path / "data")
    monkeypatch.setattr(settings, "public_url", "https://example.org")
    monkeypatch.setattr(settings, "anthropic_api_key", "")  # tests never call the real service
    db.client().flushall()
    rate_limit.reset()
