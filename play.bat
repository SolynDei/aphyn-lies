@echo off
setlocal
cd /d "%~dp0"
title APHYN LIES - Local Test Server

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js no esta instalado o no esta en el PATH.
    pause
    exit /b 1
)

echo Iniciando servidor local fijo en http://127.0.0.1:4173/ ...
echo Tu progreso se conserva entre actualizaciones y se respalda en .local-save.json.
echo Cierra esta ventana o presiona Ctrl+C para detener el servidor.
echo.

node scripts\play-server.mjs

pause
