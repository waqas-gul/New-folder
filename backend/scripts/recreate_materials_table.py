"""
Migration script to recreate materials table with proper enum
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
            print("Setting up MaterialUnit enum and recreating materials table...")
            
            # Drop project_materials first (foreign key constraint)
            connection.execute(text("DROP TABLE IF EXISTS project_materials CASCADE"))
            print("✓ Dropped project_materials table")
            
            # Drop materials table
            connection.execute(text("DROP TABLE IF EXISTS materials"))
            print("✓ Dropped materials table")
            
            # Drop existing enum if it exists
            connection.execute(text("DROP TYPE IF EXISTS materialunit"))
            print("✓ Dropped old enum type")
            
            # Create the enum type
            connection.execute(text("""
                CREATE TYPE materialunit AS ENUM (
                    'piece', 'kg', 'meter', 'cubic meter', 'liter', 'box', 'ton'
                )
            """))
            print("✓ Created MaterialUnit enum with all values")
            
            # Recreate materials table with proper structure
            connection.execute(text("""
                CREATE TABLE materials (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR NOT NULL UNIQUE,
                    description VARCHAR,
                    unit materialunit NOT NULL DEFAULT 'piece',
                    unit_price DOUBLE PRECISION NOT NULL,
                    quantity DOUBLE PRECISION DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """))
            print("✓ Recreated materials table with enum")
            
            # Recreate project_materials table
            connection.execute(text("""
                CREATE TABLE project_materials (
                    id SERIAL PRIMARY KEY,
                    project_id INTEGER NOT NULL REFERENCES projects(id),
                    material_id INTEGER NOT NULL REFERENCES materials(id),
                    quantity DOUBLE PRECISION NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """))
            print("✓ Recreated project_materials table")
            
            connection.commit()
            
        except Exception as e:
            print(f"✗ Error during migration: {e}")
            connection.rollback()
            raise

if __name__ == "__main__":
    try:
        migrate()
        print("\n✓ Migration complete! Materials table is now properly configured.")
    except Exception as e:
        print(f"\n✗ Migration failed: {e}")
        sys.exit(1)
