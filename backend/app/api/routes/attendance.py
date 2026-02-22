from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.attendance import Attendance
from app.schemas.attendance import AttendanceCreate, AttendanceOut
from datetime import date

router = APIRouter()

@router.post("/", response_model=AttendanceOut)
def mark_attendance(data: AttendanceCreate, db: Session = Depends(get_db)):
    att = Attendance(**data.dict())
    db.add(att)
    db.commit()
    db.refresh(att)
    return att

@router.get("/worker/{worker_id}", response_model=list[AttendanceOut])
def worker_attendance(worker_id: int, db: Session = Depends(get_db)):
    return db.query(Attendance).filter(Attendance.worker_id == worker_id).all()

@router.get("/today")
def today_attendance(db: Session = Depends(get_db)):
    records = db.query(Attendance).filter(Attendance.date == date.today()).all()
    return {"date": str(date.today()), "total": len(records), "records": records}
