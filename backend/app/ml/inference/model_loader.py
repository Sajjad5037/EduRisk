
import joblib
from pathlib import Path

MODEL_PATH = (
    Path(__file__).resolve().parents[1]
    / "artifacts"
    / "edurisk_logistic_regression.joblib"
)


def load_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model file not found: {MODEL_PATH}"
        )

    loaded_model = joblib.load(MODEL_PATH)

    # Compatibility fix for the saved Logistic Regression model
    classifier = loaded_model.named_steps["classifier"]

    if not hasattr(classifier, "multi_class"):
        classifier.multi_class = "auto"

    return loaded_model


model = load_model()

print("EduRisk AI model loaded successfully!")
