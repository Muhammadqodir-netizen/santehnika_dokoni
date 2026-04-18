@echo off
set NODE_PATH=C:\Program Files\nodejs
set PATH=%NODE_PATH%;%PATH%

echo === Santexnika Dokon ishga tushmoqda ===

echo Backend ishga tushmoqda...
start "Backend - FastAPI" cmd /k "cd /d %~dp0backend && python -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

echo 4 soniya kutilmoqda...
timeout /t 4 /nobreak >nul

echo Frontend ishga tushmoqda...
start "Frontend - React" cmd /k "set PATH=C:\Program Files\nodejs;%PATH% && cd /d %~dp0frontend && npm.cmd start"

echo.
echo ================================
echo  Backend:  http://127.0.0.1:8000
echo  Frontend: http://localhost:3000
echo  API Docs: http://127.0.0.1:8000/docs
echo  Login:    admin1 / admin123
echo ================================
