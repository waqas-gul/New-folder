"""
Create payment_vouchers table.
Run from backend dir: python scripts/create_payment_voucher_tables.py
"""
import sys
from pathlib import Path

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.core.database import Base, engine
from app.models.payment_voucher import PaymentVoucher  # noqa: F401 - register with Base

if __name__ == "__main__":
    print("Creating payment_vouchers table...")
    Base.metadata.create_all(bind=engine, tables=[PaymentVoucher.__table__])
    print("Done.")
