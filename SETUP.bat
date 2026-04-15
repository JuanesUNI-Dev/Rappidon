@echo off
REM SETUP.bat - Script para configurar el módulo de autenticación (Windows)
REM Ejecutar: SETUP.bat

echo.
echo 🚀 Configurando Rappidon Authentication Module...
echo.

REM 1. Crear archivo .env.local si no existe
if not exist .env.local (
    echo 📝 Creando archivo .env.local...
    copy .env.local.example .env.local
    echo ✅ Archivo .env.local creado. Por favor, actualiza las credenciales.
) else (
    echo ⚠️  .env.local ya existe. Saltando...
)

echo.

REM 2. Instalar dependencias (si no están instaladas)
echo 📦 Verificando dependencias...
npm list mysql2 bcrypt jsonwebtoken >nul 2>&1
if errorlevel 1 (
    echo 📥 Instalando dependencias...
    call npm install mysql2 bcrypt jsonwebtoken
    call npm install --save-dev @types/bcrypt @types/jsonwebtoken
    echo ✅ Dependencias instaladas
) else (
    echo ✅ Las dependencias ya están instaladas
)

echo.

REM 3. Información de pasos siguientes
echo 📋 PASOS SIGUIENTES:
echo.
echo 1. Configura tu base de datos:
echo    - Abre .env.local y actualiza las credenciales de MySQL
echo.
echo 2. Crea la tabla en tu base de datos:
echo    - Ejecuta el contenido de DATABASE_SCHEMA.sql
echo    - En MySQL: mysql -u root -p rappidon ^< DATABASE_SCHEMA.sql
echo.
echo 3. Inicia el servidor de desarrollo:
echo    - npm run dev
echo.
echo 4. Prueba los endpoints:
echo    - Mira API_TESTING.ts o USAGE_EXAMPLES.ts para ejemplos
echo.
echo 📖 Para más información, consulta AUTHENTICATION.md
echo.
echo ✅ ¡Setup completado!
echo.
pause
