from fastapi import APIRouter, HTTPException

from app.services.monitoring_service import (
    get_monitoring_status,
    run_monitoring_cycle,
    set_monitoring,
)

router = APIRouter(
    prefix="/api/monitoring",
    tags=["Journey Monitoring"],
)


@router.get("/status")
def monitoring_status():
    return get_monitoring_status()


@router.post("/run")
def run_monitoring():
    return run_monitoring_cycle()


@router.patch("/{journey_id}/enable")
def enable_monitoring(journey_id: str):
    success = set_monitoring(
        journey_id,
        True,
    )

    if not success:
        raise HTTPException(
            status_code=404,
            detail="Journey not found.",
        )

    return {
        "success": True,
        "journey_id": journey_id,
        "monitoring_enabled": True,
    }


@router.patch("/{journey_id}/disable")
def disable_monitoring(journey_id: str):
    success = set_monitoring(
        journey_id,
        False,
    )

    if not success:
        raise HTTPException(
            status_code=404,
            detail="Journey not found.",
        )

    return {
        "success": True,
        "journey_id": journey_id,
        "monitoring_enabled": False,
    }
