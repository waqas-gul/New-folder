"""
Migration script to update MaterialUnit enum in PostgreSQL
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
            print("Updating MaterialUnit enum in PostgreSQL...")
            
            # Add the new enum value
            connection.execute(text(
                "ALTER TYPE materialunit ADD VALUE 'cubic meter' BEFORE 'ton'"
            ))
            connection.commit()
            print("✓ MaterialUnit enum updated with 'cubic meter'")
            
        except Exception as e:
            error_str = str(e)
            if "already exists" in error_str:
                print("✓ 'cubic meter' already exists in enum")
            else:
                print(f"Error: {e}")
                connection.rollback()
                raise

if __name__ == "__main__":
    try:
        migrate()
        print("\n✓ Migration complete!")
    except Exception as e:
        print(f"\n✗ Migration failed: {e}")
        sys.exit(1)
