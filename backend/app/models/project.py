from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base
import enum


class ProjectStatus(str, enum.Enum):
    active    = "active"
    completed = "completed"
    on_hold   = "on_hold"


class Project(Base):
    __tablename__ = "projects"

    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String, nullable=False)
    location   = Column(String)
    start_date = Column(Date)
    end_date   = Column(Date)
    budget     = Column(Float, default=0)
    status     = Column(Enum(ProjectStatus), default=ProjectStatus.active)
    manager_id = Column(Integer, ForeignKey("users.id"))
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    manager  = relationship("User", back_populates="projects")
    customer = relationship("Customer", back_populates="projects")
    workers  = relationship("WorkerAssignment", back_populates="project")
    expenses = relationship("Expense", back_populates="project")
    materials_used = relationship("ProjectMaterial", back_populates="project")
