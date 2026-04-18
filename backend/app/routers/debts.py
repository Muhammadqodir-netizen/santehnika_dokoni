from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.debt import DebtCreate, DebtOut, PaymentCreate, PaymentOut
from app.services.debt_service import create_debt, get_debts, add_payment

router = APIRouter(prefix="/api/debts", tags=["debts"])

@router.get("/", response_model=List[DebtOut])
def list_debts(
    supplier_id: Optional[int] = None,
    project_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _=Depends(get_current_user)
):
    return get_debts(db, supplier_id, project_id)

@router.post("/", response_model=DebtOut)
def create(data: DebtCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return create_debt(db, data)

@router.post("/payments", response_model=PaymentOut)
def pay(data: PaymentCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return add_payment(db, data)
