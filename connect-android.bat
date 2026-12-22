@echo off
setlocal
cd /d "%~dp0"
set "ADB=adb.exe"
if exist "%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe" set "ADB=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe"
if exist "%ANDROID_HOME%\platform-tools\adb.exe" set "ADB=%ANDROID_HOME%\platform-tools\adb.exe"
if exist "%ANDROID_SDK_ROOT%\platform-tools\adb.exe" set "ADB=%ANDROID_SDK_ROOT%\platform-tools\adb.exe"
"%ADB%" version >nul 2>&1
if errorlevel 1 (
 echo Install Android SDK Platform-Tools and add adb to PATH.
 echo https://developer.android.com/tools/releases/platform-tools
 pause
 exit /b 1
)
"%ADB%" -d get-state
if errorlevel 1 goto failed
"%ADB%" -d reverse tcp:3010 tcp:3010
if errorlevel 1 goto failed
"%ADB%" -d reverse tcp:3001 tcp:3001
if errorlevel 1 goto failed
echo USB forwarding is active. Keep the cable connected.
echo Start start-rehearsal.bat or start-training.bat, then choose the matching mode in the APK.
pause
exit /b 0
:failed
echo Connect one Android device via USB and accept its debugging prompt only on your own computer.
pause
exit /b 1
