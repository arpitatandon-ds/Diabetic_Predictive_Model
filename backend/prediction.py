
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models import Prediction, User
from schemas import PredictionCreate, PredictionResponse
from auth import get_current_user
from fastapi import APIRouter, Depends, HTTPException

router = APIRouter(prefix="/predictions", tags=["Predictions"])


@router.post("/", response_model=PredictionResponse)
def save_prediction(
    prediction_data: PredictionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_prediction = Prediction(
        user_id=current_user.id,
        input_values=prediction_data.input_values,
        prediction=prediction_data.prediction,
        probability=prediction_data.probability
    )

    db.add(new_prediction)
    db.commit()
    db.refresh(new_prediction)

    return new_prediction


@router.get("/", response_model=List[PredictionResponse])
def get_prediction_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return (
        db.query(Prediction)
        .filter(Prediction.user_id == current_user.id)
        .order_by(Prediction.created_at.desc())
        .all()
    )


@router.delete("/")
def clear_prediction_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    deleted_count = (
        db.query(Prediction)
        .filter(Prediction.user_id == current_user.id)
        .delete(synchronize_session=False)
    )

    db.commit()

    return {
        "message": "Prediction history cleared successfully",
        "deleted_count": deleted_count
    }
