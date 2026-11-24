@echo off
rem Little Doctors v24: starts the iPhone playtest server (see PLAYTEST-IPHONE-V24.md). Nothing is installed.
title Little Doctors v24 - iPhone playtest (close this window to stop)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve-iphone-playtest.ps1"
echo.
pause
