@echo off
echo Stopping platform server on port 5173...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173') do taskkill /f /pid %%a 2>nul
echo Done!
