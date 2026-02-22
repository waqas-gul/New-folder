"""
Test script to verify models are correctly initialized
"""
import sys
from pathlib import Path

backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

print("Testing model imports...")

try:
    from app.models import (
        User, UserRole, Project, ProjectStatus, Worker,
        Expense, Finance, Invoice, InvoiceItem, Attendance, WorkerAssignment
    )
    print("✓ All models imported successfully")
    
    print("\nModel classes loaded:")
    print(f"  - User (table: {User.__tablename__})")
    print(f"  - Project (table: {Project.__tablename__})")
    print(f"  - Worker (table: {Worker.__tablename__})")
    print(f"  - Expense (table: {Expense.__tablename__})")
    print(f"  - Finance (table: {Finance.__tablename__})")
    print(f"  - Invoice (table: {Invoice.__tablename__})")
    print(f"  - InvoiceItem (table: {InvoiceItem.__tablename__})")
    print(f"  - Attendance (table: {Attendance.__tablename__})")
    print(f"  - WorkerAssignment (table: {WorkerAssignment.__tablename__})")
    
    print("\n✓ All models are correctly defined!")
    
except Exception as e:
    print(f"✗ Error importing models: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
