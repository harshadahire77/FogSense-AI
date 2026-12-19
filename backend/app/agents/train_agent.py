
import re
from datetime import date
from typing import Any

from app.services.train_service import (
    find_train,
    get_train_status,
    search_stations,
    search_trains,
)


def _text(value: Any) -> str:
    return str(value or "").strip()


def _format_train(train: dict) -> str:
    name = _text(train.get("train_name") or train.get("name")) or "Train"
    number = _text(train.get("train_number") or train.get("number"))
    source = _text(train.get("source") or train.get("source_station"))
    destination = _text(
        train.get("destination") or train.get("destination_station")
    )
    departure = _text(
        train.get("scheduled_departure") or train.get("departure_time")
    )
    arrival = _text(
        train.get("scheduled_arrival") or train.get("arrival_time")
    )

    details = [name]
    if number:
        details.append(f"Train no. {number}")
    if source or destination:
        details.append(f"{source or 'Unknown'} → {destination or 'Unknown'}")
    if departure:
        details.append(f"Departure: {departure}")
    if arrival:
        details.append(f"Arrival: {arrival}")

    return " | ".join(details)


def answer_train_question(message: str) -> dict:
    question = message.strip()
    lowered = question.lower()

    if not question:
        return {
            "success": False,
            "intent": "unknown",
            "answer": "Please type a railway-related question.",
            "results": [],
        }

    if re.search(r"\b(hi|hello|hey|namaste)\b", lowered):
        return {
            "success": True,
            "intent": "greeting",
            "answer": (
                "Hello! I am FogSense Railway Assistant. Ask me about "
                "trains, train status, fog, weather or connection safety."
            ),
            "results": [],
        }

    if any(word in lowered for word in ("fog", "visibility", "weather")):
        return {
            "success": True,
            "intent": "weather",
            "answer": (
                "I can help with fog and visibility information. Open the "
                "Weather page, select a station code and refresh the report. "
                "Use simulation mode when live weather data is unavailable."
            ),
            "results": [],
            "action": "/weather",
        }

    if any(word in lowered for word in ("connection risk", "miss connection", "transfer time")):
        return {
            "success": True,
            "intent": "connection_risk",
            "answer": (
                "Use Risk Analysis to calculate connection risk. Enter both "
                "trains, journey dates and transfer details. The result depends "
                "on the available railway data and your transfer requirements."
            ),
            "results": [],
            "action": "/risk-analysis",
        }

    if any(word in lowered for word in ("delay prediction", "predict delay", "ml prediction")):
        return {
            "success": True,
            "intent": "prediction",
            "answer": (
                "Open Prediction to estimate a possible delay using the "
                "available model. The current project uses experimental "
                "synthetic railway data, so treat the output as an estimate."
            ),
            "results": [],
            "action": "/prediction",
        }

    status_match = re.search(
        r"(?:status|running status|where is|delay of)\s*(?:train)?\s*"
        r"([A-Za-z0-9-]{2,20})",
        question,
        re.IGNORECASE,
    )

    if status_match:
        train_number = status_match.group(1).strip()

        try:
            status = get_train_status(train_number, date.today())
        except (ValueError, TypeError):
            status = None

        if status:
            return {
                "success": True,
                "intent": "train_status",
                "answer": (
                    f"Status information for train {train_number} was found. "
                    "Review the returned fields below; status data may be simulated."
                ),
                "results": [{"type": "train_status", "data": status}],
            }

        return {
            "success": True,
            "intent": "train_status",
            "answer": (
                f"I couldn't find status information for train {train_number}. "
                "Check the train number or use Train Search."
            ),
            "results": [],
        }

    if any(word in lowered for word in ("station", "stations")):
        query = re.sub(
            r"\b(show|find|search|list|nearby|station|stations|please|me)\b",
            " ",
            question,
            flags=re.IGNORECASE,
        ).strip()

        stations = search_stations(query or question)
        return {
            "success": True,
            "intent": "station_search",
            "answer": (
                f"Found {len(stations)} matching station(s)."
                if stations
                else "No matching stations found. Try a station name or code."
            ),
            "results": [
                {"type": "station", "data": item}
                for item in stations[:10]
            ],
        }

    query = re.sub(
        r"\b(show|find|search|list|train|trains|please|me|for|about)\b",
        " ",
        question,
        flags=re.IGNORECASE,
    ).strip()

    trains = search_trains(query or question)

    if trains:
        return {
            "success": True,
            "intent": "train_search",
            "answer": f"Found {len(trains)} matching train(s).",
            "results": [
                {
                    "type": "train",
                    "data": {
                        "summary": _format_train(item),
                        "details": item,
                    },
                }
                for item in trains[:10]
            ],
        }

    return {
        "success": True,
        "intent": "help",
        "answer": (
            "I can search for trains and stations, look up train status, and "
            "guide you to fog analysis, delay prediction and connection-risk "
            "tools. Try “search trains Pune” or “status 12123”."
        ),
        "results": [],
    }
