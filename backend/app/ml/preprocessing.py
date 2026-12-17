import pandas as pd
from sklearn.model_selection import train_test_split

from app.config import BASE_DIR

DATASET_PATH = BASE_DIR / "data" / "synthetic_delays.csv"

FEATURES = [
    "current_delay",
    "previous_delay",
    "temperature",
    "humidity",
    "visibility",
    "wind_speed",
    "remaining_distance",
    "hour",
    "historical_delay",
]

TARGET = "final_delay"


def load_dataset() -> pd.DataFrame:
    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            "Dataset missing. Run python -m app.ml.generate_dataset"
        )

    dataframe = pd.read_csv(DATASET_PATH)

    required_columns = FEATURES + [TARGET]

    missing_columns = [
        column for column in required_columns if column not in dataframe.columns
    ]

    if missing_columns:
        raise ValueError(f"Missing columns: {missing_columns}")

    dataframe = dataframe[required_columns].copy()

    for column in required_columns:
        dataframe[column] = pd.to_numeric(
            dataframe[column],
            errors="coerce",
        )

    dataframe = dataframe.dropna()
    dataframe = dataframe.drop_duplicates()

    if len(dataframe) < 100:
        raise ValueError("Insufficient training records.")

    return dataframe


def prepare_data():
    dataframe = load_dataset()

    features = dataframe[FEATURES]
    target = dataframe[TARGET]

    x_train, x_temp, y_train, y_temp = train_test_split(
        features,
        target,
        test_size=0.30,
        random_state=42,
    )

    x_validation, x_test, y_validation, y_test = train_test_split(
        x_temp,
        y_temp,
        test_size=0.50,
        random_state=42,
    )

    return (
        x_train,
        x_validation,
        x_test,
        y_train,
        y_validation,
        y_test,
    )
