from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from app.schemas.schema import UserCreate, UserResponse , UserUpadte ,UpdateRoleSchema,PasswordChange, LoginRequest, UserVerify,LoginOTPVerify
from typing import List
from app.db.session import get_db
from app.services.auth import sign_up, login, get_all_user, get_user_by_id, update_user, delete_user, role_change, verify_user_email, verify_login_otp
from app.core.jwt import get_current_user
from app.services.auth import change_password
from fastapi import HTTPException, status
from app.models.user import User
from pydantic import BaseModel
from app.core.rate_limiter import limiter
from fastapi import BackgroundTasks
from app.schemas.schema import GithubAuth, GoogleLoginResponse
from app.services.auth import github_oauth_login
from app.core.config import GITHUB_CLIENT_ID
from app.schemas.schema import GoogleAuth, GoogleLoginResponse
from app.services.auth import google_oauth_login
from app.core.config import GOOGLE_CLIENT_ID
from app.core.role_core import require_roles
router = APIRouter(prefix="/auth", tags=["Auth"])

# Signup endpoint
@router.post("/signup", response_model=UserResponse)
@limiter.limit("100/minute")
def signup_route(request:Request,user: UserCreate,background_tasks: BackgroundTasks,db: Session = Depends(get_db)):
    return sign_up(db, user,background_tasks)

@router.post("/verify-email")
def verify_email(data:UserVerify, db:Session = Depends(get_db)):
    user = verify_user_email(db, data.email, data.token)
    return {"message":"Email verified successfully"}

@router.post("/login")
@limiter.limit("100/minute")
def login_route( request: Request,background_tasks: BackgroundTasks, user: LoginRequest, db: Session = Depends(get_db)):
    return login(db, user.email, user.password, background_tasks)


class Toggle2FARequest(BaseModel):
    enable: bool


@router.patch("/2fa-toggle")
def toggle_2fa(
    data: Toggle2FARequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user = db.query(User).filter(User.id == current_user.id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_two_fa_enabled = data.enable
    db.commit()
    db.refresh(user)

    return {
        "message": "2FA updated",
        "is_two_fa_enabled": user.is_two_fa_enabled
    }

@router.post("/verify-login-otp")
def verify_login_otp_route(
    data: LoginOTPVerify,
    db: Session = Depends(get_db)
):
    return verify_login_otp(db, data.email, data.otp)

@router.get("/google-client-id")
def get_google_client_id():
    return {"client_id": GOOGLE_CLIENT_ID}

@router.get("/github-client-id")
def get_github_client_id():
    return {
        "client_id": GITHUB_CLIENT_ID
    }
@router.post("/oauth/google", response_model=GoogleLoginResponse)
def google_login(data: GoogleAuth, db: Session = Depends(get_db)):
    return google_oauth_login(db, data.code)


@router.post("/oauth/github", response_model=GoogleLoginResponse)
def github_login(data: GithubAuth, db: Session = Depends(get_db)):
    return github_oauth_login(db, data.code)


# list all users only admin can access
@router.get("/",response_model=list[UserResponse])
@limiter.limit("10/minute")
def list_users( request: Request, db:Session = Depends(get_db),
        current_user:User= Depends(require_roles(["admin"]))):
    return get_all_user(db)

@router.get("/me", response_model=UserResponse)
@limiter.limit("100/minute")
def get_current_user_route(request: Request, current_user: User = Depends(get_current_user)):
    return current_user

# get single user aonly admin and user
@router.get("/user_id/{user_id}",response_model=UserResponse)
@limiter.limit("20/minute")
def get_user( request: Request, user_id:int , db:Session = Depends(get_db), current_user:User= Depends(get_current_user)):
    if current_user.role!= "admin" and current_user.id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail ="operation not permitted")
    return get_user_by_id(db,user_id)

# update user only user
@router.put("/user_id/{user_id}",response_model=UserResponse)
@limiter.limit("60/minute")
def update_user_route( request: Request, user_id:int, data:UserUpadte , db:Session = Depends(get_db), current_user:User= Depends(get_current_user)):
     if current_user.id != user_id:
        from fastapi import HTTPException, status
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Operation not permitted"
        )
     return update_user(db,user_id,data)

# delete user only admin can change it

@router.delete("/user_id/{user_id}")
@limiter.limit("20/minute")
def delete_user_route( request: Request, user_id:int , db:Session = Depends(get_db), current_user:User= Depends(require_roles(["admin"]))):
    return delete_user(db,user_id, current_user)

# change password 
@router.put("/change-password/{user_id}")
@limiter.limit("5/minute")
def change_password_route( request: Request,background_tasks: BackgroundTasks ,user_id:int,
    data: PasswordChange,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
     if current_user.id != user_id:
        from fastapi import HTTPException, status
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Operation not permitted"
        )
     return change_password(db, current_user.id, data.old_password, data.new_password, background_tasks)


# role change only admin can change the role 
@router.patch("/{user_id}/role", response_model=UserResponse)
@limiter.limit("5/minute")
def patch_user_role( request: Request,background_tasks: BackgroundTasks, user_id:int, data:UpdateRoleSchema, db:Session=Depends(get_db), current_user:User= Depends(require_roles(["admin"]))):
    return role_change(db,current_user.id,user_id,data.role, background_tasks)