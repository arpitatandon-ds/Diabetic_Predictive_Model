import os
from fastapi import FastAPI

from database import engine, Base
import models
from auth import router as auth_router
from prediction import router as prediction_router
from fastapi.middleware.cors import CORSMiddleware

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Diabetes Prediction API",
    description="Backend for Diabetes Prediction Application",
    version="1.0.0"
)

frontend_url = os.getenv("FRONTEND_URL")

allowed_origins = [
    "http://localhost:5173",
    "http://localhost:5174",
]

if frontend_url:
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(prediction_router)


@app.get("/")
def home():
    return {
        "message": "Diabetes Prediction API is running!"
    }
