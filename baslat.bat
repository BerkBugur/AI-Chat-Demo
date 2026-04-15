@echo off
title MSKAICHAT Node.js Proxy Server
color 0b

echo ====================================================
echo MSKAICHAT Node.js Server Baslatiliyor...
echo ====================================================
echo.
echo Lutfen acik olan bu pencereyi KAPATMAYIN.
echo Pencere kapandiginda PROXY baglantisi kesilecektir.
echo Eger "node" bulunamadi hatasi alirsaniz:
echo Lutfen https://nodejs.org adresinden Node.js kurun.
echo.

:: NodeJS'in yüklü olup olmadığını kontrol eder
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [HATA] Sistemde Node.js yuklu degil!
    echo Lutfen once Node.js indirip kurun ve tekrar deneyin.
    pause
    exit /b
)

:: Tarayicinin otomatik olarak acilmasini saglar
start "" "http://localhost:3000/chatbot-ui.html"

:: Node sunucusunu çalıştırır
node server.js

pause
