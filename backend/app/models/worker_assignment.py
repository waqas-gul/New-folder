from sqlalchemy import Column, Integer, Date, ForeignKey
from sqlalchemy.orm import relationship
from ..core.database import Base


class WorkerAssignment(Base):
    __tablename__ = "worker_assignments"

    id            = Column(Integer, primary_key=True, index=True)
    worker_id     = Column(Integer, ForeignKey("workers.id"))
    project_id    = Column(Integer, ForeignKey("projects.id"))
    assigned_date = Column(Date)

    # Relationships
    worker  = relationship("Worker", back_populates="assignments")
    project = relationship("Project", back_populates="workers")
