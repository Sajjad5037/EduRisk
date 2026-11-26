
import pandas as pd

from app.ml.inference.model_loader import model


def predict_student_risk(student_data: dict):
    input_df = pd.DataFrame([student_data])

    prediction = model.predict(input_df)[0]
    probabilities = model.predict_proba(input_df)[0]

    failure_probability = float(probabilities[1])

    # Classify academic risk
    if failure_probability < 0.30:
        risk_level = "Low"
    elif failure_probability <= 0.60:
        risk_level = "Moderate"
    else:
        risk_level = "High"

    return {
        "prediction": int(prediction),
        "outcome": "Fail" if prediction == 1 else "Pass",
        "failure_probability": round(failure_probability, 4),
        "risk_level": risk_level
    }
