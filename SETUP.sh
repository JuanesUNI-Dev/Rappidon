#!/bin/bash

# SETUP.sh - Script para configurar el módulo de autenticación
# Ejecutar: bash SETUP.sh

echo "🚀 Configurando Rappidon Authentication Module..."
echo ""

# 1. Crear archivo .env.local si no existe
if [ ! -f .env.local ]; then
    echo "📝 Creando archivo .env.local..."
    cp .env.local.example .env.local
    echo "✅ Archivo .env.local creado. Por favor, actualiza las credenciales."
else
    echo "⚠️  .env.local ya existe. Saltando..."
fi

echo ""

# 2. Instalar dependencias (si no están instaladas)
echo "📦 Verificando dependencias..."
npm list mysql2 bcrypt jsonwebtoken &> /dev/null
if [ $? -ne 0 ]; then
    echo "📥 Instalando dependencias..."
    npm install mysql2 bcrypt jsonwebtoken
    npm install --save-dev @types/bcrypt @types/jsonwebtoken
    echo "✅ Dependencias instaladas"
else
    echo "✅ Las dependencias ya están instaladas"
fi

echo ""

# 3. Información de pasos siguientes
echo "📋 PASOS SIGUIENTES:"
echo ""
echo "1. Configura tu base de datos:"
echo "   - Abre .env.local y actualiza las credenciales de MySQL"
echo ""
echo "2. Crea la tabla en tu base de datos:"
echo "   - Ejecuta el contenido de DATABASE_SCHEMA.sql"
echo "   - Comando: mysql -u root -p rappidon < DATABASE_SCHEMA.sql"
echo ""
echo "3. Inicia el servidor de desarrollo:"
echo "   - npm run dev"
echo ""
echo "4. Prueba los endpoints:"
echo "   - Mira API_TESTING.ts o USAGE_EXAMPLES.ts para ejemplos"
echo ""
echo "📖 Para más información, consulta AUTHENTICATION.md"
echo ""
echo "✅ ¡Setup completado!"
