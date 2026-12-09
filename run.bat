@echo off
title Bilirkisi Baki: Dijital Kadi
cd /d "%~dp0"
echo Bilirkisi Baki baslatiliyor...
powershell -ExecutionPolicy Bypass -File "%~dp0start-server.ps1"
pause
