from fastapi import APIRouter

from app.schemas.prediction import (
    StudentPredictionRequest,
    StudentPredictionResponse
)

from app.services.predictions.prediction_service import (
    predict_student_risk
)

router = APIRouter()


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