from app.schemas.risk import RiskRequest


class JourneyCreate(RiskRequest):
    monitoring_enabled: bool = True


class JourneyUpdate(RiskRequest):
    monitoring_enabled: bool = True
