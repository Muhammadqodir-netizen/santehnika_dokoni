# Santexnika Do'kon - Biznes Boshqaruv Tizimi

## Talablar
- Python 3.10+
- Node.js 18+
- PostgreSQL 16

## O'rnatish

### 1. Backend
```bash
cd backend
pip install -r requirements.txt
```

### 2. Frontend
```bash
cd frontend
npm install
```

### 3. Database migration
```bash
cd backend
alembic upgrade head
```

## Ishga tushirish

`run.bat` faylini ikki marta bosing yoki:

```bash
# Backend (1-terminal)
cd backend
uvicorn app.main:app --host 127.0.0.1 --port 8000

# Frontend (2-terminal)
cd frontend
npm start
```

## EXE (Windows Installer) qilish

Avval `setup.bat` bilan o'rnatib, keyin:

```bash
build-exe.bat
```

Bu quyidagilarni bajaradi:
1. React frontend → `frontend/build/`
2. FastAPI backend → `backend/dist/server/server.exe` (PyInstaller)
3. Electron + backend + frontend → `dist/Santexnika Dokon Setup.exe`

Tayyor installer `dist/` papkasida bo'ladi.
- admin1 / admin123
- admin2 / admin123

## API Docs
http://127.0.0.1:8000/docs
