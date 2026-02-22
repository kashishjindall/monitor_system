from pydantic import BaseModel, EmailStr, field_validator, Field
from datetime import datetime
from typing import Optional

class UserBase(BaseModel):
    email:EmailStr
    name:str


class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=72)
    role: str = "employee"
    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str):
        if len(v.encode("utf-8")) > 72:
            raise ValueError("Password too long (max 72 bytes)")
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v
class UserVerify(BaseModel):
    email:EmailStr
    token:str
    
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class LoginOTPVerify(BaseModel):
    email: EmailStr
    otp: str
    
    @field_validator("otp")
    @classmethod
    def validate_otp(cls, v: str):
        # Strip whitespace
        v = v.strip().upper()
        # Check if it's exactly 6 characters and alphanumeric (uppercase letters or digits)
        if len(v) != 6 or not all(c.isalnum() for c in v):
            raise ValueError("OTP must be exactly 6 characters (letters and numbers)")
        return v

class UserResponse(UserBase):
    id:int
    created_at:datetime
    role:str
    is_two_fa_enabled: Optional[bool] = None
    is_verified: Optional[bool] = None


    class Config:
        from_attributes = True 

class UserUpadte(BaseModel):
    name: Optional[str] = None

    class Config:
        from_attributes = True

class UpdateRoleSchema(BaseModel):
    role:str
class PasswordChange(BaseModel):
    old_password:str
    new_password:str

class GoogleAuth(BaseModel):
    code: str

class GoogleLoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class GithubAuth(BaseModel):
    code: str

