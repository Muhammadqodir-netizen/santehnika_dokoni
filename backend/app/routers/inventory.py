from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.inventory import InventoryOut, InventoryAddStock, InventoryUpdate
from app.services.inventory_service import get_inventory, get_low_stock, add_stock, update_threshold

router = APIRouter(prefix="/api/inventory", tags=["inventory"])

@router.get("/", response_model=List[InventoryOut])
def list_inventory(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_inventory(db, skip, limit)

@router.get("/low-stock", response_model=List[InventoryOut])
def low_stock(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_low_stock(db)

@router.post("/add-stock", response_model=InventoryOut)
def add(data: InventoryAddStock, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return add_stock(db, data.product_id, float(data.quantity))

@router.put("/{product_id}/threshold", response_model=InventoryOut)
def set_threshold(product_id: int, data: InventoryUpdate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return update_threshold(db, product_id, float(data.min_threshold))
