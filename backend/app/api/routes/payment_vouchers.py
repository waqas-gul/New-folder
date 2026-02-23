    from fastapi import APIRouter, Depends, HTTPException
    from fastapi.responses import FileResponse
    from sqlalchemy.orm import Session
    from datetime import date
    import os

    from app.core.database import get_db
    from app.models.payment_voucher import PaymentVoucher
    from app.schemas.payment_voucher import PaymentVoucherCreate, PaymentVoucherOut, PaymentVoucherUpdate

    router = APIRouter()


    def _next_voucher_no(db: Session) -> str:
        """Generate next voucher number: PV-YYYY-NNNN"""
        year = date.today().year
        prefix = f"PV-{year}-"
        row = (
            db.query(PaymentVoucher.voucher_no)
            .filter(PaymentVoucher.voucher_no.like(f"{prefix}%"))
            .order_by(PaymentVoucher.voucher_no.desc())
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


    def _amount_to_words(amount_dhs: int, amount_fils: int) -> str:
        """Simple amount in words (English). Can be extended for Arabic."""
        if amount_dhs == 0 and amount_fils == 0:
            return "Zero Dirhams"
        parts = []
        if amount_dhs > 0:
            parts.append(f"{amount_dhs} Dirhams")
        if amount_fils > 0:
            parts.append(f"{amount_fils} Fils")
        return " and ".join(parts)


    @router.get("/", response_model=list[PaymentVoucherOut])
    def list_payment_vouchers(db: Session = Depends(get_db)):
        return db.query(PaymentVoucher).order_by(PaymentVoucher.created_at.desc()).all()


    @router.post("/", response_model=PaymentVoucherOut)
    def create_payment_voucher(data: PaymentVoucherCreate, db: Session = Depends(get_db)):
        voucher_no = _next_voucher_no(db)
        amount_in_words = data.amount_in_words or _amount_to_words(data.amount_dhs, data.amount_fils)

        pv = PaymentVoucher(
            voucher_no=voucher_no,
            date=data.date,
            amount_dhs=data.amount_dhs,
            amount_fils=data.amount_fils,
            paid_to=data.paid_to,
            amount_in_words=amount_in_words,
            cash_or_cheque_no=data.cash_or_cheque_no,
            bank_name=data.bank_name,
            bank_date=data.bank_date,
            being=data.being,
            receiver_signature=data.receiver_signature,
            accountant_signature=data.accountant_signature,
        )
        db.add(pv)
        db.commit()
        db.refresh(pv)
        return pv


    @router.get("/by-no/{voucher_no}", response_model=PaymentVoucherOut)
    def get_voucher_by_no(voucher_no: str, db: Session = Depends(get_db)):
        pv = db.query(PaymentVoucher).filter(PaymentVoucher.voucher_no == voucher_no).first()
        if not pv:
            raise HTTPException(status_code=404, detail="Payment voucher not found")
        return pv


    @router.get("/{voucher_id}/pdf")
    def get_voucher_pdf(voucher_id: int, db: Session = Depends(get_db)):
        from app.services.pdf_generator import generate_payment_voucher_pdf

        pv = db.query(PaymentVoucher).filter(PaymentVoucher.id == voucher_id).first()
        if not pv:
            raise HTTPException(status_code=404, detail="Payment voucher not found")
        try:
            path = generate_payment_voucher_pdf(pv)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")
        if not path or not os.path.exists(path):
            raise HTTPException(status_code=500, detail="PDF file not created")
        return FileResponse(
            path,
            media_type="application/pdf",
            filename=f"{pv.voucher_no}.pdf",
            headers={"Content-Disposition": f'attachment; filename="{pv.voucher_no}.pdf"'},
        )


    @router.get("/{voucher_id}", response_model=PaymentVoucherOut)
    def get_payment_voucher(voucher_id: int, db: Session = Depends(get_db)):
        pv = db.query(PaymentVoucher).filter(PaymentVoucher.id == voucher_id).first()
        if not pv:
            raise HTTPException(status_code=404, detail="Payment voucher not found")
        return pv


    @router.put("/{voucher_id}", response_model=PaymentVoucherOut)
    def update_payment_voucher(voucher_id: int, data: PaymentVoucherUpdate, db: Session = Depends(get_db)):
        pv = db.query(PaymentVoucher).filter(PaymentVoucher.id == voucher_id).first()
        if not pv:
            raise HTTPException(status_code=404, detail="Payment voucher not found")

        for k, v in data.model_dump(exclude_unset=True).items():
            setattr(pv, k, v)
        if data.amount_dhs is not None or data.amount_fils is not None:
            pv.amount_in_words = pv.amount_in_words or _amount_to_words(pv.amount_dhs, pv.amount_fils)

        db.commit()
        db.refresh(pv)
        return pv


    @router.delete("/{voucher_id}")
    def delete_payment_voucher(voucher_id: int, db: Session = Depends(get_db)):
        pv = db.query(PaymentVoucher).filter(PaymentVoucher.id == voucher_id).first()
        if not pv:
            raise HTTPException(status_code=404, detail="Payment voucher not found")
        db.delete(pv)
        db.commit()
        return {"message": "Payment voucher deleted"}
