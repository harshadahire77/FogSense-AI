from pydantic import Field

from app.schemas.risk import RiskRequest


class AlternativeRequest(RiskRequest):
    max_results: int = Field(
        default=5,
        ge=1,
        le=20,
    )

    minimum_buffer_minutes: int = Field(
        default=10,
        ge=0,
        le=120,
    )

    search_next_day: bool = True
