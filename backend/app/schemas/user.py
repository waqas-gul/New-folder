from pydantic import BaseModel, EmailStr
from enum import Enum
from datetime import datetime


class UserRole(str, Enum):
    admin           = "admin"
    project_manager = "project_manager"
    accountant      = "accountant"
    worker          = "worker"


class UserCreate(BaseModel):
    name:        str
    email:       EmailStr
    password:    str
    role:        UserRole = UserRole.project_manager
    phone:       str | None = None
    skill:       str | None = None
    hourly_rate: int | None = None


class UserOut(BaseModel):
    id:          int
    name:        str
    email:       str
    role:        UserRole
    is_active:   bool
    phone:       str | None = None
    skill:       str | None = None
    hourly_rate: int | None = None

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type:   str = "bearer"
