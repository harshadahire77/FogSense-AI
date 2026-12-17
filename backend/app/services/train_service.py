from datetime import date

from app.providers.simulation_provider import (
    get_simulated_status,
    load_stations,
    load_trains,
)


def get_all_stations() -> list[dict]:
    return load_stations()


def get_all_trains() -> list[dict]:
    return load_trains()


def search_stations(query: str) -> list[dict]:
    query = query.strip().lower()

    return [
        station
        for station in load_stations()
        if query in station["station_name"].lower()
        or query in station["station_code"].lower()
        or query in station["city"].lower()
    ]


def search_trains(query: str) -> list[dict]:
    query = query.strip().lower()

    return [
        train
        for train in load_trains()
        if query in train["train_name"].lower()
        or query in train["train_number"].lower()
    ]


def find_train(train_number: str) -> dict | None:
    train_number = train_number.strip().upper()

    for train in load_trains():
        if train["train_number"] == train_number:
            return train

    return None


def get_trains_between_stations(
    source: str,
    destination: str,
) -> list[dict]:
    source = source.strip().upper()
    destination = destination.strip().upper()

    trains = [
        train
        for train in load_trains()
        if train["source"] == source and train["destination"] == destination
    ]

    return sorted(
        trains,
        key=lambda train: train["departure"],
    )


def get_train_status(
    train_number: str,
    journey_date: date | None = None,
) -> dict | None:
    train = find_train(train_number)

    if train is None:
        return None

    return get_simulated_status(
        train,
        journey_date,
    )
