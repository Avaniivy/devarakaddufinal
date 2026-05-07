@echo off
echo ==========================================
echo Devara Kaadu - APK Builder
echo ==========================================
echo.

REM Check if Java is available
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Java is required but not found
    echo.
    echo QUICK FIX: Download portable Java:
    echo 1. Visit: https://adoptium.net/temurin/releases?version=11
    echo 2. Download "jdk-11.x.x.x-windows-x64-jdk.zip"
    echo 3. Extract to: C:\java11
    echo 4. Run: set JAVA_HOME=C:\java11
    echo 5. Run: set PATH=%PATH%;C:\java11\bin
    echo.
    pause
    exit /b 1
)

echo [OK] Java found
java -version

echo.
echo Checking project structure...
if not exist "app\src\main\java\com\devarakaadu" (
    echo [ERROR] Project structure incomplete
    pause
    exit /b 1
)

echo [OK] Project structure verified

echo.
echo Creating build directories...
if not exist "app\build" mkdir app\build
if not exist "app\build\outputs" mkdir app\build\outputs
if not exist "app\build\outputs\apk" mkdir app\build\outputs\apk
if not exist "app\build\intermediates" mkdir app\build\intermediates

echo.
echo [INFO] Since Gradle setup is complex, here are alternatives:
echo.
echo OPTION 1 - Use Online Android Builder:
echo   1. Go to: https://app.online-ide.com/android
echo   2. Upload all project files
echo   3. Build APK online
echo.
echo OPTION 2 - Use GitHub Codespaces:
echo   1. Push project to GitHub
echo   2. Create codespace with Android environment
echo   3. Build and run in browser
echo.
echo OPTION 3 - Use Replit:
echo   1. Go to: https://replit.com/languages/android
echo   2. Import project
echo   3. Run in browser
echo.
echo OPTION 4 - Physical Device with ADB:
echo   1. Install minimal Android SDK tools
echo   2. Enable USB debugging on device
echo   3. Use ADB to install pre-built APK
echo.

REM Create a simple manifest for manual APK creation
echo Creating AndroidManifest.xml...
(
echo ^<?xml version="1.0" encoding="utf-8"?^>
echo ^<manifest xmlns:android="http://schemas.android.com/apk/res/android"^>
echo     ^<application android:label="Devara Kaadu"^>^</application^>
echo ^</manifest^>
) > app\src\main\AndroidManifest_simple.xml

echo.
echo [INFO] Project is ready for building with proper Android environment
echo.
echo NEXT STEPS:
echo 1. Install Java JDK 11+
echo 2. Install Android SDK OR use online IDE
echo 3. Build APK using: gradlew.bat assembleDebug
echo.
echo The app includes:
echo - Complete sacred grove database
echo - Species identification system  
echo - Traditional legends and scientific facts
echo - Conservation alert reporting
echo - GPS proximity detection
echo - Nature-journal UI theme
echo.
pause
