from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.deps import get_admin_user
from app.models.audit_log import AuditLog

router = APIRouter(prefix="/api/audit", tags=["audit"])

@router.get("/")
def list_logs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    logs = db.query(AuditLog).order_by(AuditLog.created_at.desc()).offset(skip).limit(limit).all()
    return logs
