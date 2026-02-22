from sqlalchemy import Column, Integer, String, Date, DateTime, Text
from sqlalchemy.sql import func
from ..core.database import Base


class PaymentVoucher(Base):
    __tablename__ = "payment_vouchers"

    id = Column(Integer, primary_key=True, index=True)
    voucher_no = Column(String, unique=True, nullable=False, index=True)
    date = Column(Date, nullable=False)
    amount_dhs = Column(Integer, default=0)
    amount_fils = Column(Integer, default=0)
    paid_to = Column(String, nullable=False)
    amount_in_words = Column(Text, nullable=True)
    cash_or_cheque_no = Column(String, nullable=True)
    bank_name = Column(String, nullable=True)
    bank_date = Column(Date, nullable=True)
    being = Column(Text, nullable=True)
    receiver_signature = Column(String, nullable=True)
    accountant_signature = Column(String, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
