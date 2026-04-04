"""
Database initialization script
Run this once to create all tables and seed default data
"""
import sys
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from app.core.database import Base, engine
# Import all models to register them
from app.models import (
    User, UserRole, Customer, Project, ProjectStatus, Worker,
    Expense, Finance, Attendance, WorkerAssignment, Invoice, InvoiceItem,
    PaymentVoucher, Material, ProjectMaterial, MaterialUnit,
)

from app.core.database import SessionLocal
from app.core.security import hash_password

def init_db():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✓ Tables created successfully")
    
    # Create default admin user
    db = SessionLocal()
    try:
        admin_user = db.query(User).filter(User.email == "admin@royalbuilder.com").first()
        if not admin_user:
            print("Creating default admin user...")
            admin_user = User(
                name="Admin",
                email="admin@royalbuilder.com",
                password=hash_password("admin123"),
                role=UserRole.admin,
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            print("✓ Default admin user created")
            print("  Email: admin@royalbuilder.com")
            print("  Password: admin123")
        else:
            print("✓ Admin user already exists")
    except Exception as e:
        print(f"✗ Error creating admin user: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    try:
        init_db()
        print("\n✓ Database initialization complete!")
    except Exception as e:
        print(f"\n✗ Database initialization failed: {e}")
        sys.exit(1)
