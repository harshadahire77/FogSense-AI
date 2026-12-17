import numpy as np
import pandas as pd

from app.config import BASE_DIR

DATASET_PATH = BASE_DIR / "data" / "synthetic_delays.csv"


def generate_dataset(
    records: int = 10000,
    seed: int = 42,
) -> pd.DataFrame:
    rng = np.random.default_rng(seed)

    current_delay = rng.integers(0, 181, records)

    previous_delay = np.maximum(
        0,
        current_delay + rng.integers(-20, 21, records),
    )

    temperature = rng.uniform(2, 35, records)

    humidity = rng.uniform(30, 100, records)

    visibility = rng.integers(50, 10001, records)

    wind_speed = rng.uniform(0, 45, records)

    remaining_distance = rng.uniform(10, 1200, records)

    hour = rng.integers(0, 24, records)

    historical_delay = rng.uniform(0, 90, records)

    fog_effect = np.select(
        [
            visibility < 200,
            visibility < 500,
            visibility < 1000,
            visibility < 2000,
        ],
        [
            40,
            25,
            15,
            5,
        ],
        default=0,
    )

    morning_effect = np.where(
        (hour >= 4) & (hour <= 9),
        6,
        0,
    )

    humidity_effect = np.where(
        humidity > 85,
        5,
        0,
    )

    distance_effect = remaining_distance * 0.008

    random_noise = rng.normal(0, 9, records)

    final_delay = (
        current_delay * 0.75
        + previous_delay * 0.15
        + historical_delay * 0.10
        + fog_effect
        + morning_effect
        + humidity_effect
        + distance_effect
        + random_noise
    )

    final_delay = np.maximum(
        0,
        final_delay,
    )

    dataframe = pd.DataFrame(
        {
            "current_delay": current_delay,
            "previous_delay": previous_delay,
            "temperature": temperature,
            "humidity": humidity,
            "visibility": visibility,
            "wind_speed": wind_speed,
            "remaining_distance": remaining_distance,
            "hour": hour,
            "historical_delay": historical_delay,
            "final_delay": final_delay,
        }
    )

    return dataframe.round(2)


def save_dataset():
    DATASET_PATH.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    dataframe = generate_dataset()

    dataframe.to_csv(
        DATASET_PATH,
        index=False,
    )

    print("=" * 50)
    print("FOGSENSE AI DATASET GENERATED")
    print("=" * 50)
    print("Dataset type: Synthetic")
    print("Total records:", len(dataframe))
    print("Total columns:", len(dataframe.columns))
    print("Missing values:", dataframe.isna().sum().sum())
    print("Dataset location:", DATASET_PATH)
    print("=" * 50)

    print(dataframe.head())


if __name__ == "__main__":
    save_dataset()
