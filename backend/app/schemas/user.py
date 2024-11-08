from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, Union

class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    username: Union[str, EmailStr]  # Allow login with either username or email
    password: str

class UserResponse(UserBase):
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True
