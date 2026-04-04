from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


class PaymentVoucherCreate(BaseModel):
    date: date
    amount_dhs: int = 0
    amount_fils: int = 0
    paid_to: str
    amount_in_words: Optional[str] = None
    cash_or_cheque_no: Optional[str] = None
    bank_name: Optional[str] = None
    bank_date: Optional[date] = None
    being: Optional[str] = None
    receiver_signature: Optional[str] = None
    accountant_signature: Optional[str] = None


class PaymentVoucherUpdate(BaseModel):
    date: Optional[date] = None
    amount_dhs: Optional[int] = None
    amount_fils: Optional[int] = None
    paid_to: Optional[str] = None
    amount_in_words: Optional[str] = None
    cash_or_cheque_no: Optional[str] = None
    bank_name: Optional[str] = None
    bank_date: Optional[date] = None
    being: Optional[str] = None
    receiver_signature: Optional[str] = None
    accountant_signature: Optional[str] = None


class PaymentVoucherOut(BaseModel):
    id: int
    voucher_no: str
    date: date
    amount_dhs: int
    amount_fils: int
    paid_to: str
    amount_in_words: Optional[str]
    cash_or_cheque_no: Optional[str]
    bank_name: Optional[str]
    bank_date: Optional[date]
    being: Optional[str]
    receiver_signature: Optional[str]
    accountant_signature: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True
