from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

# ==================================================
# BASE DIRECTORY
# ==================================================

BASE_DIR = Path(__file__).resolve().parent.parent


# ==================================================
# APPLICATION SETTINGS
# ==================================================


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8-sig",
        extra="ignore",
        case_sensitive=True,
    )

    # ==============================================
    # APPLICATION CONFIGURATION
    # ==============================================

    APP_NAME: str = "FogSense AI"
    APP_VERSION: str = "1.0.0"
    APP_ENV: str = "development"
    DEBUG: bool = False

    # ==============================================
    # SERVER CONFIGURATION
    # ==============================================

    HOST: str = "127.0.0.1"

    PORT: int = Field(
        default=8000,
        ge=1,
        le=65535,
    )

    # ==============================================
    # FRONTEND CONFIGURATION
    # ==============================================

    FRONTEND_URL: str = "http://localhost:5173"

    # ==============================================
    # DATABASE CONFIGURATION
    # ==============================================

    DATABASE_MODE: Literal[
        "sqlite",
        "dynamodb",
    ] = "sqlite"

    DATABASE_PATH: str = "data/fogsense.db"

    # ==============================================
    # RAILWAY DATA CONFIGURATION
    # ==============================================

    RAILWAY_MODE: Literal[
        "simulation",
        "live",
    ] = "simulation"

    RAILWAY_API_KEY: str = ""
    RAILWAY_API_URL: str = ""

    # ==============================================
    # WEATHER CONFIGURATION
    # ==============================================

    WEATHER_API_URL: str = "https://api.open-meteo.com/v1/forecast"

    # ==============================================
    # AWS CONFIGURATION
    # ==============================================

    AWS_ENABLED: bool = False

    AWS_REGION: str = "ap-south-1"

    DYNAMODB_JOURNEYS_TABLE: str = "FogSense-Journeys"

    DYNAMODB_ALERTS_TABLE: str = "FogSense-Alerts"

    DYNAMODB_RISK_TABLE: str = "FogSense-RiskHistory"

    SNS_TOPIC_ARN: str = ""

    # ==============================================
    # AGENTIC AI CONFIGURATION
    # ==============================================

    AI_ENABLED: bool = False

    OLLAMA_BASE_URL: str = "http://localhost:11434"

    OLLAMA_MODEL: str = "qwen3:4b"

    # ==============================================
    # MACHINE LEARNING CONFIGURATION
    # ==============================================

    ML_ENABLED: bool = False

    # ==============================================
    # AUTOMATIC MONITORING CONFIGURATION
    # ==============================================

    MONITORING_ENABLED: bool = True

    MONITOR_INTERVAL_MINUTES: int = Field(
        default=5,
        ge=1,
        le=1440,
    )

    # ==============================================
    # RISK ENGINE CONFIGURATION
    # ==============================================

    STALE_DATA_MINUTES: int = Field(
        default=15,
        ge=1,
    )

    DEFAULT_TRANSFER_MINUTES: int = Field(
        default=10,
        ge=0,
        le=180,
    )

    # ==============================================
    # DATABASE FILE LOCATION
    # ==============================================

    @property
    def database_file(self) -> Path:
        return BASE_DIR / self.DATABASE_PATH


# ==================================================
# SETTINGS INSTANCE
# ==================================================


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
