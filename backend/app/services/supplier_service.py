from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.supplier import Supplier
from app.schemas.supplier import SupplierCreate, SupplierUpdate

def create_supplier(db: Session, data: SupplierCreate) -> Supplier:
    s = Supplier(**data.model_dump())
    db.add(s)
    db.commit()
    db.refresh(s)
    return s

def get_suppliers(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Supplier).order_by(Supplier.name).offset(skip).limit(limit).all()

def get_supplier(db: Session, supplier_id: int) -> Supplier:
    s = db.query(Supplier).filter(Supplier.id == supplier_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Supplier not found")
    return s

def update_supplier(db: Session, supplier_id: int, data: SupplierUpdate) -> Supplier:
    s = get_supplier(db, supplier_id)
    for k, v in data.model_dump(exclude_none=True).items():
        setattr(s, k, v)
    db.commit()
    db.refresh(s)
    return s
