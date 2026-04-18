@echo off
echo === Santexnika Dokon - Birinchi marta o'rnatish ===
echo.

echo [1/4] Backend kutubxonalarini o'rnatish...
cd /d %~dp0backend
pip install fastapi uvicorn sqlalchemy alembic psycopg2-binary python-jose[cryptography] passlib[bcrypt] python-multipart pydantic pydantic-settings reportlab
if %errorlevel% neq 0 (
    echo XATOLIK: pip install muvaffaqiyatsiz!
    pause
    exit /b 1
)

echo.
echo [2/4] Frontend kutubxonalarini o'rnatish...
cd /d %~dp0frontend
npm install
if %errorlevel% neq 0 (
    echo XATOLIK: npm install muvaffaqiyatsiz!
    pause
    exit /b 1
)

echo.
echo [3/4] Database migratsiyasi...
cd /d %~dp0backend
alembic upgrade head
if %errorlevel% neq 0 (
    echo XATOLIK: Alembic migration muvaffaqiyatsiz!
    echo PostgreSQL ishga tushganligini va parol to'g'riligini tekshiring.
    pause
    exit /b 1
)

echo.
echo [4/4] Tayyor!
echo.
echo ================================
echo  O'rnatish muvaffaqiyatli tugadi
echo  Ishga tushirish: run.bat
echo ================================
pause
