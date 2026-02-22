from sqlalchemy.orm import Session
from ..models.worker import Worker


def create_worker(db: Session, name: str, trade: str = None, phone: str = None, 
                 nationality: str = None, daily_wage: float = 0):
    db_worker = Worker(name=name, trade=trade, phone=phone, nationalism=nationality, daily_wage=daily_wage)
    db.add(db_worker)
    db.commit()
    db.refresh(db_worker)
    return db_worker


def get_worker(db: Session, worker_id: int):
    return db.query(Worker).filter(Worker.id == worker_id).first()


def get_all_workers(db: Session):
    return db.query(Worker).filter(Worker.is_active == True).all()


def update_worker(db: Session, worker_id: int, **kwargs):
    db_worker = db.query(Worker).filter(Worker.id == worker_id).first()
    if db_worker:
        for key, value in kwargs.items():
            if hasattr(db_worker, key):
                setattr(db_worker, key, value)
        db.commit()
        db.refresh(db_worker)
    return db_worker


def delete_worker(db: Session, worker_id: int):
    db_worker = db.query(Worker).filter(Worker.id == worker_id).first()
    if db_worker:
        db_worker.is_active = False
        db.commit()
    return db_worker
