import logging
from contextlib import asynccontextmanager
from datetime import UTC, datetime

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes.alternatives import router as alternatives_router
from app.routes.risk import router as risk_router
from app.routes.trains import router as trains_router

# ==================================================
# LOGGING
# ==================================================

logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)

logger = logging.getLogger("fogsense")


# ==================================================
# APPLICATION LIFECYCLE
# ==================================================


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting FogSense AI")

    logger.info("Version: %s", settings.APP_VERSION)
    logger.info("Environment: %s", settings.APP_ENV)
    logger.info("Railway Mode: %s", settings.RAILWAY_MODE)
    logger.info("Database Mode: %s", settings.DATABASE_MODE)

    if settings.DATABASE_MODE == "sqlite":
        settings.database_file.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

    logger.info("FogSense AI backend started successfully")

    yield

    logger.info("FogSense AI backend stopped")


# ==================================================
# FASTAPI INITIALIZATION
# ==================================================

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "Intelligent Railway Connection Risk Prediction "
        "and Alternative Journey Recommendation System."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)


# ==================================================
# CORS CONFIGURATION
# ==================================================

allowed_origins = [
    settings.FRONTEND_URL,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(set(allowed_origins)),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
)


# ==================================================
# ROOT ENDPOINT
# ==================================================


@app.get("/", tags=["System"])
def root():
    return {
        "project": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "team": "Aethrix",
        "status": "running",
        "message": "Welcome to FogSense AI",
        "documentation": "/docs",
        "health": "/health",
    }


# ==================================================
# HEALTH CHECK
# ==================================================


@app.get("/health", tags=["System"])
def health_check():
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "timestamp": datetime.now(UTC).isoformat(),
        "environment": settings.APP_ENV,
    }


# ==================================================
# CONFIGURATION STATUS
# ==================================================


@app.get("/api/status", tags=["System"])
def system_status():
    return {
        "application": settings.APP_NAME,
        "railway_mode": settings.RAILWAY_MODE,
        "database_mode": settings.DATABASE_MODE,
        "configuration": {
            "aws_enabled": settings.AWS_ENABLED,
            "ai_enabled": settings.AI_ENABLED,
            "ml_enabled": settings.ML_ENABLED,
        },
        "monitoring": {
            "interval_minutes": (settings.MONITOR_INTERVAL_MINUTES),
            "stale_data_minutes": (settings.STALE_DATA_MINUTES),
            "default_transfer_minutes": (settings.DEFAULT_TRANSFER_MINUTES),
        },
    }


# ==================================================
# PROJECT INFORMATION
# ==================================================


@app.get("/api/info", tags=["System"])
def project_info():
    return {
        "name": "FogSense AI",
        "tagline": "Predict Delays. Protect Connections.",
        "team": "Aethrix",
        "hackathon": "Winter Hacks 2026",
        "problem_statement": "Fog Mode",
        "planned_features": [
            "Train Journey Monitoring",
            "Connection Risk Assessment",
            "Data Confidence Analysis",
            "Alternative Train Recommendation",
            "Weather Integration",
            "Machine Learning",
            "Agentic AI",
            "Intelligent Notifications",
        ],
    }


# ==================================================
# RAILWAY ROUTES
# ==================================================

app.include_router(trains_router)

# ==================================================
# RISK INTELLIGENCE ROUTES
# ==================================================

app.include_router(risk_router)

# ==================================================
# RAILWAY ROUTES
# ==================================================

app.include_router(trains_router)


# ==================================================
# RISK INTELLIGENCE ROUTES
# ==================================================

app.include_router(risk_router)


# ==================================================
# ALTERNATIVE RECOMMENDATION ROUTES
# ==================================================

app.include_router(alternatives_router)
