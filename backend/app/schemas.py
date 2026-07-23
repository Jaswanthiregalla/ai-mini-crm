from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class CustomerCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str | None = None
    company: str | None = None
    status: str = "Lead"


class CustomerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    phone: str | None
    company: str | None
    status: str
    created_at: datetime
    updated_at: datetime

class CustomerUpdate(BaseModel):
    name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    company: str | None = None
    status: str | None = None

class NoteCreate(BaseModel):
    customer_id: int
    content: str


class NoteResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    content: str
    created_at: datetime



class CustomerNotesSummaryRequest(BaseModel):
    customer_id: int


class CustomerNotesSummaryResponse(BaseModel):
    customer_id: int
    summary: str