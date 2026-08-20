@echo off
echo ===================================================
echo   Starting SmartEstate (Backend + Frontend)
echo ===================================================

echo Cleaning up any hanging processes on ports 4200 and 5000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :4200 ^| findstr LISTENING') do (
    taskkill /f /pid %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000 ^| findstr LISTENING') do (
    taskkill /f /pid %%a >nul 2>&1
)

echo Starting backend server in a new window...
start "SmartEstate Backend" cmd /k "cd backend && npm run dev"

echo Starting frontend Angular app in a new window...
start "SmartEstate Frontend" cmd /k "cd frontend && npm start"

echo Both services are starting!
echo Backend will be available at http://localhost:5000
echo Frontend will be available at http://localhost:4200
echo ===================================================
pause
