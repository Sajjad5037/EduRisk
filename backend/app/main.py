from fastapi import FastAPI

from app.api.v1.endpoints import predictions

app = FastAPI(
    title="EduRisk AI",
    description="Student Academic Risk Prediction and Early Intervention Platform",
    version="1.0.0"
)

# Register prediction routes
app.include_router(
    predictions.router,
    prefix="/api/v1/predictions",
    tags=["Predictions"]
)


@app.get("/")
def root():
    return {
        "message": "Welcome to EduRisk AI API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }