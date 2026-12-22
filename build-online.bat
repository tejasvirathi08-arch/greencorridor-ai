@echo off
setlocal
cd /d "%~dp0"
node --env-file=.env.local backend/build-online.mjs
if errorlevel 1 goto done
start "" "dist\online"
:done
pause
