
import pandas as pd
from io import BytesIO


ENGLISH_REQUIRED_COLUMNS = [
    "student_id",
    "student_name",
    "class_name",
    "academic_year",
    "term",
    "exam_cycle",
    "previous_exam_score",
    "previous_term_average",
    "english_test_average",
    "class_assessment_average",
    "assignment_average",
    "mock_exam_score",
    "assessment_count",
    "attendance_percentage",
    "absences",
    "homework_completion_percentage",
    "missing_assignments",
    "recent_performance_trend",
]

OPTIONAL_SCORE_COLUMNS = [
    "previous_exam_score",
    "previous_term_average",
    "english_test_average",
    "class_assessment_average",
    "assignment_average",
    "mock_exam_score",
]

PERCENTAGE_COLUMNS = [
    "attendance_percentage",
    "homework_completion_percentage",
]

COUNT_COLUMNS = [
    "assessment_count",
    "absences",
    "missing_assignments",
]

VALID_CATEGORIES = {
    "term": ["Term 1", "Term 2", "Term 3"],
    "exam_cycle": ["Mid-Year", "Final"],
    "recent_performance_trend": [
        "Improving",
        "Stable",
        "Declining",
    ],
}


def validate_english_csv(file_content: bytes) -> dict:
    """
    Read and validate an English examination CSV file.
    Return a preview and validation summary.
    """

    try:
        df = pd.read_csv(BytesIO(file_content))
    except Exception as exc:
        raise ValueError(f"Unable to read CSV file: {exc}")

    if df.empty:
        raise ValueError("The uploaded CSV contains no student records.")

    if df.columns.duplicated().any():
        raise ValueError("The CSV contains duplicate column names.")

    missing_columns = [
        col for col in ENGLISH_REQUIRED_COLUMNS
        if col not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {missing_columns}"
        )

    extra_columns = [
        col for col in df.columns
        if col not in ENGLISH_REQUIRED_COLUMNS
    ]

    if extra_columns:
        raise ValueError(
            f"Unexpected columns: {extra_columns}"
        )

    df = df[ENGLISH_REQUIRED_COLUMNS].copy()

    # Check required student information.
    for column in ["student_id", "student_name", "class_name"]:
        if df[column].isna().any():
            raise ValueError(
                f"{column} contains missing values."
            )

        if df[column].astype(str).str.strip().eq("").any():
            raise ValueError(
                f"{column} contains empty values."
            )

    # Student IDs must be unique within the uploaded file.
    if df["student_id"].duplicated().any():
        raise ValueError("Duplicate student IDs found.")

    # Validate categories.
    for column, allowed_values in VALID_CATEGORIES.items():
        invalid_values = (
            set(df[column].dropna().astype(str))
            - set(allowed_values)
        )

        if invalid_values:
            raise ValueError(
                f"Invalid values in {column}: {invalid_values}"
            )

        if df[column].isna().any():
            raise ValueError(
                f"{column} contains missing values."
            )

    # Validate optional academic scores.
    for column in OPTIONAL_SCORE_COLUMNS:
        df[column] = pd.to_numeric(
            df[column], errors="coerce"
        )

        if df[column].isna().sum() > 0:
            # Empty values are allowed; invalid text is not.
            pass

        invalid = df[column].notna() & (
            (df[column] < 0) | (df[column] > 100)
        )

        if invalid.any():
            raise ValueError(
                f"{column} must contain values between 0 and 100."
            )

    # Validate percentages.
    for column in PERCENTAGE_COLUMNS:
        df[column] = pd.to_numeric(
            df[column], errors="coerce"
        )

        if df[column].isna().any():
            raise ValueError(
                f"{column} contains missing or invalid values."
            )

        if ((df[column] < 0) | (df[column] > 100)).any():
            raise ValueError(
                f"{column} must be between 0 and 100."
            )

    # Validate non-negative integer counts.
    for column in COUNT_COLUMNS:
        values = pd.to_numeric(
            df[column], errors="coerce"
        )

        if values.isna().any():
            raise ValueError(
                f"{column} contains missing or invalid values."
            )

        if ((values < 0) | (values % 1 != 0)).any():
            raise ValueError(
                f"{column} must contain non-negative whole numbers."
            )

        df[column] = values.astype(int)

    # Validate academic year.
    academic_year = pd.to_numeric(
        df["academic_year"], errors="coerce"
    )

    if academic_year.isna().any() or (
        (academic_year < 2000) | (academic_year > 2100)
    ).any():
        raise ValueError("Invalid academic_year values.")

    df["academic_year"] = academic_year.astype(int)

    # Convert missing optional scores to None for JSON.
    df = df.astype(object).where(pd.notna(df), None)

    return {
        "total_students": len(df),
        "columns": ENGLISH_REQUIRED_COLUMNS,
        "preview": df.head(10).to_dict(orient="records"),
        "records": df.to_dict(orient="records"),
        "validation_status": "passed",
        "message": "CSV validated successfully."
    }
