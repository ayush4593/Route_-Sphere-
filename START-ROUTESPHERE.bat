@echo off
setlocal
cd /d "%~dp0"
echo ========================================
echo          RouteSphere Launcher
echo ========================================
where node >nul 2>nul || (echo Node.js is not installed. Install Node.js 20+ from https://nodejs.org and try again.& pause & exit /b 1)
if not exist node_modules (echo Installing dependencies...& npm install) else (echo Dependencies already installed.)
if errorlevel 1 (echo Dependency installation failed. Check your internet connection and Node.js version.& pause & exit /b 1)
if not exist server\.env copy server\.env.example server\.env >nul
echo Starting RouteSphere. Keep this terminal open.
npm run dev
pause
