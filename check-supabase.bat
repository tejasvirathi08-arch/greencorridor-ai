@echo off
setlocal
cd /d "%~dp0"
node --env-file=.env.local backend/check-cloud.mjs
set "result=%errorlevel%"
pause
exit /b %result%
