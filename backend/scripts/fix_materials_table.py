"""
Migration script to add all missing columns to materials table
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
            # Get all existing columns
            print("Checking materials table schema...")
            result = connection.execute(text(
                "SELECT column_name FROM information_schema.columns WHERE table_name='materials' ORDER BY ordinal_position"
            ))
            existing_columns = {row[0] for row in result.fetchall()}
            print(f"Existing columns: {existing_columns}")
            
            # Define columns that should exist
            required_columns = {
                'id': 'INTEGER PRIMARY KEY',
                'name': 'VARCHAR',
                'description': 'VARCHAR',
                'unit': 'VARCHAR',
                'unit_price': 'FLOAT',
                'quantity': 'FLOAT',
                'created_at': 'TIMESTAMP'
            }
            
            # Add missing columns
            for col_name, col_type in required_columns.items():
                if col_name not in existing_columns:
                    if col_name == 'unit_price':
                        print(f"Adding '{col_name}' column to materials table...")
                        connection.execute(text(f"ALTER TABLE materials ADD COLUMN {col_name} DOUBLE PRECISION"))
                    elif col_name == 'quantity':
                        print(f"Adding '{col_name}' column to materials table...")
                        connection.execute(text(f"ALTER TABLE materials ADD COLUMN {col_name} DOUBLE PRECISION DEFAULT 0"))
                    elif col_name == 'description':
                        print(f"Adding '{col_name}' column to materials table...")
                        connection.execute(text(f"ALTER TABLE materials ADD COLUMN {col_name} VARCHAR"))
                    elif col_name == 'unit':
                        print(f"Adding '{col_name}' column to materials table...")
                        connection.execute(text(f"ALTER TABLE materials ADD COLUMN {col_name} VARCHAR DEFAULT 'piece'"))
                    print(f"✓ '{col_name}' column added")
            
            connection.commit()
            print("\n✓ All missing columns added successfully")
            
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
