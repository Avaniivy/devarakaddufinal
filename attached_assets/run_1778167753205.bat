@echo off
echo ========================================
echo Devara Kaadu - Sacred Grove Sentinel
echo ========================================
echo.

echo Checking for Android development environment...
echo.

REM Check for Java
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Java is not installed or not in PATH
    echo Please install Java JDK 11 or higher
    echo Download from: https://www.oracle.com/java/technologies/downloads/
    echo.
    pause
    exit /b 1
)

echo [OK] Java found
java -version

echo.
echo Building Android project...
echo.

REM Try to build using Gradle
if exist gradlew.bat (
    echo Using Gradle wrapper...
    gradlew.bat assembleDebug
) else (
    echo Gradle wrapper not found. Please install Android Studio and open the project there.
    echo.
    echo To run this project:
    echo 1. Install Android Studio
    echo 2. Open this project in Android Studio
    echo 3. Wait for Gradle sync
    echo 4. Run on emulator or device
    echo.
    pause
)

echo.
echo Build completed!
echo.
echo To install on device:
echo 1. Connect Android device with USB debugging enabled
echo 2. Run: gradlew.bat installDebug
echo.
pause
