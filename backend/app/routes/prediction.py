from fastapi import APIRouter, HTTPException

from app.config import settings
from app.ml.predict import (
    METRICS_PATH,
    MODEL_PATH,
    get_model_metrics,
    predict_delay,
)
from app.schemas.prediction import PredictionRequest

router = APIRouter(
    prefix="/api/ml",
    tags=["Machine Learning Intelligence"],
)


@router.get("/status")
def model_status():
    return {
        "success": True,
        "enabled": settings.ML_ENABLED,
        "model_available": MODEL_PATH.exists(),
        "metrics_available": METRICS_PATH.exists(),
        "dataset_type": "synthetic",
        "experimental": True,
    }


@router.post("/predict")
def delay_prediction(request: PredictionRequest):
    if not settings.ML_ENABLED:
        raise HTTPException(
            status_code=503,
            detail="Machine learning is disabled.",
        )

    try:
        return predict_delay(request.model_dump())

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error),
        ) from error


@router.get("/metrics")
def model_metrics():
    try:
        return get_model_metrics()

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error),
        ) from error


@router.get("/feature-importance")
def feature_importance():
    try:
        metrics = get_model_metrics()

        importance = metrics["feature_importance"]

        ranked_features = sorted(
            importance.items(),
            key=lambda pair: pair[1],
            reverse=True,
        )

        return {
            "success": True,
            "model": metrics["model_name"],
            "dataset_type": metrics["dataset_type"],
            "features": [
                {
                    "feature": feature,
                    "importance": value,
                }
                for feature, value in ranked_features
            ],
        }

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error),
        ) from error
