from fastapi import APIRouter, HTTPException

from app.schemas.journey import JourneyCreate, JourneyUpdate
from app.services import journey_service

router = APIRouter(
    prefix="/api/journeys",
    tags=["Journey Management"],
)


@router.post("", status_code=201)
def create_journey(request: JourneyCreate):
    try:
        return journey_service.create_journey(request)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error


@router.get("")
def list_journeys():
    journeys = journey_service.get_all_journeys()

    return {
        "success": True,
        "count": len(journeys),
        "journeys": journeys,
    }


@router.get("/{journey_id}")
def get_journey(journey_id: str):
    journey = journey_service.get_journey(journey_id)

    if journey is None:
        raise HTTPException(
            status_code=404,
            detail="Journey not found.",
        )

    return {
        "success": True,
        "journey": journey,
    }


@router.put("/{journey_id}")
def update_journey(
    journey_id: str,
    request: JourneyUpdate,
):
    try:
        return journey_service.update_journey(
            journey_id,
            request,
        )

    except LookupError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error


@router.delete("/{journey_id}")
def delete_journey(journey_id: str):
    deleted = journey_service.delete_journey(journey_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Journey not found.",
        )

    return {
        "success": True,
        "message": "Journey deleted successfully.",
    }


@router.post("/{journey_id}/refresh")
def refresh_journey(journey_id: str):
    try:
        return journey_service.refresh_journey_risk(journey_id)

    except LookupError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error


@router.get("/{journey_id}/history")
def journey_history(journey_id: str):
    try:
        history = journey_service.get_journey_history(journey_id)

        return {
            "success": True,
            "count": len(history),
            "history": history,
        }

    except LookupError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error


@router.get("/{journey_id}/alternatives")
def journey_alternatives(journey_id: str):
    try:
        return journey_service.get_journey_alternatives(journey_id)

    except LookupError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error
