from app.config import settings


def calculate_confidence(
    first_update: int | None,
    second_update: int | None,
) -> dict:
    if first_update is None or second_update is None:
        return {
            "level": "UNKNOWN",
            "score": 0,
            "is_stale": True,
            "oldest_update_minutes": None,
            "message": "Train update information is missing.",
        }

    oldest_update = max(
        first_update,
        second_update,
    )

    stale = oldest_update > settings.STALE_DATA_MINUTES

    if oldest_update <= 5:
        level = "HIGH"
        score = 95
        message = "Both train updates are recent."

    elif oldest_update <= 15:
        level = "MEDIUM"
        score = 75
        message = "Train information may have changed."

    elif oldest_update <= 30:
        level = "LOW"
        score = 45
        message = "Train information is outdated."

    else:
        level = "VERY_LOW"
        score = 20
        message = "Verify train status before proceeding."

    return {
        "level": level,
        "score": score,
        "is_stale": stale,
        "oldest_update_minutes": oldest_update,
        "message": message,
    }
