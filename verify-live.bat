@echo off
setlocal
cd /d "%~dp0"
node backend/verify-live.mjs
if errorlevel 1 (
  pause
  exit /b 1
)
start "" "https://greencorridor-ai.netlify.app/"
pause
