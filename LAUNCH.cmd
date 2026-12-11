@echo off
cd /d "%~dp0"
echo Opening INJ Exports at http://localhost:4173
start "" "http://localhost:4173"
node server.mjs
pause
