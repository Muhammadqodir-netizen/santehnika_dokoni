from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from app.models.transaction import Transaction, TransactionType
from app.models.debt import Debt
from app.models.inventory import Inventory

def get_date_range(period: str):
    now = datetime.now()
    if period == "daily":
        start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    elif period == "weekly":
        start = now - timedelta(days=now.weekday())
        start = start.replace(hour=0, minute=0, second=0, microsecond=0)
    elif period == "monthly":
        start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    elif period == "yearly":
        start = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)
    else:
        start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    return start, now

def get_sales_report(db: Session, period: str = "daily"):
    start, end = get_date_range(period)
    txns = db.query(Transaction).filter(
        Transaction.type == TransactionType.shop_sale,
        Transaction.created_at >= start,
        Transaction.created_at <= end
    ).all()
    total = sum(float(t.total_amount) for t in txns)
    return {"period": period, "count": len(txns), "total": total, "transactions": txns}

def get_project_report(db: Session, period: str = "daily"):
    start, end = get_date_range(period)
    txns = db.query(Transaction).filter(
        Transaction.type == TransactionType.construction_project,
        Transaction.created_at >= start,
        Transaction.created_at <= end
    ).all()
    total = sum(float(t.total_amount) for t in txns)
    return {"period": period, "count": len(txns), "total": total, "transactions": txns}

def get_dashboard(db: Session):
    start_today = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)

    today_sales = db.query(func.sum(Transaction.total_amount)).filter(
        Transaction.type == TransactionType.shop_sale,
        Transaction.created_at >= start_today
    ).scalar() or 0

    today_projects = db.query(func.sum(Transaction.total_amount)).filter(
        Transaction.type == TransactionType.construction_project,
        Transaction.created_at >= start_today
    ).scalar() or 0

    total_debt = db.query(
        func.sum(Debt.total_amount - Debt.paid_amount)
    ).scalar() or 0

    low_stock = db.query(Inventory).filter(
        Inventory.quantity <= Inventory.min_threshold
    ).count()

    return {
        "today_sales": float(today_sales),
        "today_project_supplies": float(today_projects),
        "outstanding_debts": float(total_debt),
        "low_stock_count": low_stock,
    }
