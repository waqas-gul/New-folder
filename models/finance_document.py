from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from ..core.database import Base


class FinanceDocument(Base):
    """
    Stores all generated documents:
    - Quotation
    - Tax Invoice
    - Payment Voucher
    - Receipt Voucher
    - Labour Hire (LH)
    """
    __tablename__ = "finance_documents"

    id            = Column(Integer, primary_key=True, index=True)
    doc_type      = Column(String)          # quotation | invoice | payment_voucher | receipt_voucher | lh
    doc_number    = Column(String, unique=True)
    customer_name = Column(String)
    project_id    = Column(Integer, ForeignKey("projects.id"), nullable=True)
    amount        = Column(Float, default=0)
    vat_amount    = Column(Float, default=0)
    total_amount  = Column(Float, default=0)
    description   = Column(Text)
    date          = Column(Date)
    pdf_path      = Column(String)          # path to the generated PDF file
    created_at    = Column(DateTime, server_default=func.now())
