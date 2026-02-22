from pydantic import BaseModel
from typing import Optional


class WorkerCreate(BaseModel):
    name:        str
    trade:       Optional[str] = None    # mason, electrician, plumber, carpenter, etc.
    phone:       Optional[str] = None
    nationality: Optional[str] = None
    daily_wage:  Optional[float] = 0


class WorkerUpdate(BaseModel):
    name:        Optional[str] = None
    trade:       Optional[str] = None
    phone:       Optional[str] = None
    nationality: Optional[str] = None
    daily_wage:  Optional[float] = None
    is_active:   Optional[bool] = None


class WorkerOut(BaseModel):
    id:          int
    name:        str
    trade:       Optional[str]
    phone:       Optional[str]
    nationality: Optional[str]
    daily_wage:  float
    is_active:   bool

    class Config:
        from_attributes = True
