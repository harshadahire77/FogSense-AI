import json
from datetime import UTC, datetime

import joblib
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score,
)
from xgboost import XGBRegressor

from app.config import BASE_DIR
from app.ml.preprocessing import FEATURES, prepare_data

MODEL_DIR = BASE_DIR / "app" / "ml" / "models"

MODEL_PATH = MODEL_DIR / "best_model.joblib"

METRICS_PATH = MODEL_DIR / "metrics.json"


def evaluate_model(actual, predicted) -> dict:
    return {
        "mae": round(
            float(mean_absolute_error(actual, predicted)),
            4,
        ),
        "rmse": round(
            float(np.sqrt(mean_squared_error(actual, predicted))),
            4,
        ),
        "r2": round(
            float(r2_score(actual, predicted)),
            4,
        ),
    }


def train_models():
    MODEL_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    (
        x_train,
        x_validation,
        x_test,
        y_train,
        y_validation,
        y_test,
    ) = prepare_data()

    models = {
        "RandomForest": RandomForestRegressor(
            n_estimators=150,
            max_depth=14,
            random_state=42,
            n_jobs=-1,
        ),
        "XGBoost": XGBRegressor(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.05,
            subsample=0.9,
            colsample_bytree=0.9,
            objective="reg:squarederror",
            random_state=42,
            n_jobs=-1,
        ),
    }

    validation_results = {}

    print("=" * 55)
    print("FOGSENSE AI MODEL TRAINING")
    print("=" * 55)

    for name, model in models.items():
        print(f"\nTraining {name}...")

        model.fit(x_train, y_train)

        predictions = model.predict(x_validation)

        metrics = evaluate_model(
            y_validation,
            predictions,
        )

        validation_results[name] = metrics

        print("MAE:", metrics["mae"])
        print("RMSE:", metrics["rmse"])
        print("R2:", metrics["r2"])

    best_name = min(
        validation_results,
        key=lambda name: validation_results[name]["mae"],
    )

    best_model = models[best_name]

    test_predictions = best_model.predict(x_test)

    test_metrics = evaluate_model(
        y_test,
        test_predictions,
    )

    baseline_metrics = evaluate_model(
        y_test,
        x_test["current_delay"],
    )

    feature_importance = {
        feature: round(float(importance), 6)
        for feature, importance in zip(
            FEATURES,
            best_model.feature_importances_,
            strict=True,
        )
    }

    metadata = {
        "model_name": best_name,
        "dataset_type": "synthetic",
        "training_records": len(x_train),
        "validation_records": len(x_validation),
        "testing_records": len(x_test),
        "features": FEATURES,
        "validation_results": validation_results,
        "test_metrics": test_metrics,
        "baseline_metrics": baseline_metrics,
        "feature_importance": feature_importance,
        "trained_at": datetime.now(UTC).isoformat(),
    }

    joblib.dump(
        {
            "model": best_model,
            "features": FEATURES,
            "model_name": best_name,
            "dataset_type": "synthetic",
        },
        MODEL_PATH,
    )

    with METRICS_PATH.open(
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(metadata, file, indent=4)

    print("\n" + "=" * 55)
    print("MODEL TRAINING COMPLETED")
    print("=" * 55)

    print("Best model:", best_name)
    print("Test MAE:", test_metrics["mae"])
    print("Test RMSE:", test_metrics["rmse"])
    print("Test R2:", test_metrics["r2"])
    print("Baseline MAE:", baseline_metrics["mae"])

    print("Model saved:", MODEL_PATH)
    print("Metrics saved:", METRICS_PATH)

    return metadata


if __name__ == "__main__":
    train_models()
