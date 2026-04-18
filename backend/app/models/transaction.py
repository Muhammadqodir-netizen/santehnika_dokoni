from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base

class TransactionType(str, enum.Enum):
    shop_sale = "shop_sale"
    construction_project = "construction_project"

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, index=True)
    type = Column(Enum(TransactionType), nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    total_amount = Column(Numeric(14, 2), default=0)
    note = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    items = relationship("TransactionItem", back_populates="transaction")
    project = relationship("Project")
    supplier = relationship("Supplier")
    user = relationship("User")

class TransactionItem(Base):
    __tablename__ = "transaction_items"
    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(Integer, ForeignKey("transactions.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=True)
    custom_name = Column(String, nullable=True)
    size = Column(String, nullable=True)
    quantity = Column(Numeric(12, 3), nullable=False)
    unit = Column(String, default="pcs")
    price = Column(Numeric(12, 2), nullable=False)
    total = Column(Numeric(14, 2), nullable=False)
    transaction = relationship("Transaction", back_populates="items")
    product = relationship("Product")
