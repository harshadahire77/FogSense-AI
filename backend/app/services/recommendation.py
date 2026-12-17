from datetime import datetime, timedelta

from app.schemas.alternative import AlternativeRequest
from app.services.confidence_engine import calculate_confidence
from app.services.risk_engine import (
    calculate_connection_risk,
    classify_risk,
)
from app.services.train_service import (
    get_train_status,
    get_trains_between_stations,
)
from app.services.transfer_engine import calculate_transfer_time


def calculate_recommendation_score(
    waiting_minutes: int,
    buffer_minutes: int,
    confidence_score: int,
) -> float:
    waiting_score = max(
        0,
        100 - (waiting_minutes / 6),
    )

    buffer_score = min(
        100,
        max(0, buffer_minutes) * 3,
    )

    score = waiting_score * 0.45 + buffer_score * 0.30 + confidence_score * 0.25

    return round(score, 2)


def find_alternative_trains(
    request: AlternativeRequest,
) -> dict:
    original_risk = calculate_connection_risk(request)

    first_train = original_risk["first_train"]
    second_train = original_risk["second_train"]

    transfer_station = first_train["destination"]
    final_destination = second_train["destination"]

    original_date = request.second_train_date or request.journey_date

    result = {
        "success": True,
        "data_source": "simulation",
        "is_live": False,
        "transfer_station": transfer_station,
        "destination": final_destination,
        "original_connection": {
            "first_train": first_train["train_number"],
            "second_train": second_train["train_number"],
            "risk": original_risk["risk"],
            "buffer_minutes": original_risk["buffer_minutes"],
        },
        "total_alternatives": 0,
        "recommended_train": None,
        "alternatives": [],
        "requires_verification": [],
    }

    if first_train["expected_arrival"] is None:
        result["message"] = (
            "First train arrival is unknown. "
            "A reliable connection cannot be calculated."
        )
        return result

    first_arrival = datetime.fromisoformat(first_train["expected_arrival"])

    available_trains = get_trains_between_stations(
        transfer_station,
        final_destination,
    )

    search_dates = [original_date]

    if request.search_next_day:
        search_dates.append(original_date + timedelta(days=1))

    alternatives = []
    unverified = []

    for service_date in search_dates:
        for train in available_trains:
            train_number = train["train_number"]

            if (
                train_number == second_train["train_number"]
                and service_date == original_date
            ):
                continue

            candidate = get_train_status(
                train_number,
                service_date,
            )

            if candidate is None:
                continue

            if candidate["status"] == "CANCELLED":
                continue

            if (
                candidate["expected_departure"] is None
                or candidate["expected_arrival"] is None
            ):
                unverified.append(
                    {
                        "train_number": train_number,
                        "train_name": candidate["train_name"],
                        "journey_date": service_date.isoformat(),
                        "scheduled_departure": candidate["scheduled_departure"],
                        "reason": "Train status unavailable.",
                    }
                )
                continue

            departure = datetime.fromisoformat(candidate["expected_departure"])

            arrival = datetime.fromisoformat(candidate["expected_arrival"])

            if departure <= first_arrival:
                continue

            transfer = calculate_transfer_time(
                arrival_platform=first_train["arrival_platform"],
                departure_platform=candidate["departure_platform"],
                luggage=request.luggage,
                elderly=request.elderly,
                wheelchair=request.wheelchair,
                custom_transfer_minutes=request.custom_transfer_minutes,
            )

            waiting_minutes = int((departure - first_arrival).total_seconds() // 60)

            buffer_minutes = waiting_minutes - transfer["required_minutes"]

            if buffer_minutes < request.minimum_buffer_minutes:
                continue

            confidence = calculate_confidence(
                first_train["last_update_minutes"],
                candidate["last_update_minutes"],
            )

            risk = classify_risk(buffer_minutes)

            journey_duration = int((arrival - departure).total_seconds() // 60)

            score = calculate_recommendation_score(
                waiting_minutes=waiting_minutes,
                buffer_minutes=buffer_minutes,
                confidence_score=confidence["score"],
            )

            alternative = {
                "train_number": train_number,
                "train_name": candidate["train_name"],
                "source": candidate["source"],
                "destination": candidate["destination"],
                "journey_date": service_date.isoformat(),
                "scheduled_departure": candidate["scheduled_departure"],
                "expected_departure": departure.isoformat(),
                "expected_arrival": arrival.isoformat(),
                "departure_platform": candidate["departure_platform"],
                "delay_minutes": candidate["delay_minutes"],
                "waiting_minutes": waiting_minutes,
                "journey_duration_minutes": journey_duration,
                "required_transfer_minutes": transfer["required_minutes"],
                "buffer_minutes": buffer_minutes,
                "connection_risk": risk["level"],
                "confidence": confidence,
                "recommendation_score": score,
                "ticket_availability": "NOT_VERIFIED",
                "status": candidate["status"],
                "recommended": False,
            }

            if confidence["is_stale"]:
                alternative["reason"] = (
                    "Train updates are outdated. Verify the latest status."
                )
                unverified.append(alternative)
                continue

            alternatives.append(alternative)

    alternatives.sort(
        key=lambda item: (
            item["expected_departure"],
            -item["recommendation_score"],
        )
    )

    result["total_alternatives"] = len(alternatives)
    result["requires_verification"] = unverified

    alternatives = alternatives[: request.max_results]

    if alternatives:
        alternatives[0]["recommended"] = True

        result["recommended_train"] = alternatives[0]
        result["alternatives"] = alternatives

        result["message"] = (
            f"Found {result['total_alternatives']} "
            "feasible simulated alternative services."
        )

    else:
        result["message"] = (
            "No verified feasible alternatives were found "
            "within the selected search period."
        )

    return result
