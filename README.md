# Royal Builder Backend - FastAPI + PostgreSQL

## Folder Structure
```
royal_builder_backend/
├── app/
│   ├── main.py                  # FastAPI app entry point
│   ├── api/routes/
│   │   ├── users.py             # Register, Login (JWT)
│   │   ├── projects.py          # CRUD Projects
│   │   ├── workers.py           # CRUD Workers + Assign to Project
│   │   ├── attendance.py        # Mark & view attendance
│   │   ├── finance.py           # Track expenses per project
│   │   └── documents.py        # Generate & download PDFs
│   ├── core/
│   │   ├── config.py            # Settings (.env)
│   │   ├── database.py          # PostgreSQL connection
│   │   └── security.py          # JWT auth, password hashing
│   ├── models/
│   │   └── models.py            # SQLAlchemy DB tables
│   ├── schemas/
│   │   └── schemas.py           # Pydantic request/response models
│   └── services/
│       └── pdf_generator.py     # Auto-generate branded PDFs
├── init_db.py                   # Run once to create tables
├── requirements.txt
└── .env.example
```

## Setup

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Create PostgreSQL database
createdb royal_builder

# 3. Copy and edit env file
cp .env.example .env

# 4. Create tables
python init_db.py

# 5. Run server
uvicorn app.main:app --reload
```

## API Docs
Visit: http://localhost:8000/docs

## PDF Documents Supported
- **Quotation** → POST /api/documents/generate  (doc_type: "quotation")
- **Tax Invoice** → POST /api/documents/generate  (doc_type: "invoice")
- **Payment Voucher** → POST /api/documents/generate  (doc_type: "payment_voucher")
- **Receipt Voucher** → POST /api/documents/generate  (doc_type: "receipt_voucher")
- **Labour Hire** → POST /api/documents/generate  (doc_type: "lh")
- **Download PDF** → GET /api/documents/{id}/download
