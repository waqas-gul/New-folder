from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base


class Customer(Base):
    __tablename__ = "customers"

    id           = Column(Integer, primary_key=True, index=True)
    name         = Column(String, nullable=False)
    email        = Column(String, unique=True, index=True, nullable=False)
    phone        = Column(String, nullable=True)
    address      = Column(String, nullable=True)
    company_name = Column(String, nullable=True)
    created_at   = Column(DateTime, server_default=func.now())

    # Relationships
    projects = relationship("Project", back_populates="customer")
