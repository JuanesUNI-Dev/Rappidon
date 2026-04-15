# 🚀 Guía de Despliegue - Vercel + Railway

**Versión:** 1.0.0  
**Última actualización:** 2026-04-14  
**Objetivo:** Desplegar Rappidon Authentication en Vercel con base de datos en Railway

---

## 📋 Tabla de Contenidos

1. [Descripción General](#descripción-general)
2. [Configuración en Railway](#configuración-en-railway)
3. [Configuración en Vercel](#configuración-en-vercel)
4. [Validación de Despliegue](#validación-de-despliegue)
5. [Troubleshooting](#troubleshooting)
6. [Mejores Prácticas](#mejores-prácticas)

---

## 📊 Descripción General

### Arquitectura
```
┌─────────────────┐         ┌──────────────────┐
│                 │         │                  │
│   VERCEL        │◄────────┤   RAILWAY        │
│   (Frontend +   │ HTTPS   │   (MySQL 8.0)    │
│    Backend)     │         │                  │
│                 │         │                  │
└─────────────────┘         └──────────────────┘
   Next.js 16              Database Provider
   API Routes             DATABASE_URL
   Auth Module
```

### Flujo de Conexión
1. **Local (Desarrollo):** Variables `.env.local` → DB local
2. **Producción:** `DATABASE_URL` en Vercel → Railway MySQL

---

## 🚂 Configuración en Railway

### PASO 1: Crear Base de Datos en Railway

1. Accede a [Railway.app](https://railway.app)
2. Crea un nuevo proyecto o usa uno existente
3. Click en "New" → "Database" → "MySQL"
4. Railway creará automáticamente:
   - Base de datos MySQL
   - Usuario y contraseña
   - HOST, PORT, DATABASE

### PASO 2: Obtener DATABASE_URL

En el panel de Railway:

1. Abre el servicio de MySQL que creaste
2. Ve a la sección "Connect"
3. Busca la opción "Variables"
4. Copia la variable `MYSQL_URL`

**Formato de MYSQL_URL:**
```
mysql://root:password@containers-us-west-XXX.railway.app:XXXX/railway
```

### PASO 3: Crear la Tabla en Railway

Tienes 2 opciones:

#### Opción A: Usando Railway Shell
```bash
# 1. Abre la consola de Railway
railway shell

# 2. Conectate a MySQL
mysql -h containers-us-west-XXX.railway.app -u root -p -P XXXX

# 3. Entra a la base de datos
USE railway;

# 4. Corre el script SQL (copia y pega todo de DATABASE_SCHEMA.sql)
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  correo VARCHAR(255) NOT NULL UNIQUE,
  ...
);
```

#### Opción B: Exportar desde Local
```bash
# Si tienes la tabla en local, exportala:
mysqldump -u root -p rappidon usuarios > usuarios.sql

# Luego conectate a Railway y importala:
mysql -h railway_host -u root -p railway_db < usuarios.sql
```

---

## 🔷 Configuración en Vercel

### PASO 1: Conectar GitHub a Vercel

1. Accede a [Vercel.com](https://vercel.com)
2. Sign in con tu cuenta
3. Click en "New Project"
4. Elige "Import Git Repository"
5. Conecta tu repositorio de GitHub (rappidon)
6. Click "Import"

### PASO 2: Configurar Variables de Entorno

En Vercel, durante la importación o después:

1. Ve a **"Settings"** → **"Environment Variables"**
2. Agrega las siguientes variables:

#### Variables Requeridas

| Variable | Valor | Notas |
|----------|-------|-------|
| `DATABASE_URL` | `mysql://root:pass@host:port/db` | Copia de Railway MYSQL_URL |
| `JWT_SECRET` | Tu clave secreta (32+ chars) | Puede ser diferente a local |
| `JWT_EXPIRE` | `24h` | Tiempo de expiración |
| `NODE_ENV` | `production` | Ambiente |

#### Ejemplo Completo:
```
DATABASE_URL=mysql://root:password123@containers-us-west-123.railway.app:6003/railway
JWT_SECRET=your_very_long_secret_key_with_at_least_32_chars_abcdefghijklmn!!!!
JWT_EXPIRE=24h
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://tu-app.vercel.app
```

### PASO 3: ¿Cómo obtener DATABASE_URL de Railway?

1. Abre tu proyecto en Railway
2. Selecciona el servicio MySQL
3. Ve a "Variables"
4. Busca `MYSQL_URL` (no `MYSQL_PUBLIC_URL`)
5. Es el valor que necesitas para `DATABASE_URL`

**Nota sobre PUBLIC vs PRIVATE:**
- En desarrollo local: Puedes usar MYSQL_PUBLIC_URL
- En Vercel: **USA MYSQL_URL (privada)** - Vercel y Railway están en la misma red
- La URL privada es más segura y confiable

### PASO 4: Deployar

Vercel desplegará automáticamente cuando:
- Hagas push a la rama principal (main/master)
- O cuando des click en "Deploy"

Espera a que termine el despliegue (verás un checkmark ✅)

---

## ✅ Validación de Despliegue

### TEST 1: Verificar Logs

En Vercel:
1. Ve a tu proyecto
2. Click en "Deployments"
3. Click en el deployment más reciente
4. Ve a "Functions" y busca logs

**Deberías ver:**
```
Ready in XXXs
✓ Compiled successfully
```

**NO deberías ver:**
```
❌ DATABASE_URL is not defined
❌ Failed to connect to database
```

### TEST 2: Probar Endpoint de Registro

```bash
# Reemplaza con tu URL de Vercel
curl -X POST https://tu-app.vercel.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Test User",
    "correo": "test@example.com",
    "contraseña": "password123"
  }'
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "id": 1,
    "nombre": "Test User",
    "correo": "test@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### TEST 3: Probar Endpoint de Login

```bash
curl -X POST https://tu-app.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo": "test@example.com",
    "contraseña": "password123"
  }'
```

**Respuesta esperada:** Mismo formato que register, con token válido

### TEST 4: Probar Ruta Protegida

```bash
# Reemplaza YOUR_TOKEN con el token obtenido del login
curl -X GET https://tu-app.vercel.app/api/user/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Perfil obtenido",
  "data": {
    "id": 1,
    "nombre": "Test User",
    "correo": "test@example.com"
  }
}
```

---

## 🐛 Troubleshooting

### Error: "Failed to connect to database"

**Causa 1: DATABASE_URL incorrecta**
```bash
# Verifica el formato en Vercel
# Debe ser: mysql://user:password@host:port/database
# NO: mysql:/user (falta una barra)
# NO: mysql://password@host (falta user:)
```

**Solución:**
1. Ve a Vercel → Settings → Environment Variables
2. Busca `DATABASE_URL`
3. Copia nuevamente de Railway (MYSQL_URL)
4. Redeploya

**Causa 2: Railway MySQL no está en la red correcta**
```bash
# En Railway, asegúrate de:
# 1. El servicio MySQL esté activo
# 2. Estés usando MYSQL_URL (no MYSQL_PUBLIC_URL)
# 3. La contraseña no tenga caracteres especiales sin escapar
```

### Error: "JWT_SECRET is not defined"

**Solución:**
1. Ve a Vercel → Settings → Environment Variables
2. Verifica que `JWT_SECRET` esté definido
3. No debe estar vacío
4. Redeploya con: "Redeploy" button

### Error: "Validación fallida - Email inválido"

Verifica que estés enviando JSON válido:
```bash
# ✅ CORRECTO
-d '{"nombre":"Test","correo":"test@test.com","contraseña":"pass123"}'

# ❌ INCORRECTO
-d '{nombre:Test,correo:test@test.com,contraseña:pass123}'
```

### Error: "Credenciales inválidas" (Login)

1. Verifica que el usuario fue registrado primero
2. Verifica que usas el email y contraseña **exactos**
3. Las credenciales son case-sensitive
4. Contraseñas deben tener mínimo 6 caracteres

### Conexión lenta o timeouts

**En ambiente serverless, las conexiones pueden ser lentas.**

**Soluciones:**
1. Vercel puede tardar 10-15s en la primera invocación (cold start)
2. Aumenta el timeout en Vercel (Settings → Function timeout)
3. Considera usar conexiones individuales en lugar de pool

---

## 100 Mejores Prácticas

### Seguridad

✅ **DO:**
- Usa HTTPS siempre (Vercel lo hace automáticamente)
- Guarda `JWT_SECRET` en variables de entorno (Vercel)
- USA MYSQL_URL privada de Railway (no PUBLIC_URL)
- Mantén credentials fuera del código

❌ **DON'T:**
- Commitea `.env.local` a git
- Exposes DATABASE_URL en logs
- Usas credenciales default en producción
- Cambies JWT_SECRET en producción (invalida tokens activos)

### Desempeño

✅ **DO:**
- Usa CONNECTION_LIMIT bajo en serverless (2-5)
- Implementa connection pooling
- Usa prepared statements

❌ **DON'T:**
- Hagas queries sin limits
- Dejes conexiones abiertas
- Executesl queries en loops

### Monitoreo

✅ **Configura alertas en:**
- Vercel → Deployment failures
- Railway → Database connection errors
- Railway → Disk usage

✅ **Revisa logs regularmente en:**
- Vercel Deployments
- Vercel Functions logs
- Railway Service logs

### Versionado

✅ **En cada cambio:**
```bash
git add .
git commit -m "Update auth configuration for Vercel+Railway"
git push origin main
# Vercel se redepliega automáticamente
```

---

## 🔄 Actualización de Credenciales

### Si necesitas cambiar DATABASE_URL:

1. En Railway: Regenera credenciales (si es necesario)
2. En Vercel: Actualiza `DATABASE_URL`
3. Click "Redeploy" en Vercel
4. Espera a que termine

### Si necesitas cambiar JWT_SECRET:

⚠️ **ADVERTENCIA:** Esto invalida todos los tokens activos

1. En Vercel: Actualiza `JWT_SECRET`
2. Click "Redeploy"
3. Los usuarios tendrán que volver a loguearse

---

## 📞 Verificación Final

Antes de considerar "listo":

- [ ] Database table exists en Railway
- [ ] DATABASE_URL está en Vercel env vars
- [ ] JWT_SECRET está configurado
- [ ] Vercel deployment es exitoso
- [ ] POST /api/auth/register funciona
- [ ] POST /api/auth/login funciona
- [ ] GET /api/user/profile funciona con token
- [ ] GET /api/user/profile falla sin token (401)

---

## 📚 Referencias Rápidas

**Railway Docs:**
- Connecting to Railway: https://docs.railway.app/guides/mysql
- Environment Variables: https://docs.railway.app/develop/variables

**Vercel Docs:**
- Environment Variables: https://vercel.com/docs/projects/environment-variables
- Edge Functions: https://vercel.com/docs/edge-functions/overview

**MySQL2 Docs:**
- Connection Pooling: https://github.com/sidorares/node-mysql2#connection-pools

---

## 🎯 Resumen del Proceso

```
1. Crear DB en Railway        (5 min)
   ↓
2. Obtener MYSQL_URL          (2 min)
   ↓
3. Crear tabla en Railway     (5 min)
   ↓
4. Conectar repo a Vercel     (3 min)
   ↓
5. Configurar env vars        (5 min)
   ├─ DATABASE_URL
   ├─ JWT_SECRET
   └─ JWT_EXPIRE
   ↓
6. Deploy automático          (~2 min)
   ↓
7. Validar endpoints          (5 min)
   ↓
✅ LISTO PARA PRODUCCIÓN
```

**Tiempo total:** ~25 minutos

---

## 🚨 SOS - Inicios Rápidos

**"Mi deploy falló"**
1. Ve a Vercel → Deployments → el deployment fallido
2. Click en "View Logs"
3. Busca el error
4. Sigue el troubleshooting arriba

**"Cambié DATABASE_URL pero nada funciona"**
1. Vercel → Deployments → Redeploy
2. Espera a que termine
3. Prueba de nuevo

**"Necesito resetear todo"**
1. En Vercel: Delete project
2. En Railway: Delete database
3. Vuelve al paso 1 de configuración

---

*Para más ayuda, revisa AUTHENTICATION.md, QUICKSTART.md o POST_INSTALL.md*
