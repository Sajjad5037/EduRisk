
from pydantic import BaseModel, Field
from typing import Literal


class EnglishPredictionRequest(BaseModel):
    term: Literal["Term 1", "Term 2", "Term 3"]
    exam_cycle: Literal["Mid-Year", "Final"]

    previous_exam_score: float | None = Field(default=None, ge=0, le=100)
    previous_term_average: float | None = Field(default=None, ge=0, le=100)
    english_test_average: float | None = Field(default=None, ge=0, le=100)
    class_assessment_average: float | None = Field(default=None, ge=0, le=100)
    assignment_average: float | None = Field(default=None, ge=0, le=100)
    mock_exam_score: float | None = Field(default=None, ge=0, le=100)

    assessment_count: int = Field(ge=0)
    attendance_percentage: float = Field(ge=0, le=100)
    absences: int = Field(ge=0)
    homework_completion_percentage: float = Field(ge=0, le=100)
    missing_assignments: int = Field(ge=0)

    recent_performance_trend: Literal[
        "Improving", "Stable", "Declining"
    ]
