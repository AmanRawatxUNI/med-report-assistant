from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    role: Optional[str] = "student"

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class PatientBase(BaseModel):
    name: str
    age: Optional[int]
    gender: Optional[str]
    contact: Optional[str]
    medical_history: Optional[str]

class PatientCreate(PatientBase):
    pass

class PatientUpdate(PatientBase):
    pass

class Patient(PatientBase):
    id: int
    owner_id: int
    created_at: datetime
    class Config:
        from_attributes = True

class MedicalImageBase(BaseModel):
    image_type: str
    description: Optional[str]

class MedicalImageCreate(MedicalImageBase):
    pass

class MedicalImage(MedicalImageBase):
    id: int
    filename: str
    original_filename: str
    file_path: str
    patient_id: int
    uploaded_by: int
    ai_annotation: Optional[str] = None
    created_at: datetime
    class Config:
        from_attributes = True
