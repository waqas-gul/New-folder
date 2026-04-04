"""
Migration script to add Material and ProjectMaterial tables
Run this if you already have an existing database
"""
import sys
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from app.core.database import Base, engine
# Import all models to register them, especially Material and ProjectMaterial
from app.models import (
    User, UserRole, Customer, Project, ProjectStatus, Worker,
    Expense, Finance, Attendance, WorkerAssignment, Invoice, InvoiceItem,
    PaymentVoucher, Material, ProjectMaterial, MaterialUnit,
)

def migrate_add_materials():
    print("Adding Material and ProjectMaterial tables...")
    try:
        # Create only the material tables if they don't exist
        Material.__table__.create(bind=engine, checkfirst=True)
        ProjectMaterial.__table__.create(bind=engine, checkfirst=True)
        print("✓ Material tables added successfully")
    except Exception as e:
        print(f"✗ Error adding material tables: {e}")
        raise

if __name__ == "__main__":
    try:
        migrate_add_materials()
        print("\n✓ Migration complete! Material tables are ready.")
    except Exception as e:
        print(f"\n✗ Migration failed: {e}")
        sys.exit(1)
