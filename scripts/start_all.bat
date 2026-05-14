@echo off
setlocal EnableDelayedExpansion

echo.
echo  #################################################################
echo  #                                                               #
echo  #                 HOLOMED AI STARTUP SEQUENCE                   #
echo  #                                                               #
echo  #################################################################
echo.

:: Detect project root
pushd "%~dp0.."
set PROJECT_ROOT=%cd%
popd
cd /d "%PROJECT_ROOT%"

:: --- BACKEND SETUP ---
echo [1/8] Checking for backend environment...
if not exist "backend\\venv" (
    echo [*] Creating virtual environment...
    py -3.12 -m venv backend\\venv
    if errorlevel 1 (
        echo [!] Failed to create venv with Python 3.12. Trying default python...
        python -m venv backend\\venv
    )
) else (
    echo [*] Virtual environment already exists. Skipping creation.
)

echo [2/8] Ensuring backend dependencies...
call backend\\venv\\Scripts\\activate.bat
pip install -r backend\\requirements.txt
if errorlevel 1 (
    echo [!] Dependency installation failed. Check your internet connection.
    pause
    exit /b 1
)

:: --- FRONTEND SETUP ---
echo [3/8] Checking for frontend dependencies...
cd frontend
if not exist "node_modules" (
    echo [*] node_modules missing. Installing...
    call npm install
)
cd ..

:: --- OLLAMA SETUP ---
echo [4/8] Checking for local AI engine (Ollama)...
where ollama >nul 2>&1
if errorlevel 1 (
    echo [!] Ollama not found in PATH. AI features will be disabled.
) else (
    echo [*] Ollama detected. Checking if server is running...
    powershell -Command "try { $res = Invoke-WebRequest -Uri http://127.0.0.1:11434/api/tags -UseBasicParsing -ErrorAction Stop; exit 0 } catch { exit 1 }"
    if errorlevel 1 (
        echo [*] Starting Ollama server...
        start "Ollama" ollama serve
        timeout /t 5 /nobreak >nul
    )
    echo [*] Ensuring model llama3.1:8b is available...
    ollama pull llama3.1:8b
)

:: --- START SERVICES ---
echo [5/8] Starting Backend...
:: Start backend in a separate window
start "HoloMedAI Backend" cmd /k "scripts\start_backend.bat"

echo [6/8] Waiting for Backend to be healthy...

set BACKEND_READY=0

for /L %%i in (1,1,60) do (
    curl -s -o NUL -w "%%{http_code}" http://127.0.0.1:8000/health > temp_health.txt
    set /p STATUS=<temp_health.txt
    del temp_health.txt

    if "!STATUS!"=="200" (
        set BACKEND_READY=1
        goto backend_ready
    )

    echo [WAIT] Health check failed. Retrying... (%%i/60)
    ping -n 3 127.0.0.1 > NUL
)

:backend_ready

if "%BACKEND_READY%"=="0" (
    echo [ERROR] Backend failed to become healthy.
    pause
    exit /b 1
)

echo [OK] Backend is healthy.

echo [7/8] Starting Frontend...
start "HoloMedAI Frontend" /min cmd /c ^
    "cd /d "%PROJECT_ROOT%\frontend" && npm run dev"

echo [8/8] Waiting for Frontend to be reachable...

set FRONTEND_READY=0

for /L %%i in (1,1,60) do (
    curl -s -o NUL -w "%%{http_code}" http://127.0.0.1:5173 > temp_frontend.txt
    set /p STATUS=<temp_frontend.txt
    del temp_frontend.txt

    if "!STATUS!"=="200" (
        set FRONTEND_READY=1
        goto frontend_ready
    )

    echo [WAIT] Frontend not ready yet... (%%i/60)
    ping -n 3 127.0.0.1 > NUL
)

:frontend_ready

if "%FRONTEND_READY%"=="0" (
    echo [ERROR] Frontend failed to start.
    pause
    exit /b 1
)

echo [OK] Frontend is reachable.

start http://127.0.0.1:5173

echo.
echo [SUCCESS] HoloMedAI is fully operational.
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://127.0.0.1:5173
echo Ollama:   http://127.0.0.1:11434
