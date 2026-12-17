from fastapi import APIRouter, HTTPException

from app.schemas.alternative import AlternativeRequest
from app.services.recommendation import find_alternative_trains

router = APIRouter(
    prefix="/api/alternatives",
    tags=["Alternative Recommendations"],
)


@router.post("/search")
def search_alternatives(request: AlternativeRequest):
    try:
        return find_alternative_trains(request)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error


@router.post("/best")
def best_alternative(request: AlternativeRequest):
    try:
        result = find_alternative_trains(request)

        return {
            "success": True,
            "data_source": result["data_source"],
            "original_connection": result["original_connection"],
            "recommended_train": result["recommended_train"],
            "message": result["message"],
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error
