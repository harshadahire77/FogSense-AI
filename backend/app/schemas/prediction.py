from pydantic import BaseModel, ConfigDict, Field


class PredictionRequest(BaseModel):
    model_config = ConfigDict(
        allow_inf_nan=False,
        extra="forbid",
    )

    current_delay: float = Field(
        ge=0,
        le=180,
    )

    previous_delay: float = Field(
        ge=0,
        le=200,
    )

    temperature: float = Field(
        ge=2,
        le=35,
    )

    humidity: float = Field(
        ge=30,
        le=100,
    )

    visibility: float = Field(
        ge=50,
        le=10000,
    )

    wind_speed: float = Field(
        ge=0,
        le=45,
    )

    remaining_distance: float = Field(
        ge=10,
        le=1200,
    )

    hour: int = Field(
        ge=0,
        le=23,
    )

    historical_delay: float = Field(
        ge=0,
        le=90,
    )
