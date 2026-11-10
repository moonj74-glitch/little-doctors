@echo off
rem Little Doctors v17: starts the iPhone playtest server (see PLAYTEST-IPHONE-V17.md). Nothing is installed.
title Little Doctors v17 - iPhone playtest (close this window to stop)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve-iphone-playtest.ps1"
echo.
pause
