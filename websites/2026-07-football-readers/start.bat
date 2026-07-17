@echo off
cd /d "%~dp0"
echo Starting Soccer Commentator Academy Backend Server...
echo The app will open in your default browser shortly.
echo Leave this window open while you use the app!
echo.
start http://localhost:3001/readers.html
node server.js
pause
