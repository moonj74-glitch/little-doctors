@echo off
rem Little Doctors v21: starts the iPhone playtest server (see PLAYTEST-IPHONE-V21.md). Nothing is installed.
title Little Doctors v21 - iPhone playtest (close this window to stop)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve-iphone-playtest.ps1"
echo.
pause
