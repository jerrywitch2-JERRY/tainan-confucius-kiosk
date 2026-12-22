@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

echo ====================================================================
echo   Tainan Confucius Temple 55" Transparent OLED Kiosk Prototype
echo   Starting local web server at http://localhost:8765 ...
echo ====================================================================
echo.

start "" "http://localhost:8765"

where python >nul 2>nul
if %errorlevel%==0 (
  echo [Launcher] Using Python HTTP server...
  python -m http.server 8765 --bind 127.0.0.1
  goto :end
)

where py >nul 2>nul
if %errorlevel%==0 (
  echo [Launcher] Using Python Launcher (py)...
  py -m http.server 8765 --bind 127.0.0.1
  goto :end
)

echo [Launcher] Python not detected. Starting built-in Windows PowerShell server...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve_win.ps1" -Port 8765

:end
echo.
echo Server stopped. You may close this window.
pause
