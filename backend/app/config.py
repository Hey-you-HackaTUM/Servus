from datetime import datetime
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

REPO_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Configuration from environment variables or backend/.env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Hey you API"
    # Allowed frontend origins (Vite dev server)
    cors_origins: list[str] = ["http://localhost:5173"]
    # NoSQL database (Valkey, speaks the Redis protocol).
    # "memory://" keeps everything in this process: handy for development without a server.
    valkey_url: str = "redis://127.0.0.1:6379/0"
    # Uploaded images. Must survive deployments.
    data_dir: Path = REPO_ROOT / "data"
    # Built frontend (npm run build), served by app.public and app.admin
    frontend_dist: Path = REPO_ROOT / "frontend" / "dist"
    # Public address of the citizen pages. Every sticker QR code points to <public_url>/<code>.
    public_url: str = "http://localhost:5173"
    # AI check of submissions (Claude). Without a key, a person reviews everything.
    anthropic_api_key: str = ""
    moderation_model: str = "claude-sonnet-5-5"
    # Runs the background checks in this process. Off for test runs during a deployment.
    moderation_worker: bool = True
    # The coffee chart starts counting here (one bar per hour until event_end)
    event_start: datetime = datetime.fromisoformat("2026-11-27T18:00:00+01:00")
    event_end: datetime = datetime.fromisoformat("2026-11-29T14:00:00+01:00")


settings = Settings()
