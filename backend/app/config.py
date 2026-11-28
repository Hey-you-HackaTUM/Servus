from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuration from environment variables or backend/.env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Hey you API"
    # Allowed frontend origins (Vite dev server)
    cors_origins: list[str] = ["http://localhost:5173"]


settings = Settings()
