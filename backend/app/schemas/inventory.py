from pydantic import BaseModel
from typing import Optional
from decimal import Decimal
from datetime import datetime
from app.schemas.product import ProductOut

class InventoryUpdate(BaseModel):
    quantity: Optional[Decimal] = None
    min_threshold: Optional[Decimal] = None

class InventoryAddStock(BaseModel):
    product_id: int
    quantity: Decimal

class InventoryOut(BaseModel):
    id: int
    product_id: int
    quantity: Decimal
    min_threshold: Decimal
    updated_at: datetime
    product: ProductOut

    model_config = {"from_attributes": True}
