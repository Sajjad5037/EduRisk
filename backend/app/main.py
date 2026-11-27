
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.endpoints import predictions, auth, datasets

app = FastAPI(
    title="EduRisk AI",
    description="Student Academic Risk Prediction and Early Intervention Platform",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(
    predictions.router,
    prefix="/api/v1/predictions",
    tags=["Predictions"]
)

app.include_router(
    auth.router,
    prefix="/api/v1/auth",
    tags=["Authentication"]
)

app.include_router(
    datasets.router,
    prefix="/api/v1/datasets",
    tags=["Dataset Management"]
)


@app.get("/")
def root():
    return {
        "message": "Welcome to EduRisk AI API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}
