@echo off
setlocal
cd /d "%~dp0"
set PORT=3001
node --env-file-if-exists=.env.local server.mjs
pause
