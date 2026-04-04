from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.finance import Finance
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter()


class FinanceCreate(BaseModel):
    title: str
    amount: float
    description: Optional[str] = None


class FinanceOut(BaseModel):
    id: int
    title: str
    amount: float
    description: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


@router.post("/", response_model=FinanceOut)
def create_finance(data: FinanceCreate, db: Session = Depends(get_db)):
    finance = Finance(**data.dict())
    db.add(finance)
    db.commit()
    db.refresh(finance)
    return finance


@router.get("/", response_model=list[FinanceOut])
def list_finances(db: Session = Depends(get_db)):
    return db.query(Finance).all()


@router.get("/{finance_id}", response_model=FinanceOut)
def get_finance(finance_id: int, db: Session = Depends(get_db)):
    finance = db.query(Finance).filter(Finance.id == finance_id).first()
    if not finance:
        raise HTTPException(status_code=404, detail="Finance record not found")
    return finance


@router.put("/{finance_id}", response_model=FinanceOut)
def update_finance(finance_id: int, data: FinanceCreate, db: Session = Depends(get_db)):
    finance = db.query(Finance).filter(Finance.id == finance_id).first()
    if not finance:
        raise HTTPException(status_code=404, detail="Finance record not found")
    for k, v in data.dict().items():
        setattr(finance, k, v)
    db.commit()
    db.refresh(finance)
    return finance


@router.delete("/{finance_id}")
def delete_finance(finance_id: int, db: Session = Depends(get_db)):
    finance = db.query(Finance).filter(Finance.id == finance_id).first()
    if not finance:
        raise HTTPException(status_code=404, detail="Finance record not found")
    db.delete(finance)
    db.commit()
    return {"message": "Finance record deleted"}
