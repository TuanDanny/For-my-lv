@echo off
title Neko Bien - Cat Meme Album
cd /d "%~dp0\..\src\web"
echo Dang khoi dong Neko Bien Album tai http://localhost:3001 ...
start "" http://localhost:3001
node server/index.js
pause
