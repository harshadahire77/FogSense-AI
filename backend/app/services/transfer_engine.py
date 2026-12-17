from app.config import settings


def calculate_transfer_time(
    arrival_platform: int,
    departure_platform: int,
    luggage: bool = False,
    elderly: bool = False,
    wheelchair: bool = False,
    custom_transfer_minutes: int | None = None,
) -> dict:
    platform_difference = abs(arrival_platform - departure_platform)

    base_time = settings.DEFAULT_TRANSFER_MINUTES

    if platform_difference == 0:
        base_time = 5

    platform_extra = min(platform_difference, 10)

    luggage_extra = 5 if luggage else 0
    elderly_extra = 7 if elderly else 0
    wheelchair_extra = 10 if wheelchair else 0

    estimated_time = (
        base_time + platform_extra + luggage_extra + elderly_extra + wheelchair_extra
    )

    total_time = (
        custom_transfer_minutes
        if custom_transfer_minutes is not None
        else estimated_time
    )

    return {
        "arrival_platform": arrival_platform,
        "departure_platform": departure_platform,
        "platform_difference": platform_difference,
        "base_time": base_time,
        "platform_extra": platform_extra,
        "luggage_extra": luggage_extra,
        "elderly_extra": elderly_extra,
        "wheelchair_extra": wheelchair_extra,
        "estimated_minutes": estimated_time,
        "required_minutes": total_time,
        "custom_override": custom_transfer_minutes is not None,
    }
