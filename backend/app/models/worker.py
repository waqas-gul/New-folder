from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base


class Worker(Base):
    __tablename__ = "workers"

    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String, nullable=False)
    trade       = Column(String)          # mason, electrician, plumber, carpenter, etc.
    phone       = Column(String)
    nationality = Column(String)
    daily_wage  = Column(Float, default=0)
    is_active   = Column(Boolean, default=True)
    created_at  = Column(DateTime, server_default=func.now())

    # Relationships
    assignments = relationship("WorkerAssignment", back_populates="worker")
    attendance  = relationship("Attendance", back_populates="worker")
