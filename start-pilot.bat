@echo off
setlocal
cd /d "%~dp0"
node pilot/server.mjs
pause
