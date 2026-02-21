# Sample CRUD for Attendance, Expense, Finance, FinanceDocument
# Add operations as needed

from sqlalchemy.orm import Session
from ..models.attendance import Attendance
from ..models.expense import Expense
from ..models.finance_document import FinanceDocument


def create_attendance(db: Session, worker_id: int, date, present: bool = True):
    db_attendance = Attendance(worker_id=worker_id, date=date, present=present)
    db.add(db_attendance)
    db.commit()
    db.refresh(db_attendance)
    return db_attendance


def get_worker_attendance(db: Session, worker_id: int):
    return db.query(Attendance).filter(Attendance.worker_id == worker_id).all()


def create_expense(db: Session, project_id: int, description: str, amount: float, date, category: str):
    db_expense = Expense(project_id=project_id, description=description, amount=amount, date=date, category=category)
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    return db_expense


def get_project_expenses(db: Session, project_id: int):
    return db.query(Expense).filter(Expense.project_id == project_id).all()


def create_finance_document(db: Session, doc_type: str, doc_number: str, customer_name: str, 
                           amount: float, date):
    db_doc = FinanceDocument(doc_type=doc_type, doc_number=doc_number, customer_name=customer_name, 
                            amount=amount, date=date)
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    return db_doc
