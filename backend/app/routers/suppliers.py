from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.supplier import SupplierCreate, SupplierUpdate, SupplierOut
from app.services.supplier_service import create_supplier, get_suppliers, get_supplier, update_supplier

router = APIRouter(prefix="/api/suppliers", tags=["suppliers"])

@router.get("/", response_model=List[SupplierOut])
def list_suppliers(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_suppliers(db, skip, limit)

@router.get("/{supplier_id}", response_model=SupplierOut)
def get(supplier_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_supplier(db, supplier_id)

@router.post("/", response_model=SupplierOut)
def create(data: SupplierCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return create_supplier(db, data)

@router.put("/{supplier_id}", response_model=SupplierOut)
def update(supplier_id: int, data: SupplierUpdate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return update_supplier(db, supplier_id, data)
