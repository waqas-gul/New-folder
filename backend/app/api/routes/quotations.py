from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from datetime import date
import os

from app.core.database import get_db
from app.models.quotation import Quotation, QuotationItem
from app.models.invoice import Invoice, InvoiceItem
from app.schemas.quotation import QuotationCreate, QuotationOut, QuotationUpdate, QuotationItemCreate
from app.schemas.invoice import InvoiceCreate, InvoiceOut

router = APIRouter()


def _next_quotation_no(db: Session) -> str:
    """Generate next quotation number: QTN-YYYY-NNNN"""
    year = date.today().year
    prefix = f"QTN-{year}-"
    row = (
        db.query(Quotation.quotation_no)
        .filter(Quotation.quotation_no.like(f"{prefix}%"))
        .order_by(Quotation.quotation_no.desc())
        .first()
    )
    if not row:
        seq = 1
    else:
        try:
            seq = int(row[0].split("-")[-1]) + 1
        except (IndexError, ValueError):
            seq = 1
    return f"{prefix}{seq:04d}"


@router.get("/", response_model=list[QuotationOut])
def list_quotations(db: Session = Depends(get_db)):
    return db.query(Quotation).order_by(Quotation.created_at.desc()).all()


@router.post("/", response_model=QuotationOut)
def create_quotation(data: QuotationCreate, db: Session = Depends(get_db)):
    quotation_no = _next_quotation_no(db)
    subtotal = sum(it.amount for it in data.items)
    subtotal = round(subtotal, 2)

    q = Quotation(
        quotation_no=quotation_no,
        date=data.date,
        bill_to=data.bill_to,
        to_person=data.to_person,
        invoice_reference_no=data.invoice_reference_no,
        currency=data.currency,
        subtotal=subtotal,
        amount_in_words=data.amount_in_words,
        prepared_by=data.prepared_by,
        receiver_sign=data.receiver_sign,
        company_sign=data.company_sign,
    )
    db.add(q)
    db.flush()
    for i, it in enumerate(data.items, 1):
        db.add(QuotationItem(quotation_id=q.id, s_no=i, description=it.description, amount=it.amount))
    db.commit()
    db.refresh(q)
    return q


@router.get("/by-no/{quotation_no}", response_model=QuotationOut)
def get_quotation_by_no(quotation_no: str, db: Session = Depends(get_db)):
    q = db.query(Quotation).filter(Quotation.quotation_no == quotation_no).first()
    if not q:
        raise HTTPException(status_code=404, detail="Quotation not found")
    return q


@router.get("/{quotation_id}/pdf")
def get_quotation_pdf(quotation_id: int, db: Session = Depends(get_db)):
    from app.services.pdf_generator import generate_quotation_pdf

    q = db.query(Quotation).filter(Quotation.id == quotation_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Quotation not found")
    try:
        path = generate_quotation_pdf(q)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")
    if not path or not os.path.exists(path):
        raise HTTPException(status_code=500, detail="PDF file not created")
    return FileResponse(
        path,
        media_type="application/pdf",
        filename=f"{q.quotation_no}.pdf",
        headers={"Content-Disposition": f'attachment; filename="{q.quotation_no}.pdf"'},
    )


@router.get("/{quotation_id}", response_model=QuotationOut)
def get_quotation(quotation_id: int, db: Session = Depends(get_db)):
    q = db.query(Quotation).filter(Quotation.id == quotation_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Quotation not found")
    return q


@router.put("/{quotation_id}", response_model=QuotationOut)
def update_quotation(quotation_id: int, data: QuotationUpdate, db: Session = Depends(get_db)):
    q = db.query(Quotation).filter(Quotation.id == quotation_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Quotation not found")

    if data.date is not None:
        q.date = data.date
    if data.bill_to is not None:
        q.bill_to = data.bill_to
    if data.to_person is not None:
        q.to_person = data.to_person
    if data.invoice_reference_no is not None:
        q.invoice_reference_no = data.invoice_reference_no
    if data.currency is not None:
        q.currency = data.currency
    if data.amount_in_words is not None:
        q.amount_in_words = data.amount_in_words
    if data.prepared_by is not None:
        q.prepared_by = data.prepared_by
    if data.receiver_sign is not None:
        q.receiver_sign = data.receiver_sign
    if data.company_sign is not None:
        q.company_sign = data.company_sign

    if data.items is not None:
        db.query(QuotationItem).filter(QuotationItem.quotation_id == quotation_id).delete()
        subtotal = 0
        for i, it in enumerate(data.items, 1):
            db.add(QuotationItem(quotation_id=q.id, s_no=i, description=it.description, amount=it.amount))
            subtotal += it.amount
        q.subtotal = round(subtotal, 2)

    db.commit()
    db.refresh(q)
    return q


@router.delete("/{quotation_id}")
def delete_quotation(quotation_id: int, db: Session = Depends(get_db)):
    q = db.query(Quotation).filter(Quotation.id == quotation_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Quotation not found")
    db.delete(q)
    db.commit()
    return {"message": "Quotation deleted"}


def _next_invoice_no(db: Session) -> str:
    year = date.today().year
    prefix = f"INV-{year}-"
    row = (
        db.query(Invoice.invoice_no)
        .filter(Invoice.invoice_no.like(f"{prefix}%"))
        .order_by(Invoice.invoice_no.desc())
        .first()
    )
    if not row:
        seq = 1
    else:
        try:
            seq = int(row[0].split("-")[-1]) + 1
        except (IndexError, ValueError):
            seq = 1
    return f"{prefix}{seq:04d}"


@router.post("/{quotation_id}/convert-to-invoice", response_model=InvoiceOut)
def convert_to_invoice(quotation_id: int, db: Session = Depends(get_db)):
    """Create invoice from quotation data."""
    q = db.query(Quotation).filter(Quotation.id == quotation_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Quotation not found")

    invoice_no = _next_invoice_no(db)
    items_data = []
    for it in sorted(q.items, key=lambda x: x.s_no):
        amount = it.amount
        items_data.append({
            "s_no": it.s_no,
            "description": it.description,
            "quantity": 1,
            "rate": amount,
            "per": "Unit",
            "vat_percent": 0,
            "amount": amount,
            "vat_amount": 0,
            "total": amount,
        })

    inv = Invoice(
        invoice_no=invoice_no,
        customer_name=q.bill_to or "From Quotation",
        bill_to_address=q.bill_to,
        invoice_date=q.date,
        currency=q.currency,
        subtotal=q.subtotal,
        vat_total=0,
        total_incl_vat=q.subtotal,
        amount_in_words=q.amount_in_words,
        prepared_by=q.prepared_by,
    )
    db.add(inv)
    db.flush()
    for row in items_data:
        db.add(InvoiceItem(invoice_id=inv.id, **row))
    db.commit()
    db.refresh(inv)
    return inv
