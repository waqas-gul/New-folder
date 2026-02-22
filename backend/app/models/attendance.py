from sqlalchemy import Column, Integer, Date, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from ..core.database import Base


class Attendance(Base):
    __tablename__ = "attendance"

    id        = Column(Integer, primary_key=True, index=True)
    worker_id = Column(Integer, ForeignKey("workers.id"))
    date      = Column(Date, nullable=False)
    present   = Column(Boolean, default=True)

    # Relationships
    worker = relationship("Worker", back_populates="attendance")
