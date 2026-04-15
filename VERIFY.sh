#!/bin/bash

# VERIFY.sh - Script para verificar que la configuración es correcta
# Ejecutar: bash VERIFY.sh

echo "🔍 Verificando configuración de Rappidon Authentication..."
echo ""

# Variables para tracking
ERRORS=0
WARNINGS=0

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para mostrar resultado
check_file() {
  if [ -f "$1" ]; then
    echo -e "${GREEN}✅${NC} $1"
  else
    echo -e "${RED}❌${NC} $1 (NO ENCONTRADO)"
    ERRORS=$((ERRORS + 1))
  fi
}

check_dir() {
  if [ -d "$1" ]; then
    echo -e "${GREEN}✅${NC} $1/"
  else
    echo -e "${RED}❌${NC} $1/ (NO ENCONTRADO)"
    ERRORS=$((ERRORS + 1))
  fi
}

check_package() {
  npm list "$1" &> /dev/null
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅${NC} Paquete: $1"
  else
    echo -e "${RED}❌${NC} Paquete: $1 (NO INSTALADO)"
    ERRORS=$((ERRORS + 1))
  fi
}

check_env() {
  if [ -f ".env.local" ]; then
    echo -e "${GREEN}✅${NC} Archivo: .env.local"
    if grep -q "DB_HOST=" .env.local; then
      echo -e "${GREEN}✅${NC}   - DB_HOST configurado"
    else
      echo -e "${YELLOW}⚠️${NC}   - DB_HOST NO configurado"
      WARNINGS=$((WARNINGS + 1))
    fi
    if grep -q "JWT_SECRET=" .env.local; then
      echo -e "${GREEN}✅${NC}   - JWT_SECRET configurado"
    else
      echo -e "${YELLOW}⚠️${NC}   - JWT_SECRET NO configurado"
      WARNINGS=$((WARNINGS + 1))
    fi
  else
    echo -e "${RED}❌${NC} Archivo: .env.local (NO ENCONTRADO)"
    ERRORS=$((ERRORS + 1))
  fi
}

echo "📁 Verificando estructura de carpetas..."
echo ""
check_dir "src/lib"
check_dir "src/app/api/auth/register"
check_dir "src/app/api/auth/login"
check_dir "src/middleware"
check_dir "src/types"
check_dir "src/app/api/user"

echo ""
echo "📄 Verificando archivos necesarios..."
echo ""
check_file "src/lib/db.ts"
check_file "src/lib/auth.ts"
check_file "src/lib/validators.ts"
check_file "src/app/api/auth/register/route.ts"
check_file "src/app/api/auth/login/route.ts"
check_file "src/middleware/auth.ts"
check_file "src/middleware.ts"
check_file "src/types/auth.ts"
check_file "src/app/api/user/profile/route.ts"

echo ""
echo "📦 Verificando dependencias..."
echo ""
check_package "mysql2"
check_package "bcrypt"
check_package "jsonwebtoken"

echo ""
echo "⚙️  Verificando configuración..."
echo ""
check_env

echo ""
echo "📚 Verificando documentación..."
echo ""
check_file "AUTHENTICATION.md"
check_file "QUICKSTART.md"
check_file "DATABASE_SCHEMA.sql"
check_file "USAGE_EXAMPLES.ts"
check_file "API_TESTING.ts"
check_file ".env.local.example"

echo ""
echo "════════════════════════════════════════"
echo ""

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
  echo -e "${GREEN}✅ ¡TODO ESTÁ CONFIGURADO CORRECTAMENTE!${NC}"
  echo ""
  echo "Próximos pasos:"
  echo "1. Editar .env.local con tus credenciales de MySQL"
  echo "2. Crear la tabla ejecutando: DATABASE_SCHEMA.sql"
  echo "3. Iniciar el servidor: npm run dev"
  exit 0
elif [ $ERRORS -eq 0 ]; then
  echo -e "${YELLOW}⚠️  CONFIG CON ADVERTENCIAS (WARNINGS: $WARNINGS)${NC}"
  echo ""
  echo "Por favor, revisa las advertencias arriba."
  exit 0
else
  echo -e "${RED}❌ ERRORES ENCONTRADOS (ERRORES: $ERRORS)${NC}"
  echo ""
  echo "Por favor, revisa los errores arriba y ejecuta SETUP.sh"
  exit 1
fi
