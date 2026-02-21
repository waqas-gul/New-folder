from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


class DocumentCreate(BaseModel):
    doc_type:      str             # quotation | invoice | payment_voucher | receipt_voucher | lh
    customer_name: str
    project_id:    Optional[int] = None
    amount:        float
    vat_amount:    Optional[float] = 0
    description:   Optional[str] = None
    date:          date


class DocumentOut(BaseModel):
    id:            int
    doc_type:      str
    doc_number:    str
    customer_name: str
    project_id:    Optional[int]
    amount:        float
    vat_amount:    float
    total_amount:  float
    description:   Optional[str]
    date:          date
    pdf_path:      Optional[str]
    created_at:    datetime

    class Config:
        from_attributes = True
