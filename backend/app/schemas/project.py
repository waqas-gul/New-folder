from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime
from enum import Enum


class ProjectStatus(str, Enum):
    active    = "active"
    completed = "completed"
    on_hold   = "on_hold"


class ProjectCreate(BaseModel):
    name:       str
    location:   Optional[str] = None
    start_date: Optional[date] = None
    end_date:   Optional[date] = None
    budget:     Optional[float] = 0
    manager_id: Optional[int] = None
    customer_id: Optional[int] = None
    worker_ids: Optional[list[int]] = []


class ProjectUpdate(BaseModel):
    name:       Optional[str] = None
    location:   Optional[str] = None
    start_date: Optional[date] = None
    end_date:   Optional[date] = None
    budget:     Optional[float] = None
    status:     Optional[ProjectStatus] = None
    manager_id: Optional[int] = None
    customer_id: Optional[int] = None
    worker_ids: Optional[list[int]] = []


class ProjectOut(BaseModel):
    id:          int
    name:        str
    location:    Optional[str]
    start_date:  Optional[date]
    end_date:    Optional[date]
    budget:      float
    status:      ProjectStatus
    manager_id:  Optional[int]
    customer_id: Optional[int]
    worker_ids:  Optional[list[int]] = []
    created_at:  datetime

    class Config:
        from_attributes = True


class ProjectDetailOut(BaseModel):
    """Clean project details for detail page."""
    id:         int
    name:       str
    location:   Optional[str] = None
    client:     Optional[str] = None
    manager:    Optional[str] = None
    budget:     float
    start_date: Optional[date] = None
    end_date:   Optional[date] = None
    status:     ProjectStatus
    worker_ids: Optional[list[int]] = []
    created_at: datetime
