@echo off
cd /d "%~dp0..\backend"

:: Start FastAPI backend using virtual environment's python
set VENV_PY=venv\Scripts\python.exe

if not exist "%VENV_PY%" (
    echo [!] Virtual environment python not found at %VENV_PY%.
    pause
    exit /b 1
)

echo Starting FastAPI backend on port 8000...
"%VENV_PY%" -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
