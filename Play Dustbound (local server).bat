@echo off
rem Starts a tiny local web server and opens the Dustbound launcher.
cd /d "%~dp0"
start "" "http://localhost:8765/index.html"
python -m http.server 8765
