from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.core.database import get_db
from app.models.project import Project
from app.models.worker_assignment import WorkerAssignment
from app.schemas.project import ProjectCreate, ProjectOut, ProjectUpdate, ProjectDetailOut

router = APIRouter()


def _attach_worker_ids(project, db: Session):
    """Populate worker_ids on project from WorkerAssignment for API response."""
    assignments = db.query(WorkerAssignment.worker_id).filter(
        WorkerAssignment.project_id == project.id
    ).all()
    project.worker_ids = [a[0] for a in assignments]
    return project


@router.post("/", response_model=ProjectOut)
def create_project(data: ProjectCreate, db: Session = Depends(get_db)):
    """Create a new project and assign workers"""
    project_data = data.dict()
    worker_ids = project_data.pop("worker_ids", [])
    
    project = Project(**project_data)
    db.add(project)
    db.commit()
    db.refresh(project)
    
    # Assign workers to project
    for worker_id in worker_ids:
        assignment = WorkerAssignment(project_id=project.id, worker_id=worker_id)
        db.add(assignment)
    db.commit()
    db.refresh(project)
    
    return _attach_worker_ids(project, db)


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
    
    return [{"id": w.id, "name": w.name, "skill": w.trade or ""} for w in available]


@router.get("/", response_model=list[ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    """Get all projects"""
    projects = db.query(Project).all()
    return [_attach_worker_ids(p, db) for p in projects]


@router.get("/{project_id}", response_model=ProjectDetailOut)
def get_project(project_id: int, db: Session = Depends(get_db)):
    """Get full project details for detail page."""
    p = db.query(Project).options(
        joinedload(Project.customer),
        joinedload(Project.manager),
        joinedload(Project.workers),
    ).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    client = p.customer.name if p.customer else None
    manager = p.manager.name if p.manager else None
    worker_ids = [a.worker_id for a in p.workers]
    return ProjectDetailOut(
        id=p.id,
        name=p.name,
        location=p.location,
        client=client,
        manager=manager,
        budget=p.budget,
        start_date=p.start_date,
        end_date=p.end_date,
        status=p.status,
        worker_ids=worker_ids,
        created_at=p.created_at,
    )


@router.put("/{project_id}", response_model=ProjectOut)
def update_project(project_id: int, data: ProjectUpdate, db: Session = Depends(get_db)):
    """Update project and workers"""
    p = db.query(Project).filter(Project.id == project_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    
    update_dict = data.dict(exclude_unset=True)
    worker_ids = update_dict.pop("worker_ids", None)
    
    # Update project fields (exclude worker_ids - not a DB column)
    nullable_keys = {"manager_id", "customer_id", "location", "start_date", "end_date", "budget", "status"}
    for k, v in update_dict.items():
        if v is not None or k in nullable_keys:
            setattr(p, k, v)
    
    # Update workers if provided
    if worker_ids is not None:
        db.query(WorkerAssignment).filter(WorkerAssignment.project_id == project_id).delete()
        for worker_id in worker_ids:
            assignment = WorkerAssignment(project_id=project_id, worker_id=worker_id)
            db.add(assignment)
    
    db.commit()
    db.refresh(p)
    return _attach_worker_ids(p, db)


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
