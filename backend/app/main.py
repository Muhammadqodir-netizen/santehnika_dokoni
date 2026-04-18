from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base
from app.models import *  # noqa - register all models
from app.routers import auth, users, products, inventory, transactions, projects, suppliers, debts, reports, audit, pdf
from app.core.security import hash_password
from app.core.database import SessionLocal
from app.models.user import User
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Plumbing Shop Manager", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# include all routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(products.router)
app.include_router(inventory.router)
app.include_router(transactions.router)
app.include_router(projects.router)
app.include_router(suppliers.router)
app.include_router(debts.router)
app.include_router(reports.router)
app.include_router(audit.router)
app.include_router(pdf.router)

@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    # seed default admin users
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            admins = [
                User(username="admin1", full_name="Admin One", hashed_password=hash_password("admin123"), is_admin=True),
                User(username="admin2", full_name="Admin Two", hashed_password=hash_password("admin123"), is_admin=True),
            ]
            db.add_all(admins)
            db.commit()
            logger.info("Default admin users created: admin1/admin123, admin2/admin123")
    finally:
        db.close()

@app.get("/")
def root():
    return {"status": "running", "app": "Plumbing Shop Manager"}
