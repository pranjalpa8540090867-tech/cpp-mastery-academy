@echo off
title C++ Mastery Academy
cd /d "%~dp0"
echo ================================================
echo   C++ MASTERY ACADEMY - Local Full-Stack Server
echo ================================================
if not exist "node_modules" (
  echo Installing dependencies...
  call npm.cmd install
)
echo Starting backend API (:4000) and frontend Vite (:5173)...
echo Open http://localhost:5173 in your browser once ready!
call npm.cmd run dev
pause
