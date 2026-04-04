from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from datetime import date
import os

from app.core.database import get_db
from app.models.invoice import Invoice, InvoiceItem
from app.schemas.invoice import InvoiceCreate, InvoiceOut, InvoiceItemCreate, InvoiceItemOut

router = APIRouter()


def _next_invoice_no(db: Session) -> str:
    """Generate next invoice number: INV-YYYY-NNNN"""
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


def _compute_item(qty: float, rate: float, vat_percent: float) -> tuple[float, float, float]:
    amount = round(qty * rate, 2)
    vat_amount = round(amount * (vat_percent / 100), 2)
    total = round(amount + vat_amount, 2)
    return amount, vat_amount, total


@router.get("/", response_model=list[InvoiceOut])
def list_invoices(db: Session = Depends(get_db)):
    """List all invoices."""
    return db.query(Invoice).order_by(Invoice.created_at.desc()).all()


@router.post("/", response_model=InvoiceOut)
def create_invoice(data: InvoiceCreate, db: Session = Depends(get_db)):
    """Create invoice and items; server computes totals."""
    invoice_no = _next_invoice_no(db)
    subtotal = 0.0
    vat_total = 0.0
    items_data = []
    for i, it in enumerate(data.items, 1):
        amount, vat_amount, total = _compute_item(it.quantity, it.rate, it.vat_percent)
        subtotal += amount
        vat_total += vat_amount
        items_data.append({
            "s_no": i,
            "description": it.description,
            "quantity": it.quantity,
            "rate": it.rate,
            "per": it.per,
            "vat_percent": it.vat_percent,
            "amount": amount,
            "vat_amount": vat_amount,
            "total": total,
        })
    total_incl_vat = round(subtotal + vat_total, 2)
    subtotal = round(subtotal, 2)
    vat_total = round(vat_total, 2)

    inv = Invoice(
        invoice_no=invoice_no,
        trn_no=None,
        customer_name=data.customer_name,
        customer_trn_no=data.customer_trn_no,
        bill_to_address=data.bill_to_address,
        phone=data.phone,
        fax=data.fax,
        contact_person=data.contact_person,
        project_number=data.project_number,
        invoice_date=data.invoice_date,
        currency=data.currency,
        subtotal=subtotal,
        vat_total=vat_total,
        total_incl_vat=total_incl_vat,
        amount_in_words=data.amount_in_words,
        payment_terms=data.payment_terms,
        remarks=data.remarks,
        prepared_by=data.prepared_by,
        receivers_name=data.receivers_name,
        receivers_sign_date=data.receivers_sign_date,
        authorized_by=data.authorized_by,
    )
    db.add(inv)
    db.flush()
    for row in items_data:
        db.add(InvoiceItem(invoice_id=inv.id, **row))
    db.commit()
    db.refresh(inv)
    return inv


@router.get("/by-no/{invoice_no}", response_model=InvoiceOut)
def get_invoice_by_no(invoice_no: str, db: Session = Depends(get_db)):
    inv = db.query(Invoice).filter(Invoice.invoice_no == invoice_no).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return inv


@router.get("/{invoice_id}/pdf")
def get_invoice_pdf(invoice_id: int, db: Session = Depends(get_db)):
    from app.services.pdf_generator import generate_tax_invoice_pdf

    inv = db.query(Invoice).filter(Invoice.id == invoice_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")
    try:
        path = generate_tax_invoice_pdf(inv)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")
    if not path or not os.path.exists(path):
        raise HTTPException(status_code=500, detail="PDF file not created")
    return FileResponse(
        path,
        media_type="application/pdf",
        filename=f"{inv.invoice_no}.pdf",
        headers={"Content-Disposition": f'attachment; filename="{inv.invoice_no}.pdf"'},
    )


@router.get("/{invoice_id}", response_model=InvoiceOut)
def get_invoice(invoice_id: int, db: Session = Depends(get_db)):
    inv = db.query(Invoice).filter(Invoice.id == invoice_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return inv
