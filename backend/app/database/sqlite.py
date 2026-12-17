import sqlite3
from contextlib import contextmanager

from app.config import settings


@contextmanager
def get_connection():
    database_path = settings.database_file

    database_path.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    connection = sqlite3.connect(
        database_path,
        timeout=10,
    )

    connection.row_factory = sqlite3.Row

    try:
        connection.execute("PRAGMA foreign_keys = ON")
        yield connection
        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def initialize_database():
    with get_connection() as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS journeys (
                id TEXT PRIMARY KEY,
                first_train TEXT NOT NULL,
                second_train TEXT NOT NULL,
                journey_date TEXT NOT NULL,
                second_train_date TEXT,
                luggage INTEGER NOT NULL DEFAULT 0,
                elderly INTEGER NOT NULL DEFAULT 0,
                wheelchair INTEGER NOT NULL DEFAULT 0,
                custom_transfer_minutes INTEGER,
                monitoring_enabled INTEGER NOT NULL DEFAULT 1,
                risk_level TEXT NOT NULL,
                buffer_minutes INTEGER,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS risk_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                journey_id TEXT NOT NULL,
                risk_level TEXT NOT NULL,
                buffer_minutes INTEGER,
                confidence_level TEXT NOT NULL,
                recorded_at TEXT NOT NULL,
                FOREIGN KEY (journey_id)
                    REFERENCES journeys(id)
                    ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS
                idx_risk_history_journey
            ON risk_history(journey_id);

            CREATE INDEX IF NOT EXISTS
                idx_journeys_monitoring
            ON journeys(monitoring_enabled);
            """
        )


def database_health() -> bool:
    try:
        with get_connection() as connection:
            connection.execute("SELECT COUNT(*) FROM journeys").fetchone()

        return True

    except sqlite3.Error:
        return False
