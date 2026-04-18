from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.debt import Debt, Payment
from app.schemas.debt import DebtCreate, PaymentCreate

def create_debt(db: Session, data: DebtCreate) -> Debt:
    debt = Debt(**data.model_dump())
    db.add(debt)
    db.commit()
    db.refresh(debt)
    return debt

def get_debts(db: Session, supplier_id: int = None, project_id: int = None):
    q = db.query(Debt)
    if supplier_id:
        q = q.filter(Debt.supplier_id == supplier_id)
    if project_id:
        q = q.filter(Debt.project_id == project_id)
    return q.order_by(Debt.created_at.desc()).all()

def add_payment(db: Session, data: PaymentCreate) -> Payment:
    debt = db.query(Debt).filter(Debt.id == data.debt_id).first()
    if not debt:
        raise HTTPException(status_code=404, detail="Debt not found")
    remaining = float(debt.total_amount) - float(debt.paid_amount)
    if float(data.amount) > remaining:
        raise HTTPException(status_code=400, detail=f"Payment exceeds remaining debt: {remaining}")
    payment = Payment(debt_id=data.debt_id, amount=data.amount, note=data.note)
    db.add(payment)
    debt.paid_amount = float(debt.paid_amount) + float(data.amount)
    db.commit()
    db.refresh(payment)
    return payment
