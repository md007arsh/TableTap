@echo off
setlocal
title TableTap Stopper
cd /d "%~dp0"

echo Stopping TableTap Backend and Frontend windows...
taskkill /FI "WINDOWTITLE eq TableTap Backend*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq TableTap Frontend*" /T /F >nul 2>&1

where docker >nul 2>&1
if not errorlevel 1 (
    docker info >nul 2>&1
    if not errorlevel 1 (
        echo Stopping Docker PostgreSQL container...
        docker compose down >nul 2>&1
    )
)

echo.
echo TableTap has been stopped.
powershell -NoProfile -Command "Start-Sleep -Seconds 2" >nul 2>&1
exit /b 0
