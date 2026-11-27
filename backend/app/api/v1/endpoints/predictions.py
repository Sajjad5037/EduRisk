from typing import Any
from fastapi import APIRouter, HTTPException

from app.schemas.prediction import (
    StudentPredictionRequest,
    StudentPredictionResponse
)

from app.schemas.english_prediction import (
    EnglishPredictionRequest
)

from app.schemas.english_prediction_response import (
    EnglishPredictionResponse
)

from app.services.predictions.prediction_service import (
    predict_student_risk
)

from app.services.predictions.english_risk_service import (
    predict_english_risk
)

router = APIRouter()


# Existing UCI EduRisk prediction endpoint
@router.post(
    "/predict",
    response_model=StudentPredictionResponse
)
def predict_student(
    student: StudentPredictionRequest
):
    return predict_student_risk(
        student.model_dump()
    )


# New EnglishPrep academic risk prediction endpoint
@router.post(
    "/english",
    response_model=EnglishPredictionResponse
)
def predict_english_student(
    student: EnglishPredictionRequest
):
    try:
        return predict_english_risk(
            student.model_dump()
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc)
        )



@router.post("/english/batch")
def predict_english_batch(
    students: list[dict[str, Any]]
):
    """
    Generate English final examination risk predictions
    for multiple students.
    """

    if not students:
        raise HTTPException(
            status_code=422,
            detail="No student records provided."
        )

    results = []

    try:
        for student in students:
            prediction = predict_english_risk(student)

            results.append({
                "student_id": student.get("student_id"),
                "student_name": student.get("student_name"),
                "class_name": student.get("class_name"),
                **prediction
            })

    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc)
        )

    total_students = len(results)

    at_risk = sum(
        1 for result in results
        if result["risk_classification"] == "At Risk"
    )

    lower_risk = total_students - at_risk

    return {
        "total_students": total_students,
        "successful_predictions": total_students,
        "risk_summary": {
            "at_risk": at_risk,
            "lower_risk": lower_risk
        },
        "results": results
    }
