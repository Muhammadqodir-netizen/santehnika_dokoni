from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.transaction import TransactionCreate, TransactionOut
from app.services.transaction_service import create_transaction, get_transactions, get_transaction
from app.models.user import User

router = APIRouter(prefix="/api/transactions", tags=["transactions"])

@router.get("/", response_model=List[TransactionOut])
def list_txns(
    type: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    _=Depends(get_current_user)
):
    return get_transactions(db, type, skip, limit)

@router.get("/{txn_id}", response_model=TransactionOut)
def get(txn_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_transaction(db, txn_id)

@router.post("/", response_model=TransactionOut)
def create(data: TransactionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return create_transaction(db, data, current_user.id)
