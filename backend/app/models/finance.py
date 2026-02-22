from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from ..core.database import Base


class Finance(Base):
    __tablename__ = "finances"

    id          = Column(Integer, primary_key=True, index=True)
    title       = Column(String, nullable=False)
    amount      = Column(Float, default=0)
    description = Column(String)
    created_at  = Column(DateTime, server_default=func.now())
