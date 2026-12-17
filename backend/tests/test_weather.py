import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.fog_engine import classify_visibility
from app.services.weather_service import find_station

client = TestClient(app)


@pytest.mark.parametrize(
    "visibility,expected",
    [
        (50, "CRITICAL"),
        (199, "CRITICAL"),
        (200, "HIGH"),
        (499, "HIGH"),
        (500, "MODERATE"),
        (999, "MODERATE"),
        (1000, "LOW"),
        (1999, "LOW"),
        (2000, "MINIMAL"),
        (10000, "MINIMAL"),
    ],
)
def test_visibility_classification(
    visibility,
    expected,
):
    result = classify_visibility(visibility)

    assert result["risk_level"] == expected


def test_missing_visibility():
    result = classify_visibility(None)

    assert result["risk_level"] == "UNKNOWN"


def test_fog_detection():
    result = classify_visibility(300, 45)

    assert result["fog_detected"] is True


def test_station_lookup():
    station = find_station("PUNE")

    assert station is not None
    assert station["city"] == "Pune"


def test_invalid_station():
    assert find_station("INVALID") is None


def test_weather_simulation():
    response = client.get("/api/weather/simulation/PUNE")

    assert response.status_code == 200
    assert response.json()["is_live"] is False
    assert response.json()["visibility_meters"] == 350


def test_critical_weather():
    response = client.get("/api/weather/simulation/NDLS?visibility=100")

    assert response.status_code == 200

    assert response.json()["fog_analysis"]["risk_level"] == "CRITICAL"


def test_clear_weather():
    response = client.get("/api/weather/simulation/CSMT?visibility=5000")

    assert response.status_code == 200

    assert response.json()["fog_analysis"]["risk_level"] == "MINIMAL"


def test_visibility_api():
    response = client.get("/api/weather/visibility/analyze?visibility=450")

    assert response.status_code == 200

    assert response.json()["analysis"]["risk_level"] == "HIGH"


def test_invalid_visibility():
    response = client.get("/api/weather/visibility/analyze?visibility=-10")

    assert response.status_code == 422


def test_invalid_weather_station():
    response = client.get("/api/weather/simulation/INVALID")

    assert response.status_code == 404
