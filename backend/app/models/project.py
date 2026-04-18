from sqlalchemy import Column, Integer, String, DateTime, Enum
from sqlalchemy.sql import func
import enum
from app.core.database import Base

class ProjectStatus(str, enum.Enum):
    active = "active"
    completed = "completed"
    paused = "paused"

class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    owner = Column(String, nullable=False)
    status = Column(Enum(ProjectStatus), default=ProjectStatus.active)
    note = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
