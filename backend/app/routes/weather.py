from fastapi import APIRouter, HTTPException, Query

from app.services.fog_engine import classify_visibility
from app.services.weather_service import (
    find_station,
    get_station_weather,
    simulate_weather,
)

router = APIRouter(
    prefix="/api/weather",
    tags=["Weather Intelligence"],
)


@router.get("/visibility/analyze")
def analyze_visibility(
    visibility: float = Query(
        ge=0,
        le=100000,
    ),
    weather_code: int | None = Query(
        default=None,
        ge=0,
        le=99,
    ),
):
    return {
        "success": True,
        "analysis": classify_visibility(
            visibility,
            weather_code,
        ),
    }


@router.get("/simulation/{station_code}")
def simulated_weather(
    station_code: str,
    visibility: float = Query(
        default=350,
        ge=0,
        le=100000,
    ),
):
    station = find_station(station_code)

    if station is None:
        raise HTTPException(
            status_code=404,
            detail="Station not found.",
        )

    return simulate_weather(
        station,
        visibility,
    )


@router.get("/{station_code}")
async def station_weather(
    station_code: str,
    simulation: bool = False,
):
    try:
        result = await get_station_weather(
            station_code,
            simulation,
        )

        if not result["success"]:
            raise HTTPException(
                status_code=503,
                detail=result["message"],
            )

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error
