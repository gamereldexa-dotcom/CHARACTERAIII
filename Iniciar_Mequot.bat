@echo off
title Mequot Character AI
cd /d "%~dp0"
echo Iniciando servidor de Mequot AI...
start "" http://127.0.0.1:3847
node server.js
pause
