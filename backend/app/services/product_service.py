from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException
from app.models.product import Product
from app.models.inventory import Inventory
from app.schemas.product import ProductCreate, ProductUpdate

def create_product(db: Session, data: ProductCreate) -> Product:
    product = Product(**data.model_dump())
    db.add(product)
    db.flush()
    # auto-create inventory record
    inv = Inventory(product_id=product.id, quantity=0)
    db.add(inv)
    db.commit()
    db.refresh(product)
    return product

def search_products(db: Session, q: str):
    return db.query(Product).filter(
        or_(
            Product.name.ilike(f"%{q}%"),
            Product.brand.ilike(f"%{q}%"),
            Product.size.ilike(f"%{q}%"),
            Product.category.ilike(f"%{q}%"),
        )
    ).limit(30).all()

def get_products(db: Session, skip: int = 0, limit: int = 50):
    return db.query(Product).offset(skip).limit(limit).all()

def get_product(db: Session, product_id: int) -> Product:
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return p

def update_product(db: Session, product_id: int, data: ProductUpdate) -> Product:
    p = get_product(db, product_id)
    for k, v in data.model_dump(exclude_none=True).items():
        setattr(p, k, v)
    db.commit()
    db.refresh(p)
    return p

def delete_product(db: Session, product_id: int):
    p = get_product(db, product_id)
    db.delete(p)
    db.commit()
