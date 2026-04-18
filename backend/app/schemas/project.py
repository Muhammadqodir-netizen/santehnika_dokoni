from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.project import ProjectStatus

class ProjectCreate(BaseModel):
    name: str
    owner: str
    note: Optional[str] = None

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    owner: Optional[str] = None
    status: Optional[ProjectStatus] = None
    note: Optional[str] = None

class ProjectOut(BaseModel):
    id: int
    name: str
    owner: str
    status: ProjectStatus
    note: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}
