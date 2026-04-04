import sys
from pathlib import Path

# Add the backend directory to Python path so imports work
backend_dir = Path(__file__).parent.parent
sys.path.insert(0, str(backend_dir))

# Import all models FIRST to ensure they're registered with SQLAlchemy
from app.models import (
    User, UserRole, Customer, Project, ProjectStatus, Worker,
    Expense, Finance, Attendance, WorkerAssignment, Invoice, InvoiceItem,
    PaymentVoucher, Material, ProjectMaterial,
)

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.api.routes import users, projects, workers, finance, attendance, customers, invoices, quotations, payment_vouchers, materials

app = FastAPI(title="Royal Builder Management System", version="1.0.0")

# Enable CORS - MUST be added first
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Global exception handler to ensure CORS headers on errors
@app.middleware("http")
async def add_cors_headers(request: Request, call_next):
    try:
        response = await call_next(request)
        return response
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"detail": str(e)},
            headers={
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": "true",
                "Access-Control-Allow-Methods": "*",
                "Access-Control-Allow-Headers": "*",
            }
        )

app.include_router(users.router,       prefix="/api/users",       tags=["Users"])
app.include_router(projects.router,    prefix="/api/projects",    tags=["Projects"])
app.include_router(workers.router,     prefix="/api/workers",     tags=["Workers"])
app.include_router(customers.router,   prefix="/api/customers",   tags=["Customers"])
app.include_router(attendance.router,  prefix="/api/attendance",  tags=["Attendance"])
app.include_router(finance.router,     prefix="/api/finance",     tags=["Finance"])
app.include_router(invoices.router,   prefix="/api/invoices",    tags=["Invoices"])
app.include_router(quotations.router, prefix="/api/quotations",  tags=["Quotations"])
app.include_router(payment_vouchers.router, prefix="/api/payment-vouchers", tags=["Payment Vouchers"])
app.include_router(materials.router,    prefix="/api/materials",    tags=["Materials"])

@app.get("/")
def root():
    return {"message": "Royal Builder API Running"}
