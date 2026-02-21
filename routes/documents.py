from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.finance_document import FinanceDocument
from app.schemas.finance_document import DocumentCreate, DocumentOut
from app.services.pdf_generator import generate_document
import random, os
from datetime import date

router = APIRouter()

def _doc_number(doc_type: str) -> str:
    prefix = {"quotation": "QT", "invoice": "INV", "payment_voucher": "PV",
              "receipt_voucher": "RV", "lh": "LH"}.get(doc_type, "DOC")
    return f"{prefix}-{date.today().strftime('%Y%m')}-{random.randint(1000,9999)}"

@router.post("/generate", response_model=DocumentOut)
def generate(data: DocumentCreate, db: Session = Depends(get_db)):
    """Generate a PDF document and save record in DB"""
    doc_number = _doc_number(data.doc_type)
    total = data.amount + data.vat_amount

    pdf_data = data.dict()
    pdf_data["doc_number"] = doc_number
    try:
        pdf_path = generate_document(data.doc_type, pdf_data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    doc = FinanceDocument(
        doc_type=data.doc_type,
        doc_number=doc_number,
        customer_name=data.customer_name,
        project_id=data.project_id,
        amount=data.amount,
        vat_amount=data.vat_amount,
        total_amount=total,
        description=data.description,
        date=data.date,
        pdf_path=pdf_path,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc

@router.get("/", response_model=list[DocumentOut])
def list_documents(doc_type: str = None, db: Session = Depends(get_db)):
    q = db.query(FinanceDocument)
    if doc_type:
        q = q.filter(FinanceDocument.doc_type == doc_type)
    return q.all()

@router.get("/{doc_id}/download")
def download(doc_id: int, db: Session = Depends(get_db)):
    doc = db.query(FinanceDocument).filter(FinanceDocument.id == doc_id).first()
    if not doc or not doc.pdf_path or not os.path.exists(doc.pdf_path):
        raise HTTPException(404, "PDF not found")
    return FileResponse(doc.pdf_path, media_type="application/pdf",
                        filename=os.path.basename(doc.pdf_path))
