import asyncio
import logging
from contextlib import asynccontextmanager, suppress
from datetime import UTC, datetime

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database.sqlite import database_health, initialize_database
from app.routes.alternatives import router as alternatives_router
from app.routes.journeys import router as journeys_router
from app.routes.monitoring import router as monitoring_router
from app.routes.notifications import router as notifications_router
from app.routes.prediction import router as prediction_router
from app.routes.risk import router as risk_router
from app.routes.trains import router as trains_router
from app.routes.weather import router as weather_router
from app.services.monitoring_service import monitoring_worker
from app.services.notification_service import initialize_notification_database
from app.routes.assistant import router as assistant_router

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
    logger.info("Starting FogSense AI Backend")

    monitoring_task = None

    if settings.DATABASE_MODE == "sqlite":
        initialize_database()

        if not database_health():
            raise RuntimeError("SQLite database initialization failed.")

        logger.info("SQLite database initialized successfully")

        initialize_notification_database()

        logger.info("Notification database initialized successfully")

        if settings.MONITORING_ENABLED:
            monitoring_task = asyncio.create_task(
                monitoring_worker(),
                name="fogsense-monitoring",
            )

            logger.info(
                "Monitoring interval: %s minutes",
                settings.MONITOR_INTERVAL_MINUTES,
            )

    app.state.monitoring_task = monitoring_task

    logger.info("FogSense AI backend started successfully")

    try:
        yield

    finally:
        if monitoring_task is not None:
            monitoring_task.cancel()

            with suppress(asyncio.CancelledError):
                await monitoring_task

        app.state.monitoring_task = None

        logger.info("FogSense AI backend stopped")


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


# ==================================================
# RISK INTELLIGENCE ROUTES
# ==================================================


# ==================================================
# RAILWAY ROUTES
# ==================================================


# ==================================================
# RISK INTELLIGENCE ROUTES
# ==================================================


# ==================================================
# ALTERNATIVE RECOMMENDATION ROUTES
# ==================================================


if settings.DATABASE_MODE == "sqlite":
    settings.database_file.parent.mkdir(
        parents=True,
        exist_ok=True,
    )


@app.get("/api/database/health", tags=["System"])
def database_status():
    connected = database_health() if settings.DATABASE_MODE == "sqlite" else False

    return {
        "success": connected,
        "database": settings.DATABASE_MODE,
        "connected": connected,
        "status": "connected" if connected else "unavailable",
    }


# API ROUTERS

app.include_router(trains_router)
app.include_router(risk_router)
app.include_router(alternatives_router)
app.include_router(assistant_router)

if settings.DATABASE_MODE == "sqlite":
    app.include_router(journeys_router)


# ==================================================
# PHASE 09 - MONITORING AND NOTIFICATIONS
# ==================================================

if settings.DATABASE_MODE == "sqlite":
    app.include_router(monitoring_router)
    app.include_router(notifications_router)


# ==================================================
# WEATHER INTELLIGENCE ROUTES
# ==================================================

app.include_router(weather_router)


# ==================================================
# MACHINE LEARNING INTELLIGENCE
# ==================================================

app.include_router(prediction_router)
