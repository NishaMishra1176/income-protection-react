@echo off
title Income Protection Platform
cd /d "%~dp0"
echo ========================================================
echo   Income Protection ^& Micro-Insurance Platform
echo   Local URL:    http://localhost:5173
echo   Network URL:  http://192.168.1.2:5173
echo ========================================================
echo.
echo Starting development server...
npm.cmd run dev -- --host 0.0.0.0
pause
