from pydantic import BaseModel
from datetime import date


class AttendanceCreate(BaseModel):
    worker_id: int
    date:      date
    present:   bool = True


class AttendanceOut(BaseModel):
    id:        int
    worker_id: int
    date:      date
    present:   bool

    class Config:
        from_attributes = True
