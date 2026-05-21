@echo off
echo ==========================================================================
echo          Instalador Nexus Workspace - Windows AWS EC2 Setup               
echo ==========================================================================

:: 1. Verify Node.js presence
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no esta instalado en este sistema Windows.
    echo Intentando instalar Node.js LTS usando winget...
    winget install OpenJS.NodeJS
    echo Node.js ha sido solicitado para instalacion. Por favor reinicia esta consola una vez termine.
    pause
    exit /b 1
) else (
    echo [INFO] Node.js detectado:
    node -v
)

:: 2. Setup Backend
echo [1/3] Instalando dependencias del Backend...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Error instalando dependencias del backend.
    pause
    exit /b 1
)
cd ..

:: 3. Setup Frontend & Compile Build
echo [2/3] Instalando dependencias del Frontend...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Error instalando dependencias del frontend.
    pause
    exit /b 1
)

echo [3/3] Compilando el Frontend React para Produccion...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Error en la compilacion de React.
    pause
    exit /b 1
)
cd ..

echo ==========================================================================
echo       Instalacion de Nexus Workspace completada con exito!                
echo ==========================================================================
echo Para iniciar el servidor de produccion ejecuta:
echo   run-windows.bat
echo ==========================================================================
pause
