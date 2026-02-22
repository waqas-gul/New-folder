from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


class InvoiceItemCreate(BaseModel):
    description: str
    quantity: float = 1
    rate: float = 0
    per: str = "Unit"
    vat_percent: float = 0


class InvoiceItemOut(BaseModel):
    id: int
    invoice_id: int
    s_no: int
    description: str
    quantity: float
    rate: float
    per: str
    vat_percent: float
    amount: float
    vat_amount: float
    total: float

    class Config:
        from_attributes = True


class InvoiceCreate(BaseModel):
    customer_name: str
    customer_trn_no: Optional[str] = None
    bill_to_address: Optional[str] = None
    phone: Optional[str] = None
    fax: Optional[str] = None
    contact_person: Optional[str] = None
    project_number: Optional[str] = None
    invoice_date: date
    currency: str = "AED"
    items: list[InvoiceItemCreate]
    amount_in_words: Optional[str] = None
    payment_terms: Optional[str] = None
    remarks: Optional[str] = None
    prepared_by: Optional[str] = None
    receivers_name: Optional[str] = None
    receivers_sign_date: Optional[str] = None
    authorized_by: Optional[str] = None


class InvoiceOut(BaseModel):
    id: int
    invoice_no: str
    trn_no: Optional[str]
    customer_name: str
    customer_trn_no: Optional[str]
    bill_to_address: Optional[str]
    phone: Optional[str]
    fax: Optional[str]
    contact_person: Optional[str]
    project_number: Optional[str]
    invoice_date: date
    currency: str
    subtotal: float
    vat_total: float
    total_incl_vat: float
    amount_in_words: Optional[str]
    payment_terms: Optional[str]
    remarks: Optional[str]
    prepared_by: Optional[str]
    receivers_name: Optional[str]
    receivers_sign_date: Optional[str]
    authorized_by: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    items: list[InvoiceItemOut] = []

    class Config:
        from_attributes = True
