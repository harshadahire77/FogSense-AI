import csv
import json
from datetime import UTC, date, datetime, timedelta
from zoneinfo import ZoneInfo

from app.config import BASE_DIR

DATA_DIR = BASE_DIR / "data"


def load_csv(filename: str) -> list[dict]:
    path = DATA_DIR / filename

    with path.open(
        mode="r",
        encoding="utf-8-sig",
        newline="",
    ) as file:
        return list(csv.DictReader(file))


def load_stations() -> list[dict]:
    stations = load_csv("stations.csv")

    for station in stations:
        station["latitude"] = float(station["latitude"])
        station["longitude"] = float(station["longitude"])
        station["platforms"] = int(station["platforms"])

    return stations


def load_trains() -> list[dict]:
    trains = load_csv("trains.csv")

    for train in trains:
        train["arrival_day"] = int(train["arrival_day"])
        train["departure_platform"] = int(train["departure_platform"])
        train["arrival_platform"] = int(train["arrival_platform"])

    return trains


def load_simulations() -> dict:
    path = DATA_DIR / "simulations.json"

    with path.open(
        mode="r",
        encoding="utf-8-sig",
    ) as file:
        return json.load(file)


def get_simulated_status(
    train: dict,
    journey_date: date | None = None,
) -> dict:
    simulations = load_simulations()

    simulation = simulations.get(
        train["train_number"],
        {
            "delay_minutes": None,
            "last_update_minutes": None,
            "status": "UNKNOWN",
            "visibility_meters": None,
        },
    )

    india_tz = ZoneInfo("Asia/Kolkata")

    if journey_date is None:
        journey_date = datetime.now(india_tz).date()

    departure = datetime.combine(
        journey_date,
        datetime.strptime(
            train["departure"],
            "%H:%M",
        ).time(),
        tzinfo=india_tz,
    )

    arrival = datetime.combine(
        journey_date + timedelta(days=train["arrival_day"]),
        datetime.strptime(
            train["arrival"],
            "%H:%M",
        ).time(),
        tzinfo=india_tz,
    )

    delay = simulation["delay_minutes"]
    update_age = simulation["last_update_minutes"]

    expected_arrival = None
    expected_departure = None
    last_updated = None

    if delay is not None and simulation["status"] != "UNKNOWN":
        expected_arrival = arrival + timedelta(minutes=delay)
        expected_departure = departure + timedelta(minutes=delay)

    if update_age is not None:
        last_updated = datetime.now(UTC) - timedelta(minutes=update_age)

    return {
        "train_number": train["train_number"],
        "train_name": train["train_name"],
        "source": train["source"],
        "destination": train["destination"],
        "journey_date": journey_date.isoformat(),
        "scheduled_departure": departure.isoformat(),
        "scheduled_arrival": arrival.isoformat(),
        "expected_departure": (
            expected_departure.isoformat() if expected_departure else None
        ),
        "expected_arrival": (
            expected_arrival.isoformat() if expected_arrival else None
        ),
        "departure_platform": train["departure_platform"],
        "arrival_platform": train["arrival_platform"],
        "delay_minutes": delay,
        "status": simulation["status"],
        "visibility_meters": simulation["visibility_meters"],
        "last_update_minutes": update_age,
        "last_updated": (last_updated.isoformat() if last_updated else None),
        "data_source": "simulation",
        "is_live": False,
    }
