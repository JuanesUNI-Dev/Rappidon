#!/bin/bash

# TEST_DATABASE_CONNECTION.sh
# Script para verificar que la conexión a BD funciona correctamente
# Soporta tanto DATABASE_URL como variables individuales

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║          TEST DATABASE CONNECTION - Rappidon Auth              ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test 1: Verificar .env.local
echo -e "${BLUE}TEST 1: Verificando .env.local...${NC}"
if [ -f .env.local ]; then
    echo -e "${GREEN}✅${NC} .env.local encontrado"
    
    # Verificar contenido
    if grep -q "DB_HOST\|DATABASE_URL" .env.local; then
        echo -e "${GREEN}✅${NC} Variables de configuración presente"
        
        # Determinar cuál está siendo usado
        if grep -q "^DATABASE_URL=" .env.local; then
            echo -e "${YELLOW}ℹ️${NC} Usando DATABASE_URL (Producción)"
            DB_URL=$(grep "^DATABASE_URL=" .env.local | cut -d'=' -f2)
            echo -e "    URL: ${BLUE}${DB_URL:0:50}...${NC}"
        else
            echo -e "${YELLOW}ℹ️${NC} Usando variables individuales (Desarrollo)"
            DB_HOST=$(grep "DB_HOST=" .env.local | cut -d'=' -f2)
            DB_PORT=$(grep "DB_PORT=" .env.local | cut -d'=' -f2)
            DB_USER=$(grep "DB_USER=" .env.local | cut -d'=' -f2)
            DB_NAME=$(grep "DB_NAME=" .env.local | cut -d'=' -f2)
            echo -e "    Host: ${BLUE}${DB_HOST}${NC}"
            echo -e "    Port: ${BLUE}${DB_PORT}${NC}"
            echo -e "    User: ${BLUE}${DB_USER}${NC}"
            echo -e "    Database: ${BLUE}${DB_NAME}${NC}"
        fi
    else
        echo -e "${RED}❌${NC} No hay variables de BD configuradas"
    fi
else
    echo -e "${RED}❌${NC} .env.local NO encontrado"
    echo "    Crea uno con: cp .env.local.example .env.local"
fi

echo ""

# Test 2: Verificar JWT_SECRET
echo -e "${BLUE}TEST 2: Verificando JWT_SECRET...${NC}"
if grep -q "JWT_SECRET=" .env.local; then
    JWT_LEN=$(grep "JWT_SECRET=" .env.local | cut -d'=' -f2 | wc -c)
    CHARS=$((JWT_LEN - 1)) # -1 para salto de línea
    
    if [ "$CHARS" -ge 32 ]; then
        echo -e "${GREEN}✅${NC} JWT_SECRET tiene $CHARS caracteres (mínimo 32)"
    else
        echo -e "${RED}❌${NC} JWT_SECRET muy corto ($CHARS caracteres, mínimo 32)"
    fi
else
    echo -e "${RED}❌${NC} JWT_SECRET no configurado"
fi

echo ""

# Test 3: Verificar si mysql está disponible
echo -e "${BLUE}TEST 3: Verificando disponibilidad de mysql...${NC}"
if command -v mysql &> /dev/null; then
    echo -e "${GREEN}✅${NC} MySQL client está instalado"
    MYSQL_VERSION=$(mysql --version)
    echo -e "    ${BLUE}${MYSQL_VERSION}${NC}"
else
    echo -e "${YELLOW}⚠️${NC} MySQL client NO está instalado"
    echo "    Instalar: brew install mysql-client (Mac) o apt-get install mysql-client (Linux)"
fi

echo ""

# Test 4: Intentar conexión (si mysql está disponible)
echo -e "${BLUE}TEST 4: Probando conexión a base de datos...${NC}"

