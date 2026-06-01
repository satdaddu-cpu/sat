@echo off
echo.
echo ======================================
echo  Quantum Blockchain Genesis Launch
echo ======================================
echo.
echo Starting local server...
echo Web interface: http://localhost:8000
echo Serving from: standalone/
echo.
echo Press Ctrl+C to stop the server
echo.
cd standalone
python -m http.server 8000 2>nul || python -m SimpleHTTPServer 8000
pause
