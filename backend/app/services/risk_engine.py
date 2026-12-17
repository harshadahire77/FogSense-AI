from datetime import datetime

from app.schemas.risk import RiskRequest
from app.services.confidence_engine import calculate_confidence
from app.services.train_service import get_train_status
from app.services.transfer_engine import calculate_transfer_time


def classify_risk(buffer_minutes: int) -> dict:
    if buffer_minutes < 0:
        return {
            "level": "CRITICAL",
            "color": "red",
            "message": "You are likely to miss your connection.",
        }

    if buffer_minutes < 15:
        return {
            "level": "HIGH",
            "color": "orange",
            "message": "Very little transfer time remaining.",
        }

    if buffer_minutes <= 30:
        return {
            "level": "MODERATE",
            "color": "yellow",
            "message": "Monitor your train status closely.",
        }

    return {
        "level": "LOW",
        "color": "green",
        "message": "Current estimates allow sufficient transfer time.",
    }


def calculate_connection_risk(
    request: RiskRequest,
) -> dict:
    first_train = get_train_status(
        request.first_train,
        request.journey_date,
    )

    second_date = request.second_train_date or request.journey_date

    second_train = get_train_status(
        request.second_train,
        second_date,
    )

    if first_train is None:
        raise ValueError("First train not found.")

    if second_train is None:
        raise ValueError("Second train not found.")

    if first_train["train_number"] == second_train["train_number"]:
        raise ValueError("Select two different trains.")

    if first_train["destination"] != second_train["source"]:
        raise ValueError(
            "The first train destination must match the second train source."
        )

    scheduled_arrival = datetime.fromisoformat(first_train["scheduled_arrival"])

    scheduled_departure = datetime.fromisoformat(second_train["scheduled_departure"])

    if scheduled_departure <= scheduled_arrival:
        raise ValueError(
            "Connecting train must be scheduled after "
            "the first train arrives. Check the journey dates."
        )

    transfer = calculate_transfer_time(
        arrival_platform=first_train["arrival_platform"],
        departure_platform=second_train["departure_platform"],
        luggage=request.luggage,
        elderly=request.elderly,
        wheelchair=request.wheelchair,
        custom_transfer_minutes=request.custom_transfer_minutes,
    )

    confidence = calculate_confidence(
        first_train["last_update_minutes"],
        second_train["last_update_minutes"],
    )

    if (
        first_train["expected_arrival"] is None
        or second_train["expected_departure"] is None
    ):
        return {
            "success": True,
            "data_source": "simulation",
            "first_train": first_train,
            "second_train": second_train,
            "transfer": transfer,
            "confidence": confidence,
            "available_minutes": None,
            "buffer_minutes": None,
            "risk": {
                "level": "UNKNOWN",
                "color": "gray",
                "message": "Insufficient train status information.",
            },
            "alert_required": True,
            "recommendation": ("Verify the latest train status manually."),
        }

    expected_arrival = datetime.fromisoformat(first_train["expected_arrival"])

    expected_departure = datetime.fromisoformat(second_train["expected_departure"])

    available_minutes = int(
        (expected_departure - expected_arrival).total_seconds() // 60
    )

    required_minutes = transfer["required_minutes"]

    buffer_minutes = available_minutes - required_minutes

    risk = classify_risk(buffer_minutes)

    alert_required = risk["level"] in {"HIGH", "CRITICAL"} or confidence["is_stale"]

    if risk["level"] == "CRITICAL":
        recommendation = "Search for alternative connecting trains."

    elif risk["level"] == "HIGH":
        recommendation = "Prepare a backup journey and verify train status."

    elif risk["level"] == "MODERATE":
        recommendation = "Monitor delays and platform announcements."

    else:
        recommendation = "Continue monitoring your journey."

    if confidence["is_stale"]:
        recommendation += (
            " Warning: train information is outdated. Verify the latest status."
        )

    return {
        "success": True,
        "data_source": "simulation",
        "first_train": first_train,
        "second_train": second_train,
        "transfer_station": first_train["destination"],
        "available_minutes": available_minutes,
        "required_transfer_minutes": required_minutes,
        "buffer_minutes": buffer_minutes,
        "transfer": transfer,
        "confidence": confidence,
        "risk": risk,
        "alert_required": alert_required,
        "recommendation": recommendation,
    }
