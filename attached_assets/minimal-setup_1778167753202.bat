@echo off
echo ============================================
echo Devara Kaadu - Minimal Android Setup
echo ============================================
echo.

echo This script will set up minimal Android development tools
echo without requiring Android Studio installation.
echo.

REM Check for Java
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [STEP 1] Installing Java JDK 11...
    echo.
    echo Downloading portable Java...
    
    REM Create directories
    if not exist "tools" mkdir tools
    cd tools
    
    REM Download Java (using curl if available)
    curl -L -o java.zip "https://download.java.net/java/GA/jdk11/9/GPL/openjdk-11.0.2_windows-x64_bin.zip" >nul 2>&1
    
    if exist java.zip (
        echo Extracting Java...
        powershell -command "Expand-Archive -Path java.zip -DestinationPath ."
        set JAVA_HOME=%cd%\jdk-11.0.2
        set PATH=%PATH%;%JAVA_HOME%\bin
        echo [OK] Java installed
    ) else (
        echo [ERROR] Could not download Java automatically
        echo Please download Java manually from:
        echo https://adoptium.net/temurin/releases?version=11
        echo.
        pause
        exit /b 1
    )
    
    cd ..
) else (
    echo [OK] Java already available
    java -version
)

echo.
echo [STEP 2] Downloading Android SDK tools...
if not exist "android-sdk" mkdir android-sdk
cd android-sdk

REM Download command-line tools
curl -L -o cmdline-tools.zip "https://dl.google.com/android/repository/commandlinetools-win-9477386_latest.zip" >nul 2>&1

if exist cmdline-tools.zip (
    echo Extracting Android tools...
    powershell -command "Expand-Archive -Path cmdline-tools.zip -DestinationPath ."
    mkdir cmdline-tools\latest
    move cmdline-tools\bin cmdline-tools\latest\bin
    move cmdline-tools\lib cmdline-tools\latest\lib
    move cmdline-tools\source.properties cmdline-tools\latest\
    
    set ANDROID_HOME=%cd%
    set PATH=%PATH%;%ANDROID_HOME%\cmdline-tools\latest\bin
    set PATH=%PATH%;%ANDROID_HOME%\platform-tools
    
    echo [OK] Android SDK tools installed
) else (
    echo [ERROR] Could not download Android tools
    pause
    exit /b 1
)

cd ..

echo.
echo [STEP 3] Installing required Android components...
call android-sdk\cmdline-tools\latest\bin\sdkmanager.bat "platform-tools" "platforms;android-34" "build-tools;34.0.0"

echo.
echo [STEP 4] Building Devara Kaadu app...
set JAVA_HOME=%cd%\tools\jdk-11.0.2
set ANDROID_HOME=%cd%\android-sdk
set PATH=%PATH%;%JAVA_HOME%\bin;%ANDROID_HOME%\cmdline-tools\latest\bin;%ANDROID_HOME%\platform-tools

REM Try to build
if exist gradlew.bat (
    gradlew.bat assembleDebug
    if %errorlevel% equ 0 (
        echo.
        echo [SUCCESS] App built successfully!
        echo APK location: app\build\outputs\apk\debug\app-debug.apk
        echo.
        echo To install on device:
        echo 1. Enable USB debugging on Android device
        echo 2. Connect device via USB
        echo 3. Run: adb install app\build\outputs\apk\debug\app-debug.apk
    ) else (
        echo [ERROR] Build failed. Please check error messages above.
    )
) else (
    echo [ERROR] gradlew.bat not found
)

echo.
echo Setup complete!
pause
