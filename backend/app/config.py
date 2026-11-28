from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    """Configuration from environment variables or backend/.env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Hey you API"
    # Allowed frontend origins (Vite dev server)
    cors_origins: list[str] = ["http://localhost:5173"]
    # SQLite database, created on first use
    db_path: Path = BACKEND_DIR / "data" / "heyyou.db"
    # Where phones open the citizen pages. Every QR code points to <public_url>/s/<tag>.
    public_url: str = "http://localhost:5173"


settings = Settings()
