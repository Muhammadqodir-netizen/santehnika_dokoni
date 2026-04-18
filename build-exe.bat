@echo off
echo === EXE Build jarayoni ===
echo.

REM 1. Frontend build
echo [1/4] Frontend build qilinmoqda...
cd /d %~dp0frontend
call npm run build
if %errorlevel% neq 0 (
    echo XATOLIK: Frontend build muvaffaqiyatsiz!
    pause
    exit /b 1
)

REM 2. Backend PyInstaller
echo.
echo [2/4] Backend EXE qilinmoqda (PyInstaller)...
cd /d %~dp0backend
pip install pyinstaller
pyinstaller server.spec --clean
if %errorlevel% neq 0 (
    echo XATOLIK: PyInstaller muvaffaqiyatsiz!
    pause
    exit /b 1
)

REM 3. Electron dependencies
echo.
echo [3/4] Electron kutubxonalari o'rnatilmoqda...
cd /d %~dp0electron
call npm install
if %errorlevel% neq 0 (
    echo XATOLIK: Electron npm install muvaffaqiyatsiz!
    pause
    exit /b 1
)

REM 4. Electron build (Windows installer)
echo.
echo [4/4] Windows installer yaratilmoqda...
call npx electron-builder --win
if %errorlevel% neq 0 (
    echo XATOLIK: Electron build muvaffaqiyatsiz!
    pause
    exit /b 1
)

echo.
echo ================================
echo  EXE tayyor: dist\ papkasida
echo ================================
pause
