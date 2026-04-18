from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.user import LoginRequest, Token
from app.services.user_service import authenticate

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/login", response_model=Token)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    token, user = authenticate(db, data.username, data.password)
    return {"access_token": token, "token_type": "bearer", "user": user}
