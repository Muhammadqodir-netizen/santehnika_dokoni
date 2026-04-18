from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.deps import get_current_user, get_admin_user
from app.schemas.user import UserCreate, UserUpdate, UserOut
from app.services.user_service import create_user, get_users, update_user
from app.models.user import User

router = APIRouter(prefix="/api/users", tags=["users"])

@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return current_user

@router.get("/", response_model=List[UserOut])
def list_users(db: Session = Depends(get_db), _=Depends(get_admin_user)):
    return get_users(db)

@router.post("/", response_model=UserOut)
def create(data: UserCreate, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    return create_user(db, data)

@router.put("/{user_id}", response_model=UserOut)
def update(user_id: int, data: UserUpdate, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    return update_user(db, user_id, data)
