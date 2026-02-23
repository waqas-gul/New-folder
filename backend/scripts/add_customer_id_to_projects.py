"""
Add customer_id column to projects table.
Run from backend dir: python scripts/add_customer_id_to_projects.py
"""
import sys
import os
from pathlib import Path
from sqlalchemy import text, create_engine

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

# Load .env from backend dir
try:
    from dotenv import load_dotenv
    load_dotenv(backend_dir / ".env")
except ImportError:
    pass

db_url = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost:5432/royal_builder")
engine = create_engine(db_url)

if __name__ == "__main__":
    with engine.connect() as conn:
        try:
            # Check if column exists (PostgreSQL)
            result = conn.execute(text("""
                SELECT column_name FROM information_schema.columns
                WHERE table_name = 'projects' AND column_name = 'customer_id'
            """))
            if result.fetchone():
                print("Column customer_id already exists in projects table.")
            else:
                print("Adding customer_id column to projects table...")
                conn.execute(text("""
                    ALTER TABLE projects
                    ADD COLUMN customer_id INTEGER REFERENCES customers(id)
                """))
                conn.commit()
                print("Done. customer_id column added successfully.")
        except Exception as e:
            conn.rollback()
            print(f"Error: {e}")
            sys.exit(1)
