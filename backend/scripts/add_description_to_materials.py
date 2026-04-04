"""
Migration script to add missing columns to materials table
"""
import sys
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent.parent
sys.path.insert(0, str(backend_dir))

from app.core.database import engine
from sqlalchemy import text

def migrate():
    with engine.connect() as connection:
        try:
            # Check if description column exists
            print("Checking if 'description' column exists in materials table...")
            result = connection.execute(text(
                "SELECT column_name FROM information_schema.columns WHERE table_name='materials' AND column_name='description'"
            ))
            
            if not result.fetchone():
                print("Adding 'description' column to materials table...")
                connection.execute(text("ALTER TABLE materials ADD COLUMN description VARCHAR"))
                connection.commit()
                print("✓ 'description' column added successfully")
            else:
                print("✓ 'description' column already exists")
            
        except Exception as e:
            print(f"✗ Error during migration: {e}")
            connection.rollback()
            raise

if __name__ == "__main__":
    try:
        migrate()
        print("\n✓ Migration complete!")
    except Exception as e:
        print(f"\n✗ Migration failed: {e}")
        sys.exit(1)
