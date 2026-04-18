from sqlalchemy.orm import Session
from fastapi import HTTPException
from decimal import Decimal
from app.models.transaction import Transaction, TransactionItem, TransactionType
from app.models.product import Product
from app.schemas.transaction import TransactionCreate
from app.services.inventory_service import deduct_stock

def create_transaction(db: Session, data: TransactionCreate, user_id: int) -> Transaction:
    total = Decimal("0")
    items_data = []

    for item in data.items:
        item_total = item.quantity * item.price
        total += item_total

        # update last_price on product
        if item.product_id:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if product:
                product.last_price = item.price

        items_data.append({
            "product_id": item.product_id,
            "custom_name": item.custom_name,
            "size": item.size,
            "quantity": item.quantity,
            "unit": item.unit,
            "price": item.price,
            "total": item_total,
        })

    txn = Transaction(
        type=data.type,
        project_id=data.project_id,
        supplier_id=data.supplier_id,
        user_id=user_id,
        total_amount=total,
        note=data.note,
    )
    db.add(txn)
    db.flush()

    for item_d in items_data:
        ti = TransactionItem(transaction_id=txn.id, **item_d)
        db.add(ti)
        # deduct inventory only for shop sales
        if data.type == TransactionType.shop_sale and item_d["product_id"]:
            deduct_stock(db, item_d["product_id"], float(item_d["quantity"]))

    db.commit()
    db.refresh(txn)
    return txn

def get_transactions(db: Session, type: str = None, skip: int = 0, limit: int = 50):
    q = db.query(Transaction)
    if type:
        q = q.filter(Transaction.type == type)
    return q.order_by(Transaction.created_at.desc()).offset(skip).limit(limit).all()

def get_transaction(db: Session, txn_id: int) -> Transaction:
    txn = db.query(Transaction).filter(Transaction.id == txn_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return txn
