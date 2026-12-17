import asyncio
import logging
from datetime import UTC, datetime
from threading import Lock

from app.config import settings
from app.database.sqlite import get_connection
from app.services.journey_service import (
    get_journey_alternatives,
    refresh_journey_risk,
)
from app.services.notification_service import (
    create_notification,
)

logger = logging.getLogger("fogsense.monitoring")

monitor_lock = Lock()

monitor_status = {
    "running": False,
    "last_run": None,
    "total_cycles": 0,
    "last_processed": 0,
    "last_alerts": 0,
    "last_errors": 0,
}


def current_time() -> str:
    return datetime.now(UTC).isoformat()


def get_active_journeys() -> list[dict]:
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT * FROM journeys
            WHERE monitoring_enabled = 1
            ORDER BY created_at DESC
            """
        ).fetchall()

    return [dict(row) for row in rows]


def set_monitoring(
    journey_id: str,
    enabled: bool,
) -> bool:
    with get_connection() as connection:
        cursor = connection.execute(
            """
            UPDATE journeys
            SET monitoring_enabled = ?,
                updated_at = ?
            WHERE id = ?
            """,
            (
                int(enabled),
                current_time(),
                journey_id,
            ),
        )

        return cursor.rowcount > 0


def get_alert_details(
    previous_risk: str | None,
    current_risk: str,
    previous_stale: bool,
    current_stale: bool,
) -> list[dict]:
    alerts = []

    if current_risk != previous_risk:
        if current_risk == "CRITICAL":
            alerts.append(
                {
                    "type": "CONNECTION_CRITICAL",
                    "title": "Connection at Critical Risk",
                    "message": (
                        "You are likely to miss your "
                        "connecting train. Check alternatives."
                    ),
                }
            )

        elif current_risk == "HIGH":
            alerts.append(
                {
                    "type": "CONNECTION_HIGH",
                    "title": "Connection at Risk",
                    "message": (
                        "Very little transfer time remains. Prepare a backup journey."
                    ),
                }
            )

        elif current_risk == "UNKNOWN":
            alerts.append(
                {
                    "type": "STATUS_UNKNOWN",
                    "title": "Train Status Unavailable",
                    "message": (
                        "Insufficient train information. "
                        "Verify the latest railway status."
                    ),
                }
            )

        elif (
            current_risk in {"LOW", "MODERATE"}
            and previous_risk in {"HIGH", "CRITICAL"}
            and not current_stale
        ):
            alerts.append(
                {
                    "type": "CONNECTION_RECOVERED",
                    "title": "Connection Risk Reduced",
                    "message": (
                        "Updated timings indicate an improvement in your connection."
                    ),
                }
            )

    if current_stale and not previous_stale and current_risk != "UNKNOWN":
        alerts.append(
            {
                "type": "STALE_DATA",
                "title": "Outdated Train Information",
                "message": (
                    "Recent train updates are unavailable. "
                    "Please verify current train timings."
                ),
            }
        )

    return alerts


def monitor_single_journey(
    journey_id: str,
) -> dict:
    result = refresh_journey_risk(journey_id)

    assessment = result["assessment"]

    current_risk = result["current_risk"]

    current_stale = assessment["confidence"]["is_stale"]

    alternative = None

    if current_risk in {"HIGH", "CRITICAL"}:
        try:
            recommendations = get_journey_alternatives(journey_id)

            alternative = recommendations.get("recommended_train")

        except (ValueError, LookupError):
            logger.warning(
                "Could not retrieve alternatives for %s",
                journey_id,
            )

    created_alerts = []

    with get_connection() as connection:
        connection.execute("BEGIN IMMEDIATE")

        journey = connection.execute(
            """
            SELECT monitoring_enabled
            FROM journeys
            WHERE id = ?
            """,
            (journey_id,),
        ).fetchone()

        if not journey or not journey["monitoring_enabled"]:
            return {
                "journey_id": journey_id,
                "alerts_created": 0,
                "skipped": True,
            }

        state = connection.execute(
            """
            SELECT last_risk, last_stale
            FROM monitoring_state
            WHERE journey_id = ?
            """,
            (journey_id,),
        ).fetchone()

        previous_risk = state["last_risk"] if state else None

        previous_stale = bool(state["last_stale"]) if state else False

        alerts = get_alert_details(
            previous_risk=previous_risk,
            current_risk=current_risk,
            previous_stale=previous_stale,
            current_stale=current_stale,
        )

        for alert in alerts:
            notification_id = create_notification(
                connection=connection,
                journey_id=journey_id,
                alert_type=alert["type"],
                title=alert["title"],
                message=alert["message"],
                risk_level=current_risk,
                alternative_train=alternative,
            )

            created_alerts.append(notification_id)

        connection.execute(
            """
            INSERT INTO monitoring_state (
                journey_id,
                last_risk,
                last_stale,
                last_checked
            )
            VALUES (?, ?, ?, ?)
            ON CONFLICT(journey_id)
            DO UPDATE SET
                last_risk = excluded.last_risk,
                last_stale = excluded.last_stale,
                last_checked = excluded.last_checked
            """,
            (
                journey_id,
                current_risk,
                int(current_stale),
                current_time(),
            ),
        )

    return {
        "journey_id": journey_id,
        "previous_risk": previous_risk,
        "current_risk": current_risk,
        "data_stale": current_stale,
        "alerts_created": len(created_alerts),
        "notification_ids": created_alerts,
    }


def run_monitoring_cycle() -> dict:
    if not monitor_lock.acquire(blocking=False):
        return {
            "success": False,
            "message": "Monitoring cycle already running.",
        }

    try:
        journeys = get_active_journeys()

        processed = 0
        alerts = 0
        errors = 0
        results = []

        for journey in journeys:
            try:
                result = monitor_single_journey(journey["id"])

                processed += 1
                alerts += result["alerts_created"]

                results.append(result)

            except Exception:
                errors += 1

                logger.exception(
                    "Monitoring failed for journey %s",
                    journey["id"],
                )

        monitor_status["last_run"] = current_time()
        monitor_status["total_cycles"] += 1
        monitor_status["last_processed"] = processed
        monitor_status["last_alerts"] = alerts
        monitor_status["last_errors"] = errors

        logger.info(
            "Monitoring completed: %s journeys, %s alerts, %s errors",
            processed,
            alerts,
            errors,
        )

        return {
            "success": errors == 0,
            "processed_journeys": processed,
            "alerts_created": alerts,
            "errors": errors,
            "results": results,
            "timestamp": current_time(),
        }

    finally:
        monitor_lock.release()


async def monitoring_worker():
    monitor_status["running"] = True

    logger.info("Automatic journey monitoring started")

    try:
        while True:
            await asyncio.sleep(settings.MONITOR_INTERVAL_MINUTES * 60)

            try:
                await asyncio.to_thread(run_monitoring_cycle)

            except Exception:
                logger.exception("Background monitoring cycle failed")

    finally:
        monitor_status["running"] = False

        logger.info("Automatic journey monitoring stopped")


def get_monitoring_status() -> dict:
    return {
        "enabled": settings.MONITORING_ENABLED,
        "interval_minutes": (settings.MONITOR_INTERVAL_MINUTES),
        "active_journeys": len(get_active_journeys()),
        **monitor_status,
    }
