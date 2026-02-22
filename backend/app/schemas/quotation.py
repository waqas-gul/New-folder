from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


class QuotationItemCreate(BaseModel):
    description: str
    amount: float = 0


class QuotationItemOut(BaseModel):
    id: int
    quotation_id: int
    s_no: int
    description: str
    amount: float

    class Config:
        from_attributes = True


class QuotationCreate(BaseModel):
    date: date
    bill_to: Optional[str] = None
    to_person: Optional[str] = None
    invoice_reference_no: Optional[str] = None
    currency: str = "AED"
    items: list[QuotationItemCreate]
    amount_in_words: Optional[str] = None
    prepared_by: Optional[str] = None
    receiver_sign: Optional[str] = None
    company_sign: Optional[str] = None


class QuotationUpdate(BaseModel):
    date: Optional[date] = None
    bill_to: Optional[str] = None
    to_person: Optional[str] = None
    invoice_reference_no: Optional[str] = None
    currency: Optional[str] = None
    items: Optional[list[QuotationItemCreate]] = None
    amount_in_words: Optional[str] = None
    prepared_by: Optional[str] = None
    receiver_sign: Optional[str] = None
    company_sign: Optional[str] = None


class QuotationOut(BaseModel):
    id: int
    quotation_no: str
    date: date
    bill_to: Optional[str]
    to_person: Optional[str]
    invoice_reference_no: Optional[str]
    currency: str
    subtotal: float
    amount_in_words: Optional[str]
    prepared_by: Optional[str]
    receiver_sign: Optional[str]
    company_sign: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    items: list[QuotationItemOut] = []

    class Config:
        from_attributes = True
