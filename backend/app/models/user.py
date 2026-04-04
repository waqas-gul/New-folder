from sqlalchemy import Column, Integer, String, Boolean, Enum, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base
import enum


class UserRole(str, enum.Enum):
    admin = "admin"
    project_manager = "project_manager"
    accountant = "accountant"
    worker = "worker"


class User(Base):
    __tablename__ = "users"

    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String, nullable=False)
    email       = Column(String, unique=True, index=True, nullable=False)
    password    = Column(String, nullable=False)
    role        = Column(Enum(UserRole), default=UserRole.project_manager)
    is_active   = Column(Boolean, default=True)
    phone       = Column(String, nullable=True)
    skill       = Column(String, nullable=True)
    hourly_rate = Column(Integer, nullable=True)
    created_at  = Column(DateTime, server_default=func.now())

    # Relationships - use lazy loading to avoid circular imports
    projects   = relationship("Project", back_populates="manager", lazy="select")
