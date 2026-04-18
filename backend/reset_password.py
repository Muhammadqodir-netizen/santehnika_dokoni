from passlib.context import CryptContext
from app.core.database import SessionLocal
from app.models.user import User

ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
new_hash = ctx.hash("admin123")
print("New hash:", new_hash)

db = SessionLocal()
try:
    users = db.query(User).all()
    for u in users:
        u.hashed_password = new_hash
        print(f"Updated: {u.username}")
    db.commit()
    print("Done!")
finally:
    db.close()