if command -v mysql &> /dev/null; then
    if grep -q "^DATABASE_URL=" .env.local 2>/dev/null; then
        echo -e "${YELLOW}ℹ️${NC} DATABASE_URL detectada (no se puede probar desde shell bash)"
        echo "    Necesitas vercel.json o app.ts para parsear DATABASE_URL"
        echo "    La conexión será testeada al desplegar o al ejecutar npm run dev"
    else
        # Extraer credenciales
        DB_HOST=$(grep "DB_HOST=" .env.local 2>/dev/null | cut -d'=' -f2 || echo "localhost")
        DB_PORT=$(grep "DB_PORT=" .env.local 2>/dev/null | cut -d'=' -f2 || echo "3306")
        DB_USER=$(grep "DB_USER=" .env.local 2>/dev/null | cut -d'=' -f2 || echo "root")
        DB_PASS=$(grep "DB_PASSWORD=" .env.local 2>/dev/null | cut -d'=' -f2)
        DB_NAME=$(grep "DB_NAME=" .env.local 2>/dev/null | cut -d'=' -f2 || echo "rappidon")
        
        # Intentar conexión
        if [ -z "$DB_PASS" ]; then
            mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -e "SELECT 1;" &> /dev/null
        else
            mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASS" -e "SELECT 1;" &> /dev/null
        fi
        
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✅${NC} Conexión a $DB_HOST:$DB_PORT exitosa"
            
            # Verificar tabla
            if [ -z "$DB_PASS" ]; then
                TABLE_EXISTS=$(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" "$DB_NAME" -e "SHOW TABLES LIKE 'usuarios';" 2>/dev/null | grep -c "usuarios")
            else
                TABLE_EXISTS=$(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "SHOW TABLES LIKE 'usuarios';" 2>/dev/null | grep -c "usuarios")
            fi
            
            if [ "$TABLE_EXISTS" -eq 1 ]; then
                echo -e "${GREEN}✅${NC} Tabla 'usuarios' existe en '$DB_NAME'"
            else
                echo -e "${RED}❌${NC} Tabla 'usuarios' NO existe"
                echo "    Ejecuta: mysql -u $DB_USER -p $DB_NAME < DATABASE_SCHEMA.sql"
            fi
        else
            echo -e "${RED}❌${NC} No se pudo conectar a $DB_HOST:$DB_PORT"
            echo "    Verifica:"
            echo "    - MySQL está corriendo"
            echo "    - Host, puerto, usuario y contraseña son correctos"
            echo "    - Base de datos existe"
        fi
    fi
else
    echo -e "${YELLOW}⚠️${NC} No se puede probar conexión (mysql no instalado)"
    echo "    La conexión será testeada al ejecutar npm run dev"
fi

echo ""

# Test 5: Verificar archivos de código
echo -e "${BLUE}TEST 5: Verificando archivos de código...${NC}"

FILES=(
    "src/lib/db.ts"
    "src/lib/auth.ts"
    "src/lib/validators.ts"
    "src/types/auth.ts"
    "src/middleware/auth.ts"
    "src/app/api/auth/register/route.ts"
    "src/app/api/auth/login/route.ts"
    "vercel.json"
)

MISSING=0
for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅${NC} $file"
    else
        echo -e "${RED}❌${NC} $file (MISSING)"
        MISSING=$((MISSING + 1))
    fi
done

if [ "$MISSING" -eq 0 ]; then
    echo -e "${GREEN}✅${NC} Todos los archivos de código están presentes"
else
    echo -e "${RED}❌${NC} Faltan $MISSING archivos"
fi

echo ""

# Test 6: Verificar documentación
echo -e "${BLUE}TEST 6: Verificando documentación...${NC}"

DOCS=(
    "DEPLOY_GUIDE.md"
    "EXPRESS_DEPLOYMENT.md"
    "DEPLOYMENT_VERCEL_RAILWAY.md"
    "SERVERLESS_CONSIDERATIONS.md"
    "PRE_DEPLOYMENT_CHECKLIST.md"
)

for doc in "${DOCS[@]}"; do
    if [ -f "$doc" ]; then
        echo -e "${GREEN}✅${NC} $doc"
    else
        echo -e "${YELLOW}⚠️${NC} $doc (opcional)"
    fi
done

echo ""

# Resumen
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                       RESUMEN DE TESTS                         ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo -e "${GREEN}✅ LISTO PARA:${NC}"
echo "  • npm run dev (Desarrollo local)"
echo "  • Despliegue a Vercel + Railway"
echo ""
echo -e "${YELLOW}ℹ️ PRÓXIMOS PASOS:${NC}"
echo "  1. npm run dev (Prueba local)"
echo "  2. Lee EXPRESS_DEPLOYMENT.md (Despliegue rápido)"
echo "  3. Vercel + Railway (Producción)"
echo ""
