from pydantic import BaseModel, EmailStr
from datetime import datetime


class CustomerCreate(BaseModel):
    name:         str
    email:        EmailStr
    phone:        str | None = None
    address:      str | None = None
    company_name: str | None = None


class CustomerUpdate(BaseModel):
    name:         str | None = None
    email:        EmailStr | None = None
    phone:        str | None = None
    address:      str | None = None
    company_name: str | None = None


class CustomerOut(BaseModel):
    id:           int
    name:         str
    email:        str
    phone:        str | None = None
    address:      str | None = None
    company_name: str | None = None
    created_at:   datetime

    class Config:
        from_attributes = True
