
import json
from pathlib import Path

import joblib
import pandas as pd


# Locate model artifacts
ARTIFACT_DIR = (
    Path(__file__).resolve().parents[2]
    / "ml"
    / "artifacts"
)

MODEL_PATH = ARTIFACT_DIR / "englishprep_logistic_regression.joblib"
METADATA_PATH = ARTIFACT_DIR / "model_metadata.json"


# Load model metadata
with open(METADATA_PATH, "r", encoding="utf-8") as file:
    MODEL_METADATA = json.load(file)


# Load trained pipeline
MODEL = joblib.load(MODEL_PATH)

FEATURES = MODEL_METADATA["features"]

# Allowed categorical values
VALID_CATEGORIES = {
    "term": ["Term 1", "Term 2", "Term 3"],
    "exam_cycle": ["Mid-Year", "Final"],
    "recent_performance_trend": [
        "Improving",
        "Stable",
        "Declining"
    ]
}

# Numerical field ranges
SCORE_FIELDS = [
    "previous_exam_score",
    "previous_term_average",
    "english_test_average",
    "class_assessment_average",
    "assignment_average",
    "mock_exam_score"
]

PERCENTAGE_FIELDS = [
    "attendance_percentage",
    "homework_completion_percentage"
]

COUNT_FIELDS = [
    "assessment_count",
    "absences",
    "missing_assignments"
]

def validate_student_data(student_data: dict):

    # Validate categorical fields
    for field, allowed_values in VALID_CATEGORIES.items():
        value = student_data.get(field)

        if value not in allowed_values:
            raise ValueError(
                f"{field} must be one of {allowed_values}"
            )

    # Validate scores
    for field in SCORE_FIELDS:
        value = student_data.get(field)

        if value is None or not 0 <= value <= 100:
            raise ValueError(
                f"{field} must be between 0 and 100"
            )

    # Validate percentages
    for field in PERCENTAGE_FIELDS:
        value = student_data.get(field)

        if value is None or not 0 <= value <= 100:
            raise ValueError(
                f"{field} must be between 0 and 100"
            )

    # Validate counts
    for field in COUNT_FIELDS:
        value = student_data.get(field)

        if (
            value is None
            or isinstance(value, bool)
            or not isinstance(value, int)
            or value < 0
        ):
            raise ValueError(
                f"{field} must be a non-negative integer"
            )
def predict_english_risk(student_data: dict) -> dict:
    """
    Predict the probability of a student failing
    the upcoming English examination.
    """
    validate_student_data(student_data)
    missing_features = [
        feature
        for feature in FEATURES
        if feature not in student_data
    ]

    if missing_features:
        raise ValueError(
            f"Missing required features: {missing_features}"
        )

    input_df = pd.DataFrame(
        [student_data],
        columns=FEATURES
    )

    failure_probability = MODEL.predict_proba(
        input_df
    )[0][1]

    probability_percentage = round(
        float(failure_probability) * 100, 2
    )

    return {
        "failure_probability": probability_percentage,
        "risk_classification": (
            "At Risk"
            if failure_probability >= 0.50
            else "Lower Risk"
        ),
        "model_name": MODEL_METADATA["model_name"],
        "model_version": MODEL_METADATA["model_version"],
        "experimental": True
    }
