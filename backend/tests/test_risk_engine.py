from datetime import date

import pytest

from app.schemas.risk import RiskRequest
from app.services.confidence_engine import calculate_confidence
from app.services.risk_engine import (
    calculate_connection_risk,
    classify_risk,
)
from app.services.transfer_engine import calculate_transfer_time


def test_critical_connection():
    request = RiskRequest(
        first_train="FS101",
        second_train="FS102",
        journey_date=date(2026, 12, 17),
    )

    result = calculate_connection_risk(request)

    assert result["risk"]["level"] == "CRITICAL"
    assert result["available_minutes"] == 5
    assert result["required_transfer_minutes"] == 17
    assert result["buffer_minutes"] == -12
    assert result["alert_required"] is True


def test_low_risk_connection():
    request = RiskRequest(
        first_train="FS101",
        second_train="FS103",
        journey_date=date(2026, 12, 17),
    )

    result = calculate_connection_risk(request)

    assert result["risk"]["level"] == "LOW"
    assert result["buffer_minutes"] == 122
    assert result["alert_required"] is False


def test_unknown_train_status():
    request = RiskRequest(
        first_train="FS106",
        second_train="FS108",
        journey_date=date(2026, 12, 17),
    )

    result = calculate_connection_risk(request)

    assert result["risk"]["level"] == "UNKNOWN"
    assert result["alert_required"] is True


def test_invalid_train():
    request = RiskRequest(
        first_train="INVALID",
        second_train="FS102",
        journey_date=date(2026, 12, 17),
    )

    with pytest.raises(ValueError):
        calculate_connection_risk(request)


def test_invalid_connection():
    request = RiskRequest(
        first_train="FS101",
        second_train="FS107",
        journey_date=date(2026, 12, 17),
    )

    with pytest.raises(ValueError):
        calculate_connection_risk(request)


def test_platform_transfer():
    result = calculate_transfer_time(
        arrival_platform=5,
        departure_platform=12,
    )

    assert result["required_minutes"] == 17


def test_accessibility_transfer():
    result = calculate_transfer_time(
        arrival_platform=5,
        departure_platform=12,
        luggage=True,
        elderly=True,
        wheelchair=True,
    )

    assert result["required_minutes"] == 39


def test_custom_transfer():
    result = calculate_transfer_time(
        arrival_platform=5,
        departure_platform=12,
        custom_transfer_minutes=25,
    )

    assert result["required_minutes"] == 25


def test_high_confidence():
    result = calculate_confidence(3, 2)

    assert result["level"] == "HIGH"
    assert result["is_stale"] is False


def test_stale_data():
    result = calculate_confidence(25, 3)

    assert result["level"] == "LOW"
    assert result["is_stale"] is True


def test_missing_data():
    result = calculate_confidence(None, 5)

    assert result["level"] == "UNKNOWN"
    assert result["is_stale"] is True


@pytest.mark.parametrize(
    "buffer,expected",
    [
        (-10, "CRITICAL"),
        (0, "HIGH"),
        (10, "HIGH"),
        (15, "MODERATE"),
        (30, "MODERATE"),
        (31, "LOW"),
    ],
)
def test_risk_classification(buffer, expected):
    assert classify_risk(buffer)["level"] == expected
