@echo off
cd /d "%~dp0"
if "%PORT%"=="" set PORT=3000
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Install the LTS version from https://nodejs.org and run this file again.
  echo Or use the portable folder, which does not need Node.js.
  pause
  exit /b 1
)
if not exist node_modules (
  echo First run: downloading required files. This takes 1-2 minutes...
  call npm install --omit=optional
)
echo Starting the Hamkke Harang app.
echo Keep this window open while you use the app. Close it to stop the app.
start "" /min cmd /c "timeout /t 3 >nul && start http://localhost:%PORT%"
node --env-file-if-exists=.env src\server.js
echo.
echo The app has stopped. If there is an error message above, show it to your administrator.
pause