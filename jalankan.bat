@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Memasang dependensi...
  call npm install
)
echo Menjalankan SIKAA dengan database lokal...
call npm start
pause
