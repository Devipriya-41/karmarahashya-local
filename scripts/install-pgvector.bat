@echo off
echo ===================================================
echo Installing pgvector for PostgreSQL 17 on Windows...
echo ===================================================

:: Copy vector.dll into PostgreSQL 17 lib directory
copy /Y "%TEMP%\pgvector\lib\vector.dll" "C:\Program Files\PostgreSQL\17\lib\"
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Failed to copy vector.dll. Please right-click this file and select "Run as administrator".
    pause
    exit /b %ERRORLEVEL%
)

:: Copy SQL extension files into PostgreSQL 17 share/extension directory
copy /Y "%TEMP%\pgvector\share\extension\*" "C:\Program Files\PostgreSQL\17\share\extension\"
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Failed to copy extension files. Please right-click this file and select "Run as administrator".
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [SUCCESS] pgvector extension files copied into PostgreSQL 17!
echo Restarting PostgreSQL 17 service...
net stop postgresql-x64-17 >nul 2>&1
net start postgresql-x64-17 >nul 2>&1

echo.
echo All done! You can now run:
echo   pnpm db:migrate
echo.
pause
