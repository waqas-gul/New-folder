from sqlalchemy.orm import Session
from ..models.project import Project, ProjectStatus


def create_project(db: Session, name: str, location: str = None, budget: float = 0, manager_id: int = None):
    db_project = Project(name=name, location=location, budget=budget, manager_id=manager_id)
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project


def get_project(db: Session, project_id: int):
    return db.query(Project).filter(Project.id == project_id).first()


def get_all_projects(db: Session):
    return db.query(Project).all()


def update_project(db: Session, project_id: int, **kwargs):
    db_project = db.query(Project).filter(Project.id == project_id).first()
    if db_project:
        for key, value in kwargs.items():
            if hasattr(db_project, key):
                setattr(db_project, key, value)
        db.commit()
        db.refresh(db_project)
    return db_project


def get_projects_by_manager(db: Session, manager_id: int):
    return db.query(Project).filter(Project.manager_id == manager_id).all()


def delete_project(db: Session, project_id: int):
    db_project = db.query(Project).filter(Project.id == project_id).first()
    if db_project:
        db.delete(db_project)
        db.commit()
    return db_project
