import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.services.monitoring_service import get_alert_details


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(
        settings,
        "DATABASE_PATH",
        str(tmp_path / "monitoring_test.db"),
    )

    monkeypatch.setattr(
        settings,
        "MONITORING_ENABLED",
        False,
    )

    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def journey_id(client):
    response = client.post(
        "/api/journeys",
        json={
            "first_train": "FS101",
            "second_train": "FS102",
            "journey_date": "2026-12-17",
            "monitoring_enabled": True,
        },
    )

    assert response.status_code == 201
    return response.json()["journey"]["id"]


def test_monitoring_status(client):
    response = client.get("/api/monitoring/status")
    assert response.status_code == 200
    assert response.json()["active_journeys"] == 0


def test_monitoring_cycle(client, journey_id):
    response = client.post("/api/monitoring/run")
    assert response.status_code == 200
    assert response.json()["processed_journeys"] == 1
    assert response.json()["errors"] == 0


def test_critical_notification(client, journey_id):
    client.post("/api/monitoring/run")
    response = client.get("/api/notifications")
    assert response.json()["count"] == 1

    alert = response.json()["notifications"][0]
    assert alert["alert_type"] == "CONNECTION_CRITICAL"


def test_duplicate_prevention(client, journey_id):
    for _ in range(3):
        client.post("/api/monitoring/run")

    response = client.get("/api/notifications")
    assert response.json()["count"] == 1


def test_unread_count(client, journey_id):
    client.post("/api/monitoring/run")
    response = client.get("/api/notifications/unread-count")
    assert response.json()["unread_count"] == 1


def test_mark_all_read(client, journey_id):
    client.post("/api/monitoring/run")
    client.patch("/api/notifications/read-all")

    response = client.get("/api/notifications/unread-count")
    assert response.json()["unread_count"] == 0


def test_disable_monitoring(client, journey_id):
    response = client.patch(f"/api/monitoring/{journey_id}/disable")
    assert response.status_code == 200

    result = client.post("/api/monitoring/run")
    assert result.json()["processed_journeys"] == 0


def test_enable_monitoring(client, journey_id):
    client.patch(f"/api/monitoring/{journey_id}/disable")

    response = client.patch(f"/api/monitoring/{journey_id}/enable")

    assert response.status_code == 200
    assert response.json()["monitoring_enabled"] is True


def test_invalid_journey(client):
    response = client.patch("/api/monitoring/INVALID/enable")
    assert response.status_code == 404


def test_connection_recovery():
    alerts = get_alert_details(
        previous_risk="CRITICAL",
        current_risk="LOW",
        previous_stale=False,
        current_stale=False,
    )

    assert alerts[0]["type"] == "CONNECTION_RECOVERED"


def test_stale_warning():
    alerts = get_alert_details(
        previous_risk="LOW",
        current_risk="LOW",
        previous_stale=False,
        current_stale=True,
    )

    assert alerts[0]["type"] == "STALE_DATA"


def test_no_duplicate_alert():
    alerts = get_alert_details(
        previous_risk="CRITICAL",
        current_risk="CRITICAL",
        previous_stale=False,
        current_stale=False,
    )

    assert alerts == []


def test_alternative_in_notification(client, journey_id):
    client.post("/api/monitoring/run")

    response = client.get("/api/notifications")
    notification = response.json()["notifications"][0]

    assert notification["alternative_train"]["train_number"] == "FS103"
