
from pydantic import BaseModel, EmailStr, Field
from typing import Dict
from pydantic import BaseModel, Field
from datetime import datetime


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr

    class Config:
        from_attributes = True


class PredictionCreate(BaseModel):
    input_values: Dict[str, float]

    prediction: int = Field(ge=0, le=1)

    probability: float = Field(ge=0, le=100)


class PredictionResponse(BaseModel):
    id: int
    input_values: Dict[str, float]
    prediction: int
    probability: float
    created_at: datetime

    class Config:
        from_attributes = True
