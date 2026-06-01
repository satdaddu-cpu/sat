@echo off
REM Quantum Blockchain Genesis - One-Click Launcher (Windows)

echo.
echo 🚀 Quantum Blockchain Genesis - Dashboard Launcher
echo ==================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Check if npm dependencies are installed
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    call npm install
)

echo 🌐 Starting web server...
echo.

REM Create a simple HTTP server script
(
    echo const http = require('http');
    echo const fs = require('fs');
    echo const path = require('path');
    echo.
    echo const PORT = 3000;
    echo const DASHBOARD_PATH = path.join(__dirname, 'dashboard.html');
    echo.
    echo const server = http.createServer((req, res) =^> {
    echo     if (req.url === '/' ^|^| req.url === '/dashboard') {
    echo         fs.readFile(DASHBOARD_PATH, (err, data) =^> {
    echo             if (err) {
    echo                 res.writeHead(404);
    echo                 res.end('Dashboard not found');
    echo             } else {
    echo                 res.writeHead(200, { 'Content-Type': 'text/html' });
    echo                 res.end(data);
    echo             }
    echo         });
    echo     } else {
    echo         res.writeHead(404);
    echo         res.end('Not Found');
    echo     }
    echo });
    echo.
    echo server.listen(PORT, () =^> {
    echo     console.log(`✅ Dashboard running at http://localhost:${PORT}`);
    echo     console.log('Press Ctrl+C to stop the server');
    echo });
) > _server.js

echo ✅ Dashboard is now running at:
echo    http://localhost:3000
echo.
echo 🌐 Opening in browser...
echo.

REM Open in default browser
start http://localhost:3000

REM Start the server
call node _server.js
