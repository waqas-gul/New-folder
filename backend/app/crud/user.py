from sqlalchemy.orm import Session
from ..models.user import User


def create_user(db: Session, name: str, email: str, hashed_password: str, role: str = "project_manager"):
    db_user = User(name=name, email=email, password=hashed_password, role=role)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def get_user(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()


def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.email == email).first()


def get_all_users(db: Session):
    return db.query(User).all()


def update_user(db: Session, user_id: int, **kwargs):
    db_user = db.query(User).filter(User.id == user_id).first()
    if db_user:
        for key, value in kwargs.items():
            if hasattr(db_user, key):
                setattr(db_user, key, value)
        db.commit()
        db.refresh(db_user)
    return db_user


def delete_user(db: Session, user_id: int):
    db_user = db.query(User).filter(User.id == user_id).first()
    if db_user:
        db.delete(db_user)
        db.commit()
    return db_user
