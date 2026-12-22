@echo off
setlocal
cd /d "%~dp0"
set PORT=3010
set DB=:memory:
node --env-file-if-exists=.env.local server.mjs
pause
