from pydantic import BaseModel, Field


class StudentPredictionResponse(BaseModel):
    prediction: int
    outcome: str
    failure_probability: float
    risk_level: str


class StudentPredictionRequest(BaseModel):

    # Student information
    school: str
    age: int = Field(ge=15, le=22)
    address: str
    famsize: str
    Pstatus: str

    # Parents' education and occupation
    Medu: int = Field(ge=0, le=4)
    Fedu: int = Field(ge=0, le=4)
    Mjob: str
    Fjob: str

    # Student circumstances
    reason: str
    guardian: str
    traveltime: int = Field(ge=1, le=4)
    studytime: int = Field(ge=1, le=4)
    failures: int = Field(ge=0, le=3)

    # Additional support and activities
    schoolsup: str
    famsup: str
    paid: str
    activities: str
    nursery: str
    higher: str
    internet: str
    romantic: str

    # Student lifestyle and wellbeing
    famrel: int = Field(ge=1, le=5)
    freetime: int = Field(ge=1, le=5)
    goout: int = Field(ge=1, le=5)
    Dalc: int = Field(ge=1, le=5)
    Walc: int = Field(ge=1, le=5)
    health: int = Field(ge=1, le=5)
    absences: int = Field(ge=0)

    # Previous academic grades
    G1: int = Field(ge=0, le=20)
    G2: int = Field(ge=0, le=20)