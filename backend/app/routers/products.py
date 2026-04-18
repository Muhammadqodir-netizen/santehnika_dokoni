from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.product import ProductCreate, ProductUpdate, ProductOut
from app.services.product_service import create_product, search_products, get_products, get_product, update_product, delete_product

router = APIRouter(prefix="/api/products", tags=["products"])

@router.get("/search", response_model=List[ProductOut])
def search(q: str = Query(..., min_length=1), db: Session = Depends(get_db), _=Depends(get_current_user)):
    return search_products(db, q)

@router.get("/", response_model=List[ProductOut])
def list_products(skip: int = 0, limit: int = 50, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_products(db, skip, limit)

@router.get("/{product_id}", response_model=ProductOut)
def get(product_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_product(db, product_id)

@router.post("/", response_model=ProductOut)
def create(data: ProductCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return create_product(db, data)

@router.put("/{product_id}", response_model=ProductOut)
def update(product_id: int, data: ProductUpdate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return update_product(db, product_id, data)

@router.delete("/{product_id}")
def delete(product_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    delete_product(db, product_id)
    return {"ok": True}
