"""
Create quotations and quotation_items tables.
Run from backend dir: python scripts/create_quotation_tables.py
"""
import sys
from pathlib import Path

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.core.database import Base, engine
from app.models.quotation import Quotation, QuotationItem

if __name__ == "__main__":
    print("Creating quotations and quotation_items tables...")
    Base.metadata.create_all(bind=engine, tables=[Quotation.__table__, QuotationItem.__table__])
    print("Done.")
