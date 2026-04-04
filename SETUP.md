# Royal Builder - Complete Project Setup Guide

## 🏗️ Project Overview

Royal Builder is a comprehensive construction management system with:
- **Backend API**: FastAPI + PostgreSQL (Python)
- **Frontend Dashboard**: React + Redux + TailwindCSS (TypeScript)
- Professional modern UI with dark theme and gold accents
- Complete project, worker, attendance, and finance management

---

## 📁 Project Structure

```
Royal Builder/
├── backend/                    # FastAPI backend
│   ├── core/                  # Configuration & security
│   ├── models/                # Database models
│   ├── crud/                  # Database operations
│   ├── routes/                # API endpoints
│   ├── schemas/               # Pydantic schemas
│   ├── services/              # Business logic & PDF generation
│   ├── main.py                # App entry point
│   ├── init_db.py             # Database initialization
│   └── requirements.txt        # Python dependencies
│
├── frontend/                  # React + TypeScript frontend
│   ├── src/
│   │   ├── pages/            # Page components
│   │   ├── components/       # Reusable components
│   │   ├── store/            # Redux state management
│   │   ├── hooks/            # Custom React hooks
│   │   ├── utils/            # API and utilities
│   │   ├── types/            # TypeScript types
│   │   ├── App.tsx           # Main app component
│   │   ├── main.tsx          # Entry point
│   │   └── index.css         # Global styles
│   ├── package.json
│   ├── tailwind.config.ts
│   ├── vite.config.ts
│   └── index.html
│
└── docs/                       # Documentation reference
```

---

## 🚀 Quick Start

### 1. **Backend Setup**

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Setup .env file
cp .env.example .env
# Edit .env with your database credentials

# Initialize database
python init_db.py

# Run server
python -m uvicorn main:app --reload
```

**Backend runs on**: `http://localhost:8000`
**API Docs**: `http://localhost:8000/docs`

### 2. **Frontend Setup**

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev
```

**Frontend runs on**: `http://localhost:3000`

---

## 🔧 Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - ORM for database operations
- **PostgreSQL** - Database
- **JWT** - Authentication & authorization
- **ReportLab** - PDF generation
- **Pydantic** - Data validation

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **React Router** - Routing
- **TailwindCSS** - Styling
- **Recharts** - Data visualization
- **Lucide React** - Icons
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

---

## 🔐 Authentication

### Login Credentials (Demo)
```
Email: admin@royalbuilder.ae
Password: pass123
```

### JWT Flow
1. User logs in with email/password
2. Backend returns access token
3. Token stored in localStorage
4. Included in all API requests
5. Auto-logout on token expiration (401)

---

## 📊 API Endpoints

### Users
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/` - List all users

### Projects
- `GET /api/projects/` - List projects
- `POST /api/projects/` - Create project
- `GET /api/projects/{id}` - Get project details
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project

### Workers
- `GET /api/workers/` - List workers
- `POST /api/workers/` - Add worker
- `GET /api/workers/{id}` - Get worker details
- `PUT /api/workers/{id}` - Update worker
- `DELETE /api/workers/{id}` - Remove worker
- `POST /api/workers/{id}/assign/{project_id}` - Assign to project

### Attendance
- `POST /api/attendance/` - Mark attendance
- `GET /api/attendance/worker/{id}` - Worker attendance history
- `GET /api/attendance/today` - Today's attendance

### Documents
- `POST /api/documents/generate` - Generate PDF
- `GET /api/documents/` - List documents
- `GET /api/documents/{id}/download` - Download PDF

### Finance
- Expense tracking per project
- Financial summaries and reports

---

## 🎨 Frontend Pages

| Page | Route | Features |
|------|-------|----------|
| **Dashboard** | `/` | Overview, charts, recent projects/docs |
| **Projects** | `/projects` | Create, edit, view all projects |
| **Workers** | `/workers` | Manage workforce, assign to projects |
| **Attendance** | `/attendance` | Track daily attendance |
| **Finance** | `/finance` | Revenue, expenses, profit reports |
| **Documents** | `/documents` | Generate & download PDFs |
| **Users** | `/users` | Manage system users |
| **Login** | `/login` | User authentication |

---

## 🎯 Sample Payloads

### Create Project
```json
{
  "name": "Villa Construction",
  "location": "Dubai, UAE",
  "start_date": "2026-03-01",
  "end_date": "2026-12-31",
  "budget": 500000,
  "manager_id": 1
}
```

### Add Worker
```json
{
  "name": "Ahmed Ali",
  "trade": "mason",
  "phone": "+971501234567",
  "nationality": "Pakistani",
  "daily_wage": 150
}
```

### Generate Document
```json
{
  "doc_type": "quotation",
  "customer_name": "ABC Construction",
  "project_id": 1,
  "amount": 50000,
  "vat_amount": 2500,
  "description": "Villa construction materials",
  "date": "2026-02-21"
}
```

---

## 🛠️ Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://user:password@localhost:5432/royal_builder
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8000/api
```

---

## 📦 Database Models

- **User** - System users with roles (admin, project_manager, accountant)
- **Project** - Construction projects with status tracking
- **Worker** - Workforce with trades and daily wages
- **WorkerAssignment** - Link workers to projects
- **Attendance** - Daily attendance records
- **Expense** - Project expenses by category
- **Finance** - Financial transactions
- **FinanceDocument** - Generated PDF documents

---

## 🎓 Development Features

### Redux State Management
- Global auth state (user, token)
- Projects, workers, documents state
- Async thunks for API calls
- Automatic error handling

### API Interceptors
- Auto-attach JWT token
- Handle 401 unauthorized
- Redirect to login on expiry

### Components
- Reusable dashboard cards
- Modal dialogs
- Data tables with actions
- Protected routes

---

## 📝 Notes

- Database must be running before starting backend
- Frontend requires backend API to be accessible
- JWT tokens expire after 1440 minutes (24 hours)
- All API errors are displayed as toast notifications
- Dark theme with gold (#C9A84C) accents throughout
- Responsive design works on desktop and tablet

---

## 🐛 Troubleshooting

### Backend Issues
- **Port 8000 already in use**: `netstat -ano | findstr :8000`
- **Database connection failed**: Check DATABASE_URL in .env
- **Module not found**: Run `pip install -r requirements.txt`

### Frontend Issues
- **Port 3000 already in use**: Change in vite.config.ts
- **API connection failed**: Check VITE_API_URL in .env
- **Blank page**: Check browser console for errors

---

## 📞 Support

For issues or questions, check the API documentation at `http://localhost:8000/docs`

---

**Royal Builder © 2026**
