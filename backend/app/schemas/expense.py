from pydantic import BaseModel
from datetime import date


class ExpenseCreate(BaseModel):
    project_id:  int
    description: str
    amount:      float
    date:        date
    category:    str    # material | labour | equipment | other


class ExpenseOut(BaseModel):
    id:          int
    project_id:  int
    description: str
    amount:      float
    date:        date
    category:    str

    class Config:
        from_attributes = True
