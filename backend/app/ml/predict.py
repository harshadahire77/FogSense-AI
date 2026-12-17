import json
from functools import lru_cache

import joblib
import pandas as pd

from app.config import BASE_DIR

MODEL_DIR = BASE_DIR / "app" / "ml" / "models"

MODEL_PATH = MODEL_DIR / "best_model.joblib"

METRICS_PATH = MODEL_DIR / "metrics.json"


@lru_cache(maxsize=1)
def load_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError("ML model is not trained yet.")

    return joblib.load(MODEL_PATH)


def get_model_metrics() -> dict:
    if not METRICS_PATH.exists():
        raise FileNotFoundError("Model metrics are unavailable.")

    with METRICS_PATH.open(
        "r",
        encoding="utf-8",
    ) as file:
        return json.load(file)


def predict_delay(data: dict) -> dict:
    bundle = load_model()

    model = bundle["model"]
    features = bundle["features"]

    frame = pd.DataFrame([{feature: data[feature] for feature in features}])

    prediction = model.predict(frame)[0]

    predicted_delay = max(
        0.0,
        round(float(prediction), 2),
    )

    current_delay = data["current_delay"]

    difference = round(
        predicted_delay - current_delay,
        2,
    )

    if difference > 5:
        trend = "INCREASING"

    elif difference < -5:
        trend = "RECOVERING"

    else:
        trend = "STABLE"

    return {
        "success": True,
        "model": bundle["model_name"],
        "dataset_type": bundle["dataset_type"],
        "current_delay_minutes": current_delay,
        "predicted_delay_minutes": predicted_delay,
        "additional_delay_minutes": difference,
        "delay_trend": trend,
        "experimental": True,
        "message": ("Experimental prediction trained on synthetic railway data."),
    }
