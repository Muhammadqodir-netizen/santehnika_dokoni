"""
PyInstaller entry point - bu fayl backend EXE sifatida ishga tushadi
"""
import uvicorn
import sys
import os

# frozen (PyInstaller) holatida path ni to'g'rilash
if getattr(sys, 'frozen', False):
    base_dir = sys._MEIPASS
    os.chdir(base_dir)

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        log_level="warning",
    )
