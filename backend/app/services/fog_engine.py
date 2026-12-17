def classify_visibility(
    visibility: float | None,
    weather_code: int | None = None,
) -> dict:
    if visibility is None or visibility < 0:
        return {
            "risk_level": "UNKNOWN",
            "color": "gray",
            "visibility_meters": None,
            "fog_detected": None,
            "warning": "Visibility information unavailable.",
        }

    fog_detected = weather_code in {45, 48}

    if visibility < 200:
        risk = "CRITICAL"
        color = "red"
        warning = "Extremely low visibility. Check official railway updates."

    elif visibility < 500:
        risk = "HIGH"
        color = "orange"
        warning = "Low visibility conditions. Monitor possible railway disruptions."

    elif visibility < 1000:
        risk = "MODERATE"
        color = "yellow"
        warning = "Reduced visibility. Monitor your journey."

    elif visibility < 2000:
        risk = "LOW"
        color = "blue"
        warning = "Slightly reduced visibility."

    else:
        risk = "MINIMAL"
        color = "green"
        warning = "Visibility is relatively clear."

    return {
        "risk_level": risk,
        "color": color,
        "visibility_meters": visibility,
        "visibility_km": round(visibility / 1000, 2),
        "fog_detected": fog_detected,
        "weather_code": weather_code,
        "warning": warning,
    }
