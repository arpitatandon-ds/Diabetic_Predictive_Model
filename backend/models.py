
from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime

from database import Base
from sqlalchemy import ForeignKey, Float, JSON



class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    input_values = Column(JSON, nullable=False)

    prediction = Column(Integer, nullable=False)

    probability = Column(Float, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)

