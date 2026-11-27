
import pandas as pd

# Identification column — not used by the ML model.
IDENTIFICATION_COLUMNS = [
    "student_code",
]

# Exact 31 features expected by our trained Logistic Regression pipeline.
MODEL_FEATURE_COLUMNS = [
    "school",
    "age",
    "address",
    "famsize",
    "Pstatus",
    "Medu",
    "Fedu",
    "Mjob",
    "Fjob",
    "reason",
    "guardian",
    "traveltime",
    "studytime",
    "failures",
    "schoolsup",
    "famsup",
    "paid",
    "activities",
    "nursery",
    "higher",
    "internet",
    "romantic",
    "famrel",
    "freetime",
    "goout",
    "Dalc",
    "Walc",
    "health",
    "absences",
    "G1",
    "G2",
]

# Identification columns come first, followed by model features.
TEMPLATE_COLUMNS = IDENTIFICATION_COLUMNS + MODEL_FEATURE_COLUMNS


def generate_dataset_template():
    """
    Generate an empty CSV template with the exact
    columns required for EduRisk AI student predictions.
    """

    template_df = pd.DataFrame(columns=TEMPLATE_COLUMNS)

    return template_df.to_csv(index=False)



# --------------------------------------------------
# English Final Examination Prediction Template
# --------------------------------------------------

ENGLISH_TEMPLATE_COLUMNS = [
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


def generate_english_dataset_template():
    """
    Generate an empty CSV template for English
    Final Examination Risk Prediction.
    """

    template_df = pd.DataFrame(
        columns=ENGLISH_TEMPLATE_COLUMNS
    )

    return template_df.to_csv(index=False)

