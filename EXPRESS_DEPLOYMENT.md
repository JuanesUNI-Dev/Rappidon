# ⚡ Express Deployment Guide - 15 Minutes

**Para usuarios que quieren desplegar YA, sin leer toda la documentación.**

---

## 🚀 Requisitos Previos

✅ Proyecto en GitHub  
✅ Cuenta Vercel  
✅ Cuenta Railway  

---

## 10-STEP DEPLOYMENT

### PASO 1: Railway - Crear BD (2 min)

```bash
# 1. Ve a https://railway.app
# 2. "New Project" → "Database" → "MySQL"
# 3. Espera a que esté activo
# 4. Click en MySQL → "Connect" → Variables
# 5. Copia MYSQL_URL (no MYSQL_PUBLIC_URL)

# Copiar esto:
mysql://root:xyzpassword@containers-us-west.railway.app:7000/railway
```

### PASO 2: Railway - Crear Tabla (2 min)

```bash
# Copy & paste en Railway Console o MySQL Client

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  correo VARCHAR(255) NOT NULL UNIQUE,
  contraseña VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_correo (correo)
);
```

### PASO 3: Git - Prepara Código (2 min)

```bash
cd tu-proyecto

# Asegúrate que esté limpio
git status

# Commit cambios
git add .
git commit -m "Prepare for Vercel + Railway deployment"

# Push
git push origin main
```

### PASO 4: Vercel - Conectar Proyecto (3 min)

```bash
# 1. Ve a https://vercel.com
# 2. "New Project"
# 3. "Import Git Repository"
# 4. Selecciona tu proyecto
# 5. Click "Import"
# 6. Espera a que cargue los settings
```

### PASO 5: Vercel - Agregar Variables (3 min)

En pantalla de Settings de Vercel (antes de hacer deploy):

Agrega estas variables de entorno:

```
DATABASE_URL = mysql://root:xyzpassword@containers-us-west.railway.app:7000/railway
JWT_SECRET = your_super_long_secret_key_with_at_least_32_characters_abcdefghijklmno!!!!
JWT_EXPIRE = 24h
NODE_ENV = production
```

✅ Click "Add" para cada una

### PASO 6: Vercel - Deploy (1 min)

```bash
# En Vercel, click "Deploy"
# Espera a que compile (3-5 minutos)
# Deberías ver: ✅ Deployed
```

### PASO 7: Test - Registrar (1 min)

```bash
curl -X POST https://tu-app.vercel.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Test",
    "correo": "test@example.com",
    "contraseña": "password123"
  }'

# Esperado:
# {"success": true, "data": {"token": "..."}}
```

### PASO 8: Test - Login (1 min)

```bash
curl -X POST https://tu-app.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo": "test@example.com",
    "contraseña": "password123"
  }'

# Esperado:
# {"success": true, "data": {"token": "..."}}
```

### PASO 9: Test - Protegido (1 min)

```bash
# Reemplaza YOUR_TOKEN con el token del login anterior
curl -X GET https://tu-app.vercel.app/api/user/profile \
  -H "Authorization: Bearer YOUR_TOKEN"

# Esperado:
# {"success": true, "data": {"id": 1, ...}}
```

### PASO 10: Celebrar 🎉 (∞ min)

¡LISTO! Tu API de autenticación está en producción.

---

## 🔗 URLs Rápidas

| Recurso | URL |
|---------|-----|
| Vercel Console | https://vercel.com/dashboard |
| Railway Console | https://railway.app |
| Tu API | https://tu-app.vercel.app |
| Tu API Registro | https://tu-app.vercel.app/api/auth/register |
| Tu API Login | https://tu-app.vercel.app/api/auth/login |

---

## 🆘 Algo Salió Mal?

**"Build falla"**
→ Ve a Vercel → Deployments → Logs → Busca el error

**"Database connection error"**
→ Verifica que DATABASE_URL está correcto en Vercel

**"JWT_SECRET undefined"**
→ Verifica que JWT_SECRET está en Vercel env vars

**"Timeout"**
→ Espera 30 segundos, reintentar

---

## 📚 Quiero Saber Más

Lee estos en orden:
1. [DEPLOYMENT_VERCEL_RAILWAY.md](DEPLOYMENT_VERCEL_RAILWAY.md) - Guía detallada
2. [SERVERLESS_CONSIDERATIONS.md](SERVERLESS_CONSIDERATIONS.md) - Optimizaciones
3. [PRE_DEPLOYMENT_CHECKLIST.md](PRE_DEPLOYMENT_CHECKLIST.md) - Checklist

---

**Total Time: ~15 minutos ⏱️**

*Documento generado: 2026-04-14*
