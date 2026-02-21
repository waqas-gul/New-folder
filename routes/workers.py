from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.worker import Worker
from app.models.worker_assignment import WorkerAssignment
from app.schemas.worker import WorkerCreate, WorkerOut

router = APIRouter()

@router.post("/", response_model=WorkerOut)
def create_worker(data: WorkerCreate, db: Session = Depends(get_db)):
    worker = Worker(**data.dict())
    db.add(worker)
    db.commit()
    db.refresh(worker)
    return worker

@router.get("/", response_model=list[WorkerOut])
def list_workers(db: Session = Depends(get_db)):
    return db.query(Worker).all()

@router.get("/{worker_id}", response_model=WorkerOut)
def get_worker(worker_id: int, db: Session = Depends(get_db)):
    w = db.query(Worker).filter(Worker.id == worker_id).first()
    if not w:
        raise HTTPException(404, "Worker not found")
    return w

@router.put("/{worker_id}", response_model=WorkerOut)
def update_worker(worker_id: int, data: WorkerCreate, db: Session = Depends(get_db)):
    w = db.query(Worker).filter(Worker.id == worker_id).first()
    if not w:
        raise HTTPException(404, "Worker not found")
    for k, v in data.dict().items():
        setattr(w, k, v)
    db.commit()
    db.refresh(w)
    return w

@router.delete("/{worker_id}")
def delete_worker(worker_id: int, db: Session = Depends(get_db)):
    w = db.query(Worker).filter(Worker.id == worker_id).first()
    if not w:
        raise HTTPException(404, "Worker not found")
    db.delete(w)
    db.commit()
    return {"message": "Deleted"}

@router.post("/{worker_id}/assign/{project_id}")
def assign_to_project(worker_id: int, project_id: int, db: Session = Depends(get_db)):
    from datetime import date
    assignment = WorkerAssignment(worker_id=worker_id, project_id=project_id, assigned_date=date.today())
    db.add(assignment)
    db.commit()
    return {"message": "Worker assigned to project"}
