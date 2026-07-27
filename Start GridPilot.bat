@echo off
title GridPilot AI
cd /d "%~dp0"

echo.
echo   ==========================================
echo     GridPilot AI - starting up
echo   ==========================================
echo.

REM --- Check that Node.js is installed -------------------------------
where node >nul 2>nul
if errorlevel 1 (
  echo   [!] Node.js is not installed on this computer.
  echo.
  echo   GridPilot needs Node.js to run. To install it:
  echo.
  echo     1. Go to  https://nodejs.org
  echo     2. Download the "LTS" version
  echo     3. Run the installer, accepting the defaults
  echo     4. Double-click this file again
  echo.
  echo   Press any key to close this window.
  pause >nul
  exit /b 1
)

REM --- Install dependencies the first time only ----------------------
if not exist "node_modules\" (
  echo   First time setup - installing the app's components.
  echo   This takes a minute or two, and only happens once.
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo   [!] Setup failed. Check your internet connection and try again.
    echo.
    echo   Press any key to close this window.
    pause >nul
    exit /b 1
  )
  echo.
  echo   Setup complete.
  echo.
)

echo   Starting the app - your browser will open automatically.
echo.
echo   Leave this window open while you use GridPilot.
echo   To stop the app, close this window or press Ctrl+C.
echo.

call npm start

REM --- If the server exits unexpectedly, keep the window readable -----
echo.
echo   The app has stopped.
echo.
echo   Press any key to close this window.
pause >nul
