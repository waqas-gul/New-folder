from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base


class Quotation(Base):
    __tablename__ = "quotations"

    id = Column(Integer, primary_key=True, index=True)
    quotation_no = Column(String, unique=True, nullable=False, index=True)
    date = Column(Date, nullable=False)
    bill_to = Column(Text, nullable=True)
    to_person = Column(String, nullable=True)
    invoice_reference_no = Column(String, nullable=True)
    currency = Column(String, default="AED")
    subtotal = Column(Float, default=0)
    amount_in_words = Column(Text, nullable=True)
    prepared_by = Column(String, nullable=True)
    receiver_sign = Column(String, nullable=True)
    company_sign = Column(String, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    items = relationship("QuotationItem", back_populates="quotation", cascade="all, delete-orphan")


class QuotationItem(Base):
    __tablename__ = "quotation_items"

    id = Column(Integer, primary_key=True, index=True)
    quotation_id = Column(Integer, ForeignKey("quotations.id", ondelete="CASCADE"), nullable=False)
    s_no = Column(Integer, nullable=False)
    description = Column(Text, nullable=False)
    amount = Column(Float, default=0)

    quotation = relationship("Quotation", back_populates="items")
