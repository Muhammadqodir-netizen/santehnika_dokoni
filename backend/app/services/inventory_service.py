from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.inventory import Inventory

def get_inventory(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Inventory).join(Inventory.product).offset(skip).limit(limit).all()

def get_low_stock(db: Session):
    return db.query(Inventory).filter(Inventory.quantity <= Inventory.min_threshold).all()

def add_stock(db: Session, product_id: int, quantity: float) -> Inventory:
    inv = db.query(Inventory).filter(Inventory.product_id == product_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    inv.quantity = float(inv.quantity) + quantity
    db.commit()
    db.refresh(inv)
    return inv

def deduct_stock(db: Session, product_id: int, quantity: float) -> Inventory:
    inv = db.query(Inventory).filter(Inventory.product_id == product_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    if float(inv.quantity) < quantity:
        raise HTTPException(status_code=400, detail=f"Insufficient stock. Available: {inv.quantity}")
    inv.quantity = float(inv.quantity) - quantity
    db.commit()
    db.refresh(inv)
    return inv

def update_threshold(db: Session, product_id: int, threshold: float) -> Inventory:
    inv = db.query(Inventory).filter(Inventory.product_id == product_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    inv.min_threshold = threshold
    db.commit()
    db.refresh(inv)
    return inv
