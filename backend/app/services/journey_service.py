from datetime import UTC, datetime
from uuid import uuid4

from app.database.sqlite import get_connection
from app.schemas.alternative import AlternativeRequest
from app.schemas.journey import JourneyCreate, JourneyUpdate
from app.schemas.risk import RiskRequest
from app.services.recommendation import find_alternative_trains
from app.services.risk_engine import calculate_connection_risk


def current_time() -> str:
    return datetime.now(UTC).isoformat()


def serialize_journey(row) -> dict:
    journey = dict(row)

    for field in (
        "luggage",
        "elderly",
        "wheelchair",
        "monitoring_enabled",
    ):
        journey[field] = bool(journey[field])

    return journey


def save_risk_history(
    connection,
    journey_id: str,
    risk: dict,
):
    connection.execute(
        """
        INSERT INTO risk_history (
            journey_id,
            risk_level,
            buffer_minutes,
            confidence_level,
            recorded_at
        )
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            journey_id,
            risk["risk"]["level"],
            risk["buffer_minutes"],
            risk["confidence"]["level"],
            current_time(),
        ),
    )


def get_journey(journey_id: str) -> dict | None:
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT * FROM journeys
            WHERE id = ?
            """,
            (journey_id,),
        ).fetchone()

    if row is None:
        return None

    return serialize_journey(row)


def create_journey(request: JourneyCreate) -> dict:
    journey_id = f"FS-{uuid4().hex.upper()}"

    timestamp = current_time()

    risk = calculate_connection_risk(request)

    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO journeys (
                id,
                first_train,
                second_train,
                journey_date,
                second_train_date,
                luggage,
                elderly,
                wheelchair,
                custom_transfer_minutes,
                monitoring_enabled,
                risk_level,
                buffer_minutes,
                created_at,
                updated_at
            )
            VALUES (
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?
            )
            """,
            (
                journey_id,
                request.first_train.strip().upper(),
                request.second_train.strip().upper(),
                request.journey_date.isoformat(),
                (
                    request.second_train_date.isoformat()
                    if request.second_train_date
                    else None
                ),
                int(request.luggage),
                int(request.elderly),
                int(request.wheelchair),
                request.custom_transfer_minutes,
                int(request.monitoring_enabled),
                risk["risk"]["level"],
                risk["buffer_minutes"],
                timestamp,
                timestamp,
            ),
        )

        save_risk_history(
            connection,
            journey_id,
            risk,
        )

    return {
        "success": True,
        "message": "Journey saved successfully.",
        "journey": get_journey(journey_id),
        "assessment": risk,
    }


def get_all_journeys() -> list[dict]:
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT * FROM journeys
            ORDER BY created_at DESC
            """
        ).fetchall()

    return [serialize_journey(row) for row in rows]


def update_journey(
    journey_id: str,
    request: JourneyUpdate,
) -> dict:
    risk = calculate_connection_risk(request)

    with get_connection() as connection:
        cursor = connection.execute(
            """
            UPDATE journeys SET
                first_train = ?,
                second_train = ?,
                journey_date = ?,
                second_train_date = ?,
                luggage = ?,
                elderly = ?,
                wheelchair = ?,
                custom_transfer_minutes = ?,
                monitoring_enabled = ?,
                risk_level = ?,
                buffer_minutes = ?,
                updated_at = ?
            WHERE id = ?
            """,
            (
                request.first_train.strip().upper(),
                request.second_train.strip().upper(),
                request.journey_date.isoformat(),
                (
                    request.second_train_date.isoformat()
                    if request.second_train_date
                    else None
                ),
                int(request.luggage),
                int(request.elderly),
                int(request.wheelchair),
                request.custom_transfer_minutes,
                int(request.monitoring_enabled),
                risk["risk"]["level"],
                risk["buffer_minutes"],
                current_time(),
                journey_id,
            ),
        )

        if cursor.rowcount == 0:
            raise LookupError("Journey not found.")

        save_risk_history(
            connection,
            journey_id,
            risk,
        )

    return {
        "success": True,
        "message": "Journey updated successfully.",
        "journey": get_journey(journey_id),
        "assessment": risk,
    }


def delete_journey(journey_id: str) -> bool:
    with get_connection() as connection:
        cursor = connection.execute(
            """
            DELETE FROM journeys
            WHERE id = ?
            """,
            (journey_id,),
        )

        return cursor.rowcount > 0


def refresh_journey_risk(journey_id: str) -> dict:
    journey = get_journey(journey_id)

    if journey is None:
        raise LookupError("Journey not found.")

    request = RiskRequest.model_validate(journey)

    risk = calculate_connection_risk(request)

    with get_connection() as connection:
        cursor = connection.execute(
            """
            UPDATE journeys
            SET risk_level = ?,
                buffer_minutes = ?,
                updated_at = ?
            WHERE id = ?
            """,
            (
                risk["risk"]["level"],
                risk["buffer_minutes"],
                current_time(),
                journey_id,
            ),
        )

        if cursor.rowcount == 0:
            raise LookupError("Journey not found.")

        save_risk_history(
            connection,
            journey_id,
            risk,
        )

    return {
        "success": True,
        "journey_id": journey_id,
        "previous_risk": journey["risk_level"],
        "current_risk": risk["risk"]["level"],
        "assessment": risk,
    }


def get_journey_history(journey_id: str) -> list[dict]:
    if get_journey(journey_id) is None:
        raise LookupError("Journey not found.")

    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT * FROM risk_history
            WHERE journey_id = ?
            ORDER BY id DESC
            """,
            (journey_id,),
        ).fetchall()

    return [dict(row) for row in rows]


def get_journey_alternatives(journey_id: str) -> dict:
    journey = get_journey(journey_id)

    if journey is None:
        raise LookupError("Journey not found.")

    request = AlternativeRequest.model_validate(journey)

    return find_alternative_trains(request)
