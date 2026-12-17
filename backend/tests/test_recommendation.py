from datetime import date

import pytest

from app.schemas.alternative import AlternativeRequest
from app.services.recommendation import (
    calculate_recommendation_score,
    find_alternative_trains,
)


def create_request(**overrides):
    data = {
        "first_train": "FS101",
        "second_train": "FS102",
        "journey_date": date(2026, 12, 17),
        "search_next_day": False,
    }

    data.update(overrides)

    return AlternativeRequest(**data)


def test_alternative_search():
    result = find_alternative_trains(create_request())

    assert result["success"] is True
    assert result["total_alternatives"] == 2


def test_best_alternative():
    result = find_alternative_trains(create_request())

    assert result["recommended_train"]["train_number"] == "FS103"
    assert result["recommended_train"]["recommended"] is True


def test_original_connection_critical():
    result = find_alternative_trains(create_request())

    assert result["original_connection"]["risk"]["level"] == "CRITICAL"


def test_expected_waiting_time():
    result = find_alternative_trains(create_request())

    assert result["recommended_train"]["waiting_minutes"] == 135
    assert result["recommended_train"]["buffer_minutes"] == 122


def test_invalid_train():
    request = create_request(first_train="INVALID")

    with pytest.raises(ValueError):
        find_alternative_trains(request)


def test_invalid_connection():
    request = create_request(second_train="FS107")

    with pytest.raises(ValueError):
        find_alternative_trains(request)


def test_no_feasible_alternative():
    request = create_request(
        custom_transfer_minutes=180,
        minimum_buffer_minutes=120,
    )

    result = find_alternative_trains(request)

    assert result["total_alternatives"] == 0
    assert result["recommended_train"] is None


def test_stale_data():
    request = create_request(
        first_train="FS105",
        second_train="FS103",
    )

    result = find_alternative_trains(request)

    assert result["recommended_train"] is None
    assert len(result["requires_verification"]) > 0


def test_recommendation_score():
    score = calculate_recommendation_score(
        waiting_minutes=60,
        buffer_minutes=45,
        confidence_score=95,
    )

    assert 0 <= score <= 100


def test_max_results():
    request = create_request(max_results=1)

    result = find_alternative_trains(request)

    assert len(result["alternatives"]) == 1
