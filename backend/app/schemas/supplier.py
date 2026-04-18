from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class SupplierCreate(BaseModel):
    name: str
    contact: Optional[str] = None
    address: Optional[str] = None
    note: Optional[str] = None

class SupplierUpdate(BaseModel):
    name: Optional[str] = None
    contact: Optional[str] = None
    address: Optional[str] = None
    note: Optional[str] = None

class SupplierOut(BaseModel):
    id: int
    name: str
    contact: Optional[str]
    address: Optional[str]
    note: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}
