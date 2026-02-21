from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import users, projects, workers, documents, finance, attendance

app = FastAPI(title="Royal Builder Management System", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router,       prefix="/api/users",       tags=["Users"])
app.include_router(projects.router,    prefix="/api/projects",    tags=["Projects"])
app.include_router(workers.router,     prefix="/api/workers",     tags=["Workers"])
app.include_router(attendance.router,  prefix="/api/attendance",  tags=["Attendance"])
app.include_router(finance.router,     prefix="/api/finance",     tags=["Finance"])
app.include_router(documents.router,   prefix="/api/documents",   tags=["Documents"])

@app.get("/")
def root():
    return {"message": "Royal Builder API Running"}
