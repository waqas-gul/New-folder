"""
Create the royal_builder database
Run this before init_db.py
"""
import psycopg2
from psycopg2 import sql

try:
    # Connect to default postgres database
    conn = psycopg2.connect(
        host="localhost",
        user="postgres",
        password="123456",
        database="postgres"
    )
    conn.autocommit = True
    cursor = conn.cursor()
    
    print("Checking if database 'royal_builder' exists...")
    cursor.execute("SELECT 1 FROM pg_database WHERE datname = 'royal_builder'")
    exists = cursor.fetchone()
    
    if not exists:
        print("Creating database 'royal_builder'...")
        cursor.execute("CREATE DATABASE royal_builder")
        print("✓ Database 'royal_builder' created successfully")
    else:
        print("✓ Database 'royal_builder' already exists")
    
    cursor.close()
    conn.close()
    
except Exception as e:
    print(f"✗ Error: {e}")
    print("\nMake sure PostgreSQL is running and password is correct (should be 123456)")
