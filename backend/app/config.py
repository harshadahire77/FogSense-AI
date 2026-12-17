from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8-sig",
        extra="ignore",
        case_sensitive=True,
    )

    # Application
    APP_NAME: str = "FogSense AI"
    APP_VERSION: str = "1.0.0"
    APP_ENV: str = "development"
    DEBUG: bool = False

    # Server
    HOST: str = "127.0.0.1"
    PORT: int = Field(default=8000, ge=1, le=65535)

    # Frontend
    FRONTEND_URL: str = "http://localhost:5173"

    # Database
    DATABASE_MODE: Literal["sqlite", "dynamodb"] = "sqlite"
    DATABASE_PATH: str = "data/fogsense.db"

    # Railway
    RAILWAY_MODE: Literal["simulation", "live"] = "simulation"
    RAILWAY_API_KEY: str = ""
    RAILWAY_API_URL: str = ""

    # Weather
    WEATHER_API_URL: str = "https://api.open-meteo.com/v1/forecast"

    # AWS
    AWS_ENABLED: bool = False
    AWS_REGION: str = "ap-south-1"

    DYNAMODB_JOURNEYS_TABLE: str = "FogSense-Journeys"
    DYNAMODB_ALERTS_TABLE: str = "FogSense-Alerts"
    DYNAMODB_RISK_TABLE: str = "FogSense-RiskHistory"

    SNS_TOPIC_ARN: str = ""

    # Agentic AI
    AI_ENABLED: bool = False
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "qwen3:4b"

    # Machine Learning
    ML_ENABLED: bool = False

    # Monitoring
    MONITOR_INTERVAL_MINUTES: int = Field(default=5, ge=1)
    STALE_DATA_MINUTES: int = Field(default=15, ge=1)
    DEFAULT_TRANSFER_MINUTES: int = Field(default=10, ge=0)

    @property
    def database_file(self) -> Path:
        return BASE_DIR / self.DATABASE_PATH


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
