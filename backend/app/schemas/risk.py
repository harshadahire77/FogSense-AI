from datetime import date

from pydantic import BaseModel, Field


class RiskRequest(BaseModel):
    first_train: str = Field(min_length=2, max_length=20)
    second_train: str = Field(min_length=2, max_length=20)

    journey_date: date
    second_train_date: date | None = None

    luggage: bool = False
    elderly: bool = False
    wheelchair: bool = False

    custom_transfer_minutes: int | None = Field(
        default=None,
        ge=1,
        le=180,
    )
