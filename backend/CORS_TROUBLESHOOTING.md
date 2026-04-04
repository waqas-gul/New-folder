# CORS & Login Error - Troubleshooting Guide

## The Problem Explained

You're seeing two errors:

1. **CORS Error**: `No 'Access-Control-Allow-Origin' header` - Browser blocks cross-origin request
2. **500 Error**: Internal server error on `/api/users/login` - Something is crashing on the backend

**They're related**: The 500 error prevents proper CORS headers from being sent.

---

## Root Cause (Most Likely)

The backend can't connect to the PostgreSQL database or the database tables don't exist.

When the login endpoint tries to query the `User` table, the database connection fails → 500 error → no CORS headers sent.

---

## Solution Checklist

### ✅ Step 1: Verify PostgreSQL is Running

**Windows:**
```powershell
# Check if PostgreSQL service is running
Get-Service | Where-Object {$_.Name -like "*postgres*"}
```

If not running, start it:
- Open Services (services.msc)
- Find "postgresql-x64-13" (or your version)
- Right-click → Start

**Or start from command line:**
```powershell
net start postgresql-13
```

---

### ✅ Step 2: Create Database

Open PostgreSQL command line:

```powershell
# Connect to PostgreSQL
psql -U postgres -h localhost

# Create database (if it doesn't exist)
CREATE DATABASE royal_builder;

# Exit
\q
```

**Password**: `123456` (from your .env file)

---

### ✅ Step 3: Initialize Database Tables

Run the initialization script (from backend directory):

```powershell
cd "c:\Users\WAQASI\Downloads\New folder\New folder\backend"
.\venv\Scripts\python init_db.py
```

**Expected output:**
```
Creating database tables...
✓ Tables created successfully
Creating default admin user...
✓ Default admin user created
  Email: admin@royalbuilder.com
  Password: admin123

✓ Database initialization complete!
```

---

### ✅ Step 4: Restart Backend Server

Stop the current server (CTRL+C) and restart:

```powershell
cd "c:\Users\WAQASI\Downloads\New folder\New folder\backend"
.\venv\Scripts\python -m uvicorn app.main:app --reload
```

**Look for:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

---

### ✅ Step 5: Test Login

In browser, go to `http://localhost:3000` and try logging in with:

- **Email**: `admin@royalbuilder.com`
- **Password**: `admin123`

---

## What Changed in Backend

### ✅ Improved CORS Configuration
- Added explicit localhost origins
- Added fallback `*` for development
- Added error middleware to ensure CORS headers on errors

### ✅ Better Error Logging
- Login endpoint now logs detailed errors
- Error messages shown in console + returned to frontend
- Helps debug future issues

### ✅ Database Initialization Script
- Auto-creates all tables from SQLAlchemy models
- Creates default admin user
- Easier setup process

---

## If It Still Doesn't Work

Check the backend console for error messages. You should see detailed error logs like:

```
Login error: (psycopg2.OperationalError) could not translate host name "localhost" to address
```

This would indicate a database connection problem.

---

## Common Issues

| Issue | Fix |
|-------|-----|
| `psycopg2.OperationalError` | PostgreSQL not running or wrong password |
| `(psycopg2.errors.UndefinedTable) relation "users" does not exist` | Run `init_db.py` to create tables |
| CORS still blocked | Make sure backend is restarted after changes |
| "Invalid credentials" | Make sure you ran `init_db.py` to create admin user |

---

## Architecture Check

Your setup now has:

```
Frontend (localhost:3000)
    ↓ API calls
Backend (localhost:8000) with CORS enabled
    ↓ database queries
PostgreSQL (localhost:5432)
```

All three need to be running for the login to work.
