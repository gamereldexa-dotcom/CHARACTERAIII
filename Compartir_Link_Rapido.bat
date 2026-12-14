@echo off
title Compartir Mequot AI por Internet (Tunel Temporal)
cd /d "%~dp0"
echo ========================================================
echo   Iniciando servidor local + tunel publico para celular
echo   (Mientras esta ventana este abierta, el link funciona)
echo ========================================================
echo.
start "Mequot Server" /min cmd /c "node server.js"
timeout /t 2 /nobreak >nul
echo Tu contrasena de acceso sigue siendo: 363636
echo Si localtunnel pide "Tunnel Password", usa esta IP publica:
powershell -Command "try { (Invoke-RestMethod 'https://api.ipify.org') } catch { 'No disponible' }"
echo.
echo Generando link publico...
npx -y localtunnel --port 3847
pause
