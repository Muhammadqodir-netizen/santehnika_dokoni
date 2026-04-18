from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectOut
from app.services.project_service import create_project, get_projects, get_project, update_project

router = APIRouter(prefix="/api/projects", tags=["projects"])

@router.get("/", response_model=List[ProjectOut])
def list_projects(skip: int = 0, limit: int = 50, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_projects(db, skip, limit)

@router.get("/{project_id}", response_model=ProjectOut)
def get(project_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return get_project(db, project_id)

@router.post("/", response_model=ProjectOut)
def create(data: ProjectCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return create_project(db, data)

@router.put("/{project_id}", response_model=ProjectOut)
def update(project_id: int, data: ProjectUpdate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return update_project(db, project_id, data)
