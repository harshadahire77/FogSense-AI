import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.database.sqlite import database_health
from app.main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    test_database = tmp_path / "test_fogsense.db"

    monkeypatch.setattr(
        settings,
        "DATABASE_PATH",
        str(test_database),
    )

    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def journey_data():
    return {
        "first_train": "FS101",
        "second_train": "FS102",
        "journey_date": "2026-12-17",
        "luggage": False,
        "elderly": False,
        "wheelchair": False,
        "monitoring_enabled": True,
    }


def test_database_health(client):
    assert database_health() is True


def test_create_journey(client, journey_data):
    response = client.post(
        "/api/journeys",
        json=journey_data,
    )

    assert response.status_code == 201

    result = response.json()

    assert result["success"] is True
    assert result["journey"]["id"].startswith("FS-")
    assert result["journey"]["risk_level"] == "CRITICAL"


def test_list_journeys(client, journey_data):
    client.post("/api/journeys", json=journey_data)

    response = client.get("/api/journeys")

    assert response.status_code == 200
    assert response.json()["count"] == 1


def test_get_journey(client, journey_data):
    created = client.post(
        "/api/journeys",
        json=journey_data,
    ).json()

    journey_id = created["journey"]["id"]

    response = client.get(f"/api/journeys/{journey_id}")

    assert response.status_code == 200
    assert response.json()["journey"]["id"] == journey_id


def test_update_journey(client, journey_data):
    created = client.post(
        "/api/journeys",
        json=journey_data,
    ).json()

    journey_id = created["journey"]["id"]

    journey_data["second_train"] = "FS103"

    response = client.put(
        f"/api/journeys/{journey_id}",
        json=journey_data,
    )

    assert response.status_code == 200
    assert response.json()["journey"]["risk_level"] == "LOW"


def test_delete_journey(client, journey_data):
    created = client.post(
        "/api/journeys",
        json=journey_data,
    ).json()

    journey_id = created["journey"]["id"]

    response = client.delete(f"/api/journeys/{journey_id}")

    assert response.status_code == 200

    result = client.get(f"/api/journeys/{journey_id}")

    assert result.status_code == 404


def test_invalid_journey(client):
    response = client.get("/api/journeys/INVALID")

    assert response.status_code == 404


def test_refresh_journey(client, journey_data):
    created = client.post(
        "/api/journeys",
        json=journey_data,
    ).json()

    journey_id = created["journey"]["id"]

    response = client.post(f"/api/journeys/{journey_id}/refresh")

    assert response.status_code == 200
    assert response.json()["current_risk"] == "CRITICAL"


def test_journey_history(client, journey_data):
    created = client.post(
        "/api/journeys",
        json=journey_data,
    ).json()

    journey_id = created["journey"]["id"]

    client.post(f"/api/journeys/{journey_id}/refresh")

    response = client.get(f"/api/journeys/{journey_id}/history")

    assert response.status_code == 200
    assert response.json()["count"] == 2


def test_journey_alternatives(client, journey_data):
    created = client.post(
        "/api/journeys",
        json=journey_data,
    ).json()

    journey_id = created["journey"]["id"]

    response = client.get(f"/api/journeys/{journey_id}/alternatives")

    assert response.status_code == 200

    assert response.json()["recommended_train"]["train_number"] == "FS103"
