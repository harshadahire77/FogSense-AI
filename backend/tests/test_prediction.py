import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.ml.generate_dataset import generate_dataset
from app.ml.predict import get_model_metrics, load_model
from app.ml.preprocessing import FEATURES, load_dataset

client = TestClient(app)


@pytest.fixture
def prediction_data():
    return {
        "current_delay": 25,
        "previous_delay": 20,
        "temperature": 12,
        "humidity": 92,
        "visibility": 300,
        "wind_speed": 5,
        "remaining_distance": 150,
        "hour": 6,
        "historical_delay": 30,
    }


def test_dataset_generation():
    data = generate_dataset(100)

    assert len(data) == 100
    assert len(data.columns) == 10


def test_dataset_missing_values():
    data = generate_dataset(100)

    assert data.isna().sum().sum() == 0


def test_dataset_loading():
    data = load_dataset()

    assert len(data) >= 100


def test_model_loading():
    bundle = load_model()

    assert "model" in bundle
    assert bundle["features"] == FEATURES


def test_model_metrics():
    metrics = get_model_metrics()

    assert "mae" in metrics["test_metrics"]
    assert "rmse" in metrics["test_metrics"]
    assert "r2" in metrics["test_metrics"]


def test_model_status():
    response = client.get("/api/ml/status")

    assert response.status_code == 200
    assert response.json()["model_available"] is True


def test_delay_prediction(prediction_data):
    response = client.post(
        "/api/ml/predict",
        json=prediction_data,
    )

    assert response.status_code == 200

    result = response.json()

    assert result["predicted_delay_minutes"] >= 0
    assert result["experimental"] is True


def test_prediction_trend(prediction_data):
    response = client.post(
        "/api/ml/predict",
        json=prediction_data,
    )

    assert response.json()["delay_trend"] in {
        "INCREASING",
        "RECOVERING",
        "STABLE",
    }


def test_invalid_humidity(prediction_data):
    prediction_data["humidity"] = 150

    response = client.post(
        "/api/ml/predict",
        json=prediction_data,
    )

    assert response.status_code == 422


def test_invalid_hour(prediction_data):
    prediction_data["hour"] = 29

    response = client.post(
        "/api/ml/predict",
        json=prediction_data,
    )

    assert response.status_code == 422


def test_feature_importance():
    response = client.get("/api/ml/feature-importance")

    assert response.status_code == 200
    assert len(response.json()["features"]) == 9


def test_disabled_ml(monkeypatch, prediction_data):
    monkeypatch.setattr(
        settings,
        "ML_ENABLED",
        False,
    )

    response = client.post(
        "/api/ml/predict",
        json=prediction_data,
    )

    assert response.status_code == 503
