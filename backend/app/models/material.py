from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base
import enum


class MaterialUnit(str, enum.Enum):
    piece = "piece"
    kg = "kg"
    meter = "meter"
    cubic_meter = "cubic meter"
    liter = "liter"
    box = "box"
    ton = "ton"


class Material(Base):
    __tablename__ = "materials"

    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String, nullable=False, unique=True, index=True)
    description = Column(String, nullable=True)
    unit        = Column(Enum(MaterialUnit), default=MaterialUnit.piece, nullable=False)
    unit_price  = Column(Float, nullable=False)
    quantity    = Column(Float, default=0, nullable=False)
    created_at  = Column(DateTime, server_default=func.now())

    # Relationships
    project_materials = relationship("ProjectMaterial", back_populates="material")


class ProjectMaterial(Base):
    __tablename__ = "project_materials"

    id          = Column(Integer, primary_key=True, index=True)
    project_id  = Column(Integer, ForeignKey("projects.id"), nullable=False)
    material_id = Column(Integer, ForeignKey("materials.id"), nullable=False)
    quantity    = Column(Float, nullable=False)
    created_at  = Column(DateTime, server_default=func.now())

    # Relationships
    project  = relationship("Project", back_populates="materials_used")
    material = relationship("Material", back_populates="project_materials")
