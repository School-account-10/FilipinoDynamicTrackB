@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed on this computer.
  echo Download it from https://nodejs.org , install it, then double-click start.bat again.
  echo.
  pause
  exit /b 1
)
node server.js
echo.
echo The helper has stopped. You can close this window.
pause
