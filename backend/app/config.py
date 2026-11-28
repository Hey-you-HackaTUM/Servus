from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

REPO_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Configuration from environment variables or backend/.env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Hey you API"
    # Allowed frontend origins (Vite dev server)
    cors_origins: list[str] = ["http://localhost:5173"]
    # SQLite file with submissions, counters and stickers, created on first use
    db_path: Path = REPO_ROOT / "data" / "heyyou.db"
    # Built frontend (npm run build), served by app.public and app.admin
    frontend_dist: Path = REPO_ROOT / "frontend" / "dist"
    # Public address of the citizen pages. Every sticker QR code points to <public_url>/<code>.
    public_url: str = "http://localhost:5173"


settings = Settings()
