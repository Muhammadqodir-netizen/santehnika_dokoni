from pydantic import BaseModel
from typing import Optional
from decimal import Decimal
from datetime import datetime

class ProductCreate(BaseModel):
    name: str
    category: Optional[str] = None
    size: Optional[str] = None
    brand: Optional[str] = None
    unit: str = "pcs"

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    size: Optional[str] = None
    brand: Optional[str] = None
    unit: Optional[str] = None
    last_price: Optional[Decimal] = None

class ProductOut(BaseModel):
    id: int
    name: str
    category: Optional[str]
    size: Optional[str]
    brand: Optional[str]
    unit: str
    last_price: Optional[Decimal]
    created_at: datetime

    model_config = {"from_attributes": True}
