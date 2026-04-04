from pydantic import BaseModel
from datetime import datetime


class MaterialCreate(BaseModel):
    name: str
    description: str | None = None
    unit: str = "piece"
    unit_price: float
    quantity: float = 0


class MaterialUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    unit: str | None = None
    unit_price: float | None = None
    quantity: float | None = None


class MaterialOut(BaseModel):
    id: int
    name: str
    description: str | None = None
    unit: str
    unit_price: float
    quantity: float
    created_at: datetime

    class Config:
        from_attributes = True


class ProjectMaterialCreate(BaseModel):
    material_id: int
    quantity: float


class ProjectMaterialOut(BaseModel):
    id: int
    project_id: int
    material_id: int
    quantity: float
    material: MaterialOut
    created_at: datetime

    class Config:
        from_attributes = True
