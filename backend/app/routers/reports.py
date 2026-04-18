from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.deps import get_current_user
from app.services.report_service import get_sales_report, get_project_report, get_dashboard

router = APIRouter(prefix="/api/reports", tags=["reports"])

@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_dashboard(db)

@router.get("/sales")
def sales_report(period: str = Query("daily", enum=["daily", "weekly", "monthly", "yearly"]), db: Session = Depends(get_db), _=Depends(get_current_user)):
    data = get_sales_report(db, period)
    return {"period": data["period"], "count": data["count"], "total": data["total"]}

@router.get("/projects")
def project_report(period: str = Query("daily", enum=["daily", "weekly", "monthly", "yearly"]), db: Session = Depends(get_db), _=Depends(get_current_user)):
    data = get_project_report(db, period)
    return {"period": data["period"], "count": data["count"], "total": data["total"]}
