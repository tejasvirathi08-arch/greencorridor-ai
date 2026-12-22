@echo off
setlocal
cd /d "%~dp0"
for %%T in (tests\team.mjs tests\online.mjs tests\supabase.mjs tests\exercise.mjs tests/driver.mjs tests\operations.mjs tests\citizen.mjs tests\portal.mjs tests\submission.mjs tests\shared.mjs android\verify.mjs tests\benchmark.mjs tests\pilot.mjs) do (
 node %%T
 if errorlevel 1 goto failed
)
node tests/integration.mjs --handler
if errorlevel 1 goto failed
echo All automated checks passed.
pause
exit /b 0
:failed
echo A check failed. See the error above.
pause
exit /b 1
