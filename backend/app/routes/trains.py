from datetime import date

from fastapi import APIRouter, HTTPException, Query

from app.services.train_service import (
    find_train,
    get_all_stations,
    get_all_trains,
    get_train_status,
    get_trains_between_stations,
    search_stations,
    search_trains,
)

router = APIRouter(
    prefix="/api",
    tags=["Railway"],
)


@router.get("/stations")
def list_stations():
    stations = get_all_stations()

    return {
        "success": True,
        "count": len(stations),
        "data_source": "simulation",
        "stations": stations,
    }


@router.get("/stations/search")
def station_search(
    q: str = Query(min_length=1, max_length=100),
):
    stations = search_stations(q)

    return {
        "success": True,
        "count": len(stations),
        "stations": stations,
    }


@router.get("/trains")
def list_trains():
    trains = get_all_trains()

    return {
        "success": True,
        "count": len(trains),
        "data_source": "simulation",
        "trains": trains,
    }


@router.get("/trains/search")
def train_search(
    q: str = Query(min_length=1, max_length=100),
):
    trains = search_trains(q)

    return {
        "success": True,
        "count": len(trains),
        "trains": trains,
    }


@router.get("/trains/between")
def trains_between(
    source: str = Query(min_length=2, max_length=10),
    destination: str = Query(min_length=2, max_length=10),
):
    if source.strip().upper() == destination.strip().upper():
        raise HTTPException(
            status_code=400,
            detail="Source and destination must be different.",
        )

    trains = get_trains_between_stations(
        source,
        destination,
    )

    return {
        "success": True,
        "source": source.upper(),
        "destination": destination.upper(),
        "count": len(trains),
        "trains": trains,
    }


@router.get("/trains/{train_number}/status")
def train_status(
    train_number: str,
    journey_date: date | None = None,
):
    status = get_train_status(
        train_number,
        journey_date,
    )

    if status is None:
        raise HTTPException(
            status_code=404,
            detail="Train not found.",
        )

    return {
        "success": True,
        "data": status,
    }


@router.get("/trains/{train_number}")
def train_details(train_number: str):
    train = find_train(train_number)

    if train is None:
        raise HTTPException(
            status_code=404,
            detail="Train not found.",
        )

    return {
        "success": True,
        "data": train,
    }
