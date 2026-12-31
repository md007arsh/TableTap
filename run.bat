@echo off
setlocal enabledelayedexpansion
title TableTap Launcher
cd /d "%~dp0"

echo.
echo ============================================================
echo   TableTap - One-Click Local Launcher
echo ============================================================
echo.

:: 1. Check Node.js
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js 18+ from https://nodejs.org/ and try again.
    echo.
    pause
    exit /b 1
)

:: 2. Ensure backend\.env exists
if not exist "backend\.env" (
    echo [1/5] Creating backend\.env from backend\.env.example...
    copy /Y "backend\.env.example" "backend\.env" >nul
    for /f "delims=" %%S in ('node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"') do set "GEN_SECRET=%%S"
    powershell -NoProfile -Command "(Get-Content 'backend\.env') -replace 'replace-this-with-a-long-random-secret-key-at-least-32-chars', '!GEN_SECRET!' | Set-Content 'backend\.env'"
) else (
    echo [1/5] Found backend\.env configuration.
)

:: 3. Install dependencies if missing
if not exist "backend\node_modules" (
    echo [2/5] Installing backend dependencies...
    call npm --prefix backend install
    if errorlevel 1 goto err_backend_install
) else (
    echo [2/5] Backend dependencies already installed.
)

if not exist "frontend\node_modules" (
    echo [2/5] Installing frontend dependencies...
    call npm --prefix frontend install
    if errorlevel 1 goto err_frontend_install
) else (
    echo [2/5] Frontend dependencies already installed.
)

:: 4. Check / start PostgreSQL on localhost:5432
echo [3/5] Checking PostgreSQL database on localhost:5432...
call :check_postgres
if "!PG_READY!"=="1" goto pg_is_ready

echo PostgreSQL is not running yet. Checking local Windows service...
powershell -NoProfile -Command "Get-Service -Name '*postgres*' -ErrorAction SilentlyContinue | Where-Object { $_.Status -ne 'Running' } | Start-Service -ErrorAction SilentlyContinue" >nul 2>&1
powershell -NoProfile -Command "Start-Sleep -Seconds 3" >nul 2>&1
call :check_postgres
if "!PG_READY!"=="1" goto pg_is_ready

where docker >nul 2>&1
if errorlevel 1 goto pg_is_ready

echo Trying Docker Compose to start PostgreSQL...
docker info >nul 2>&1
if not errorlevel 1 goto docker_ready

if exist "C:\Program Files\Docker\Docker\Docker Desktop.exe" (
    echo Starting Docker Desktop...
    start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"
)
set /a DOCKER_WAIT=0

:wait_docker
powershell -NoProfile -Command "Start-Sleep -Seconds 3" >nul 2>&1
docker info >nul 2>&1
if not errorlevel 1 goto docker_ready
set /a DOCKER_WAIT+=3
if !DOCKER_WAIT! lss 60 (
    echo Waiting for Docker engine... !DOCKER_WAIT!s
    goto wait_docker
)
goto pg_is_ready

:docker_ready
docker compose up -d postgres
if errorlevel 1 goto pg_is_ready
set /a PG_WAIT=0

:wait_pg
call :check_postgres
if "!PG_READY!"=="1" goto pg_is_ready
powershell -NoProfile -Command "Start-Sleep -Seconds 2" >nul 2>&1
set /a PG_WAIT+=2
if !PG_WAIT! lss 40 goto wait_pg

:pg_is_ready
if "!PG_READY!"=="0" (
    echo.
    echo [WARNING] PostgreSQL is NOT running on localhost:5432.
    echo Please start ONE of the following, then double-click run.bat again:
    echo   1. Open Docker Desktop and wait until it shows "Engine running"
    echo   2. Start your local PostgreSQL 16 service
    echo.
    set /p OPEN_UI="Open the frontend UI preview anyway (no login/DB)? (Y/N): "
    if /I "!OPEN_UI!"=="Y" (
        start "TableTap Frontend" /D "%~dp0frontend" cmd /k npm run dev
        powershell -NoProfile -Command "Start-Sleep -Seconds 4" >nul 2>&1
        start "" "http://localhost:5173"
    )
    echo.
    pause
    exit /b 1
)

echo PostgreSQL is ready on localhost:5432!

:: 5. Sync Prisma Client and database schema
echo [4/5] Preparing database schema with Prisma...
pushd backend
call npx prisma generate
if errorlevel 1 (
    popd
    echo [ERROR] Prisma generate failed.
    pause
    exit /b 1
)

if exist "prisma\migrations" (
    call npx prisma migrate deploy
) else (
    call npx prisma db push --skip-generate
)
if errorlevel 1 (
    popd
    echo [ERROR] Could not sync schema with PostgreSQL.
    echo Check DATABASE_URL in backend\.env and make sure the database exists.
    pause
    exit /b 1
)
popd

:: 6. Launch backend and frontend in separate titled windows
echo [5/5] Starting TableTap Backend and Frontend servers...
start "TableTap Backend" /D "%~dp0backend" cmd /k npm run dev
start "TableTap Frontend" /D "%~dp0frontend" cmd /k npm run dev

echo Waiting for servers to become ready...
powershell -NoProfile -Command "$ready=$false; for($i=0;$i -lt 30;$i++){ try { $b=Invoke-WebRequest -Uri 'http://localhost:5000/api/v1/health' -UseBasicParsing -TimeoutSec 2; $f=Invoke-WebRequest -Uri 'http://localhost:5173' -UseBasicParsing -TimeoutSec 2; if($b.StatusCode -eq 200 -and $f.StatusCode -eq 200){ $ready=$true; break } } catch {}; Start-Sleep -Seconds 1 }; if($ready){ exit 0 } else { exit 1 }"

start "" "http://localhost:5173"

echo.
echo ============================================================
echo   TableTap is running!
echo.
echo   Frontend : http://localhost:5173
echo   Backend  : http://localhost:5000
echo   Health   : http://localhost:5000/api/v1/health
echo.
echo   To stop everything, run stop.bat (or close both windows).
echo ============================================================
echo.
pause
exit /b 0

:err_backend_install
echo [ERROR] Failed to install backend dependencies.
pause
exit /b 1

:err_frontend_install
echo [ERROR] Failed to install frontend dependencies.
pause
exit /b 1

:check_postgres
set "PG_READY=0"
powershell -NoProfile -Command "$c = New-Object System.Net.Sockets.TcpClient; try { $c.Connect('127.0.0.1', 5432); $c.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 set "PG_READY=1"
exit /b 0
