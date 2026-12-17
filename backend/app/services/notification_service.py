import json
from datetime import UTC, datetime
from uuid import uuid4

from app.database.sqlite import get_connection


def current_time() -> str:
    return datetime.now(UTC).isoformat()


def initialize_notification_database():
    with get_connection() as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS notifications (
                id TEXT PRIMARY KEY,
                journey_id TEXT NOT NULL,
                alert_type TEXT NOT NULL,
                title TEXT NOT NULL,
                message TEXT NOT NULL,
                risk_level TEXT NOT NULL,
                alternative_train TEXT,
                is_read INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,

                FOREIGN KEY (journey_id)
                    REFERENCES journeys(id)
                    ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS monitoring_state (
                journey_id TEXT PRIMARY KEY,
                last_risk TEXT NOT NULL,
                last_stale INTEGER NOT NULL,
                last_checked TEXT NOT NULL,

                FOREIGN KEY (journey_id)
                    REFERENCES journeys(id)
                    ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS
                idx_notifications_journey
            ON notifications(journey_id);

            CREATE INDEX IF NOT EXISTS
                idx_notifications_read
            ON notifications(is_read);
            """
        )


def create_notification(
    connection,
    journey_id: str,
    alert_type: str,
    title: str,
    message: str,
    risk_level: str,
    alternative_train: dict | None = None,
) -> str:
    notification_id = f"NT-{uuid4().hex.upper()}"

    connection.execute(
        """
        INSERT INTO notifications (
            id,
            journey_id,
            alert_type,
            title,
            message,
            risk_level,
            alternative_train,
            is_read,
            created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            notification_id,
            journey_id,
            alert_type,
            title,
            message,
            risk_level,
            (json.dumps(alternative_train) if alternative_train else None),
            0,
            current_time(),
        ),
    )

    return notification_id


def get_notifications(
    journey_id: str | None = None,
    unread_only: bool = False,
) -> list[dict]:
    query = "SELECT * FROM notifications WHERE 1=1"

    parameters = []

    if journey_id:
        query += " AND journey_id = ?"
        parameters.append(journey_id)

    if unread_only:
        query += " AND is_read = 0"

    query += " ORDER BY created_at DESC"

    with get_connection() as connection:
        rows = connection.execute(
            query,
            parameters,
        ).fetchall()

    notifications = []

    for row in rows:
        notification = dict(row)

        notification["is_read"] = bool(notification["is_read"])

        if notification["alternative_train"]:
            notification["alternative_train"] = json.loads(
                notification["alternative_train"]
            )

        notifications.append(notification)

    return notifications


def mark_notification_read(
    notification_id: str,
) -> bool:
    with get_connection() as connection:
        cursor = connection.execute(
            """
            UPDATE notifications
            SET is_read = 1
            WHERE id = ?
            """,
            (notification_id,),
        )

        return cursor.rowcount > 0


def mark_all_read() -> int:
    with get_connection() as connection:
        cursor = connection.execute(
            """
            UPDATE notifications
            SET is_read = 1
            WHERE is_read = 0
            """
        )

        return cursor.rowcount


def unread_count() -> int:
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM notifications
            WHERE is_read = 0
            """
        ).fetchone()

    return row["total"]
