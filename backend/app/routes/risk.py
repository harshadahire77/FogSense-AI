from fastapi import APIRouter, HTTPException, Query

from app.schemas.risk import RiskRequest
from app.services.confidence_engine import calculate_confidence
from app.services.risk_engine import calculate_connection_risk
from app.services.transfer_engine import calculate_transfer_time

router = APIRouter(
    prefix="/api",
    tags=["Risk Intelligence"],
)


@router.post("/risk/calculate")
def calculate_risk(request: RiskRequest):
    try:
        return calculate_connection_risk(request)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error


@router.get("/risk/transfer")
def transfer_time(
    arrival_platform: int = Query(ge=1, le=100),
    departure_platform: int = Query(ge=1, le=100),
    luggage: bool = False,
    elderly: bool = False,
    wheelchair: bool = False,
):
    return calculate_transfer_time(
        arrival_platform=arrival_platform,
        departure_platform=departure_platform,
        luggage=luggage,
        elderly=elderly,
        wheelchair=wheelchair,
    )


@router.get("/risk/confidence")
def data_confidence(
    first_update: int = Query(ge=0),
    second_update: int = Query(ge=0),
):
    return calculate_confidence(
        first_update,
        second_update,
    )
