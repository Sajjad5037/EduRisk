
from pydantic import BaseModel


class EnglishPredictionResponse(BaseModel):
    failure_probability: float
    risk_classification: str
    model_name: str
    model_version: str
    experimental: bool
