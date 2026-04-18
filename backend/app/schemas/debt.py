from pydantic import BaseModel
from typing import Optional, List
from decimal import Decimal
from datetime import datetime
from app.models.debt import DebtType

class DebtCreate(BaseModel):
    type: DebtType
    supplier_id: Optional[int] = None
    project_id: Optional[int] = None
    transaction_id: Optional[int] = None
    total_amount: Decimal
    note: Optional[str] = None

class PaymentCreate(BaseModel):
    debt_id: int
    amount: Decimal
    note: Optional[str] = None

class PaymentOut(BaseModel):
    id: int
    debt_id: int
    amount: Decimal
    note: Optional[str]
    paid_at: datetime
    model_config = {"from_attributes": True}

class DebtOut(BaseModel):
    id: int
    type: DebtType
    supplier_id: Optional[int]
    project_id: Optional[int]
    transaction_id: Optional[int]
    total_amount: Decimal
    paid_amount: Decimal
    note: Optional[str]
    created_at: datetime
    payments: List[PaymentOut] = []
    model_config = {"from_attributes": True}
