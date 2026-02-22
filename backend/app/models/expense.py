from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from sqlalchemy.orm import relationship
from ..core.database import Base


class Expense(Base):
    __tablename__ = "expenses"

    id          = Column(Integer, primary_key=True, index=True)
    project_id  = Column(Integer, ForeignKey("projects.id"))
    description = Column(String)
    amount      = Column(Float, default=0)
    date        = Column(Date)
    category    = Column(String)   # material | labour | equipment | other

    # Relationships
    project = relationship("Project", back_populates="expenses")
