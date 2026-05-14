@echo off
cd /d "%~dp0..\frontend"
echo Starting Vite frontend...
call npm run dev -- --host 127.0.0.1
