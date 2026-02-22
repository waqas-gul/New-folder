from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.project import Project
from app.models.worker_assignment import WorkerAssignment
from app.schemas.project import ProjectCreate, ProjectOut, ProjectUpdate

router = APIRouter()


@router.post("/", response_model=ProjectOut)
def create_project(data: ProjectCreate, db: Session = Depends(get_db)):
    """Create a new project and assign workers"""
    worker_ids = data.dict().pop("worker_ids", [])
    
    project = Project(**data.dict())
    db.add(project)
    db.commit()
    db.refresh(project)
    
    # Assign workers to project
    for worker_id in worker_ids:
        assignment = WorkerAssignment(project_id=project.id, worker_id=worker_id)
        db.add(assignment)
    db.commit()
    db.refresh(project)
    
    return project


@router.get("/available-workers")
def get_available_workers(db: Session = Depends(get_db)):
    """Get workers not assigned to any project"""
    from app.models.worker import Worker
    
    # Get all workers that are NOT in any active assignment
    assigned_worker_ids = db.query(WorkerAssignment.worker_id).filter(
        WorkerAssignment.project_id.isnot(None)
    ).distinct().all()
    
    assigned_ids = [w[0] for w in assigned_worker_ids]
    
    available = db.query(Worker).filter(~Worker.id.in_(assigned_ids)).all() if assigned_ids else db.query(Worker).all()
    
    return [{"id": w.id, "name": w.name, "skill": w.skill} for w in available]


@router.get("/", response_model=list[ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    """Get all projects"""
    return db.query(Project).all()


@router.get("/{project_id}", response_model=ProjectOut)
def get_project(project_id: int, db: Session = Depends(get_db)):
    """Get project by ID"""
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    return p


@router.put("/{project_id}", response_model=ProjectOut)
def update_project(project_id: int, data: ProjectUpdate, db: Session = Depends(get_db)):
    """Update project and workers"""
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    
    worker_ids = data.dict().pop("worker_ids", None)
    
    # Update project fields
    for k, v in data.dict(exclude_unset=True).items():
        if v is not None:
            setattr(p, k, v)
    
    # Update workers if provided
    if worker_ids is not None:
        # Remove old assignments
        db.query(WorkerAssignment).filter(WorkerAssignment.project_id == project_id).delete()
        
        # Add new assignments
        for worker_id in worker_ids:
            assignment = WorkerAssignment(project_id=project_id, worker_id=worker_id)
            db.add(assignment)
    
    db.commit()
    db.refresh(p)
    return p


@router.delete("/{project_id}")
def delete_project(project_id: int, db: Session = Depends(get_db)):
    """Delete project and remove worker assignments"""
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Remove worker assignments
    db.query(WorkerAssignment).filter(WorkerAssignment.project_id == project_id).delete()
    
    db.delete(p)
    db.commit()
    return {"message": "Project deleted successfully"}
