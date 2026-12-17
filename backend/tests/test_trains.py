from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_check():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_all_stations():
    response = client.get("/api/stations")

    assert response.status_code == 200
    assert response.json()["count"] == 12


def test_station_search():
    response = client.get("/api/stations/search?q=Pune")

    assert response.status_code == 200
    assert response.json()["count"] >= 1


def test_all_trains():
    response = client.get("/api/trains")

    assert response.status_code == 200
    assert response.json()["count"] == 16


def test_train_details():
    response = client.get("/api/trains/FS101")

    assert response.status_code == 200
    assert response.json()["data"]["train_number"] == "FS101"


def test_invalid_train():
    response = client.get("/api/trains/INVALID")

    assert response.status_code == 404


def test_train_search():
    response = client.get("/api/trains/search?q=Deccan")

    assert response.status_code == 200
    assert response.json()["count"] >= 1


def test_trains_between_stations():
    response = client.get(
        "/api/trains/between",
        params={
            "source": "CSMT",
            "destination": "NDLS",
        },
    )

    assert response.status_code == 200
    assert response.json()["count"] == 3


def test_delayed_train():
    response = client.get("/api/trains/FS101/status")

    assert response.status_code == 200
    assert response.json()["data"]["delay_minutes"] == 25


def test_unknown_train_status():
    response = client.get("/api/trains/FS108/status")

    assert response.status_code == 200
    assert response.json()["data"]["status"] == "UNKNOWN"
