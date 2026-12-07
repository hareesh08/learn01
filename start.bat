@echo off
setlocal

set "ROOT=%~dp0"
set "VENV_PY=%ROOT%.venv\Scripts\python.exe"

if not exist "%VENV_PY%" (
    echo [ERROR] Python virtual environment not found at "%ROOT%.venv".
    echo Run: python -m venv .venv
    exit /b 1
)

echo Starting Learn01 Backend (http://127.0.0.1:8000)...
start "Learn01 Backend" cmd /k "cd /d "%ROOT%backend" && "%VENV_PY%" -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"

echo Starting Learn01 Frontend (http://localhost:5173)...
start "Learn01 Frontend" cmd /k "cd /d "%ROOT%frontend" && npm.cmd run dev"

echo.
echo Learn01 Studio is starting:
echo   Frontend: http://localhost:5173
echo   Backend:  http://127.0.0.1:8000/api/health
echo.
endlocal
