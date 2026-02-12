@echo off
cd /d "%~dp0"

echo [INFO] Installing/Verifying Python dependencies...
py -m pip install -r requirements.txt
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install dependencies. Checking if 'python' works...
    python -m pip install -r requirements.txt
)

echo [INFO] Starting ML Service...
py main.py
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] 'py' command failed. Trying 'python'...
    python main.py
)

pause
