from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base


class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    invoice_no = Column(String, unique=True, nullable=False, index=True)
    trn_no = Column(String, nullable=True)
    customer_name = Column(String, nullable=False)
    customer_trn_no = Column(String, nullable=True)
    bill_to_address = Column(Text, nullable=True)
    phone = Column(String, nullable=True)
    fax = Column(String, nullable=True)
    contact_person = Column(String, nullable=True)
    project_number = Column(String, nullable=True)
    invoice_date = Column(Date, nullable=False)
    currency = Column(String, default="AED")
    subtotal = Column(Float, default=0)
    vat_total = Column(Float, default=0)
    total_incl_vat = Column(Float, default=0)
    amount_in_words = Column(Text, nullable=True)
    payment_terms = Column(Text, nullable=True)
    remarks = Column(Text, nullable=True)
    prepared_by = Column(String, nullable=True)
    receivers_name = Column(String, nullable=True)
    receivers_sign_date = Column(String, nullable=True)
    authorized_by = Column(String, nullable=True)
    pdf_path = Column(String, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    items = relationship("InvoiceItem", back_populates="invoice", cascade="all, delete-orphan")


class InvoiceItem(Base):
    __tablename__ = "invoice_items"

    id = Column(Integer, primary_key=True, index=True)
    invoice_id = Column(Integer, ForeignKey("invoices.id", ondelete="CASCADE"), nullable=False)
    s_no = Column(Integer, nullable=False)
    description = Column(Text, nullable=False)
    quantity = Column(Float, default=1)
    rate = Column(Float, default=0)
    per = Column(String, default="Unit")
    vat_percent = Column(Float, default=0)
    amount = Column(Float, default=0)
    vat_amount = Column(Float, default=0)
    total = Column(Float, default=0)

    invoice = relationship("Invoice", back_populates="items")
