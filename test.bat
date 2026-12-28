@echo off
rem Oyunu bu bilgisayarda acar ve denemeleri calistirir. Cift tiklamak yeterli.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0araclar\test.ps1" %*
if errorlevel 1 pause
