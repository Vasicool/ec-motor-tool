@echo off
echo.
echo  EC Motor Selection Tool — FREE (No Python needed)
echo  ==================================================

:: Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo  ERROR: Node.js is not installed.
    echo  Download from: https://nodejs.org  ^(choose LTS version^)
    echo.
    pause
    exit /b 1
)

:: Install dependencies if needed
if not exist node_modules (
    echo  Installing dependencies...
    npm install
    echo.
)

echo  Starting server...
echo  Open your browser to: http://localhost:3000
echo.
node server.js
pause
