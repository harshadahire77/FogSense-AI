from datetime import UTC, datetime

import httpx

from app.config import settings
from app.providers.simulation_provider import load_stations
from app.services.fog_engine import classify_visibility


def find_station(station_code: str) -> dict | None:
    station_code = station_code.strip().upper()

    for station in load_stations():
        if station["station_code"] == station_code:
            return station

    return None


def simulate_weather(
    station: dict,
    visibility: float = 350,
) -> dict:
    weather_code = 45 if visibility < 1000 else 0

    return {
        "success": True,
        "station": station,
        "data_source": "simulation",
        "is_live": False,
        "temperature_c": 12.5,
        "humidity_percent": 92,
        "wind_speed_kmh": 6.2,
        "visibility_meters": visibility,
        "weather_code": weather_code,
        "precipitation_mm": 0,
        "fog_analysis": classify_visibility(
            visibility,
            weather_code,
        ),
        "timestamp": datetime.now(UTC).isoformat(),
    }


async def get_station_weather(
    station_code: str,
    simulation: bool = False,
) -> dict:
    station = find_station(station_code)

    if station is None:
        raise ValueError("Station not found.")

    if simulation:
        return simulate_weather(station)

    params = {
        "latitude": station["latitude"],
        "longitude": station["longitude"],
        "current": (
            "temperature_2m,"
            "relative_humidity_2m,"
            "visibility,"
            "wind_speed_10m,"
            "weather_code,"
            "precipitation"
        ),
        "timezone": "Asia/Kolkata",
        "wind_speed_unit": "kmh",
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                settings.WEATHER_API_URL,
                params=params,
            )

            response.raise_for_status()

            data = response.json()

        current = data.get("current")

        if not isinstance(current, dict):
            raise TypeError("Weather information unavailable.")

        visibility = current.get("visibility")
        weather_code = current.get("weather_code")

        return {
            "success": True,
            "station": station,
            "data_source": "Open-Meteo",
            "is_live": True,
            "temperature_c": current.get("temperature_2m"),
            "humidity_percent": current.get("relative_humidity_2m"),
            "wind_speed_kmh": current.get("wind_speed_10m"),
            "visibility_meters": visibility,
            "weather_code": weather_code,
            "precipitation_mm": current.get("precipitation"),
            "fog_analysis": classify_visibility(
                visibility,
                weather_code,
            ),
            "weather_time": current.get("time"),
            "timezone": data.get("timezone"),
            "timestamp": datetime.now(UTC).isoformat(),
        }

    except (httpx.HTTPError, ValueError, TypeError, AttributeError):
        return {
            "success": False,
            "station": station,
            "data_source": "unavailable",
            "is_live": False,
            "fog_analysis": classify_visibility(None),
            "message": (
                "Weather provider unavailable. Use simulation mode for demonstration."
            ),
        }
