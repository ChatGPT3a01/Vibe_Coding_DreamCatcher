@echo off
chcp 65001 >nul
title Vibe Coding 捕夢網 - 啟動程式

echo ========================================
echo    Vibe Coding 捕夢網 啟動中...
echo ========================================
echo.

cd /d "%~dp0"

echo [1/3] 檢查虛擬環境...
if not exist "venv\Scripts\activate.bat" (
    echo [錯誤] 找不到虛擬環境！
    echo 請先執行以下命令建立虛擬環境：
    echo.
    echo python -m venv venv
    echo.
    pause
    exit /b 1
)

echo [2/3] 啟動虛擬環境...
call venv\Scripts\activate.bat

echo [3/3] 啟動 Flask 應用程式...
echo.
echo ========================================
echo    系統已啟動！
echo ========================================
echo.
echo 請在瀏覽器中開啟：
echo.
echo    http://127.0.0.1:5006
echo    或
echo    http://localhost:5006
echo.
echo 按 Ctrl+C 可以停止系統
echo ========================================
echo.

python app.py

pause
