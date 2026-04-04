"""
Create invoices and invoice_items tables.
Run from backend dir: python scripts/create_invoice_tables.py
"""
import sys
from pathlib import Path

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.core.database import Base, engine
from app.models.invoice import Invoice, InvoiceItem  # noqa: F401 - register with Base

if __name__ == "__main__":
    print("Creating invoices and invoice_items tables...")
    Base.metadata.create_all(bind=engine, tables=[Invoice.__table__, InvoiceItem.__table__])
    print("Done.")
