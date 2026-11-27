@echo off
title EduMate AI - Personal Learning Tutor
echo ===================================================================
echo     EduMate AI - An Intelligent Personal Learning Tutor
echo ===================================================================
echo.
echo [1/2] Checking and installing dependencies...
call npm install
echo.
echo [2/2] Launching EduMate AI Classroom in your default browser...
start http://localhost:5173
echo.
echo Running local development server on http://localhost:5173
call npm run dev
pause
