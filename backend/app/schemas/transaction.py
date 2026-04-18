from pydantic import BaseModel
from typing import Optional, List
from decimal import Decimal
from datetime import datetime
from app.models.transaction import TransactionType

class TransactionItemCreate(BaseModel):
    product_id: Optional[int] = None
    custom_name: Optional[str] = None
    size: Optional[str] = None
    quantity: Decimal
    unit: str = "pcs"
    price: Decimal

class TransactionItemOut(BaseModel):
    id: int
    product_id: Optional[int]
    custom_name: Optional[str]
    size: Optional[str]
    quantity: Decimal
    unit: str
    price: Decimal
    total: Decimal

    model_config = {"from_attributes": True}

class TransactionCreate(BaseModel):
    type: TransactionType
    project_id: Optional[int] = None
    supplier_id: Optional[int] = None
    note: Optional[str] = None
    items: List[TransactionItemCreate]

class TransactionOut(BaseModel):
    id: int
    type: TransactionType
    project_id: Optional[int]
    supplier_id: Optional[int]
    user_id: int
    total_amount: Decimal
    note: Optional[str]
    created_at: datetime
    items: List[TransactionItemOut]

    model_config = {"from_attributes": True}
