@echo off
rem Little Doctors v19: starts the iPhone playtest server (see PLAYTEST-IPHONE-V19.md). Nothing is installed.
title Little Doctors v19 - iPhone playtest (close this window to stop)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve-iphone-playtest.ps1"
echo.
pause
