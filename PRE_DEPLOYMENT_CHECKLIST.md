# ✅ Pre-Deployment Checklist - Rappidon Authentication

**Versión:** 1.0.0  
**Fase:** Pre-Despliegue a Vercel + Railway  
**Fecha:** Completa esto antes de hacer push a production

---

## 🚀 CHECKLIST PRE-DESPLIEGUE

### FASE 1: Verificación Local (Antes de pushear)

- [ ] **Código compila sin errores**
  ```bash
  npm run build
  # Debe decir: "✓ Compiled successfully"
  ```

- [ ] **No hay errores de TypeScript**
  ```bash
  npx tsc --noEmit
  # No debe haber errores
  ```

- [ ] **Linter pasa**
  ```bash
  npm run lint
  # Sin errores críticos
  ```

- [ ] **Tests de autenticación locales pasan**
  - [ ] POST /api/auth/register funciona con datos válidos
  - [ ] POST /api/auth/register rechaza emails duplicados (409)
  - [ ] POST /api/auth/login funciona con credenciales correctas
  - [ ] POST /api/auth/login rechaza credenciales incorrectas (401)
  - [ ] GET /api/user/profile funciona con token
  - [ ] GET /api/user/profile rechaza sin token (401)

- [ ] **Variables de entorno locales están configuradas**
  - [ ] `.env.local` existe
  - [ ] Tiene credenciales válidas
  - [ ] NO está commiteado a git

- [ ] **Base de datos local funciona**
  - [ ] MySQL está corriendo
  - [ ] Tabla `usuarios` existe
  - [ ] Índices están creados
  - [ ] Se pueden insertar registros

---

### FASE 2: Preparación Railway (Antes de crear Vercel project)

- [ ] **Proyecto Railway creado**
  - [ ] Acceso a https://railway.app

- [ ] **Base de datos MySQL en Railway creada**
  - [ ] Servicio MySQL activo
  - [ ] Base de datos con nombre asignado

- [ ] **Credenciales de Railway copidas**
  - [ ] Tienes MYSQL_URL (no MYSQL_PUBLIC_URL)
  - [ ] El formato es: `mysql://user:password@host:port/db`
  - [ ] No tiene caracteres especiales sin encodear

- [ ] **Tabla creada en Railway**
  - [ ] Ejecutaste DATABASE_SCHEMA.sql
  - [ ] Tabla `usuarios` existe
  - [ ] Índices existen
  - [ ] Se puede insertar un registro de prueba

- [ ] **Conectividad probada**
  - [ ] Acceso a Railway MySQL desde local (si lo hiciste)
  - [ ] O confirmación que Railway tiene la tabla

---

### FASE 3: Configuración Vercel

- [ ] **Cuenta Vercel creada**
  - [ ] Acceso a https://vercel.com
  - [ ] GitHub conectado

- [ ] **Proyecto Git está limpio**
  ```bash
  git status
  # Debe decir: "nothing to commit, working tree clean"
  ```

- [ ] **Cambios están commiteados**
  ```bash
  git log --oneline -5
  # Últimos cambios están aquí
  ```

- [ ] **No hay archivos sensibles sin `.gitignore`**
  - [ ] `.env.local` NO está en git
  - [ ] `node_modules/` NO está en git
  - [ ] `.next/` NO está en git

- [ ] **Branch principal está actualizada**
  ```bash
  git branch
  # Estás en main o master
  git pull origin main
  # No hay cambios pendientes
  ```

---

### FASE 4: Importar a Vercel

- [ ] **Proyecto creado en Vercel**
  - [ ] Click "New Project"
  - [ ] Conectar GitHub repository
  - [ ] Seleccionar rama `main`

- [ ] **Environment Variables agregadas a Vercel**

  | Variable | Valor | Verificado |
  |----------|-------|-----------|
  | DATABASE_URL | mysql://... | [ ] |
  | JWT_SECRET | (32+ chars) | [ ] |
  | JWT_EXPIRE | 24h | [ ] |
  | NODE_ENV | production | [ ] |
  | NEXT_PUBLIC_API_URL | https://... | [ ] |

  ✅ **Verificar cada una:**
  ```
  Vercel → Settings → Environment Variables
  ```

- [ ] **NODE_VERSION configurado (opcional)**
  - [ ] Recomendado: Node 18.x o 20.x

- [ ] **vercel.json está presente en repo**
  - [ ] Archivo `vercel.json` existe
  - [ ] Configuración de functions está presente
  - [ ] maxDuration = 30

---

### FASE 5: Primer Deploy

- [ ] **Deploy automático iniciado**
  - [ ] Vercel detectó push a main
  - [ ] Construcción en progreso

- [ ] **Build completó exitosamente**
  - [ ] Vercel muestra checkmark ✅
  - [ ] Logs muestran "✓ Compiled successfully"
  - [ ] No hay errores de build

- [ ] **Función disponible**
  - [ ] URL de Vercel visible
  - [ ] Formato: https://[project-name].vercel.app

---

### FASE 6: Validación de Endpoints

Reemplaza `YOUR_URL` con tu URL de Vercel

- [ ] **Test 1: Registro exitoso**
  ```bash
  curl -X POST https://YOUR_URL/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{
      "nombre": "Test User",
      "correo": "test123@example.com",
      "contraseña": "password123"
    }'
  ```
  **Esperado:** Status 201, response con token
  
  [ ] **Status:** 201 ✅ o ❌
  [ ] **Token presente:** Sí ✅ o No ❌

- [ ] **Test 2: Email duplicado rechazado**
  ```bash
  curl -X POST https://YOUR_URL/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{
      "nombre": "Another",
      "correo": "test123@example.com",
      "contraseña": "password456"
    }'
  ```
  **Esperado:** Status 409, error "ya está registrado"
  
  [ ] **Status:** 409 ✅ o ❌

- [ ] **Test 3: Login exitoso**
  ```bash
  curl -X POST https://YOUR_URL/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "correo": "test123@example.com",
      "contraseña": "password123"
    }'
  ```
  **Esperado:** Status 200, response con token
  
  [ ] **Status:** 200 ✅ o ❌
  [ ] **Token presente:** Sí ✅ o No ❌
  [ ] **Token diferente al register:** Sí ✅ o No ❌

- [ ] **Test 4: Credenciales incorrectas**
  ```bash
  curl -X POST https://YOUR_URL/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "correo": "test123@example.com",
      "contraseña": "wrongpassword"
    }'
  ```
  **Esperado:** Status 401
  
  [ ] **Status:** 401 ✅ o ❌

- [ ] **Test 5: Obtener perfil (protegido)**
  ```bash
  # Primero obtén un token del login
  TOKEN="eyJhbGciOiJIUzI1NiIs..."  # Token del test 3
  
  curl -X GET https://YOUR_URL/api/user/profile \
    -H "Authorization: Bearer $TOKEN"
  ```
  **Esperado:** Status 200, datos del usuario
  
  [ ] **Status:** 200 ✅ o ❌
  [ ] **Datos del usuario presentes:** Sí ✅ o No ❌

- [ ] **Test 6: Sin token es rechazado**
  ```bash
  curl -X GET https://YOUR_URL/api/user/profile
  ```
  **Esperado:** Status 401, error "No autorizado"
  
  [ ] **Status:** 401 ✅ o ❌

---

### FASE 7: Validación de Logs

- [ ] **Vercel Logs sin errores**
  ```
  Vercel → Deployments → [Tu deployment] → Logs
  ```
  - [ ] No hay "DATABASE_URL is not defined"
  - [ ] No hay "Failed to connect"
  - [ ] No hay errores rojo críticos

- [ ] **Railway MySQL Logs**
  ```
  Railway → MySQL → Logs
  ```
  - [ ] Las conexiones son exitosas
  - [ ] No hay "too many connections"
  - [ ] Queries se ven bien

---

### FASE 8: Validación de Seguridad

- [ ] **Credenciales NO expuestas**
  - [ ] DATABASE_URL NO está en logs públicos
  - [ ] JWT_SECRET NO aparece en código
  - [ ] Contraseñas de usuario están hasheadas en BD

- [ ] **HTTPS está activo**
  - [ ] URL es HTTPS (no HTTP)
  - [ ] Certificado es válido

- [ ] **CORS si es necesario**
  - [ ] Si consumes desde frontend separado, CORS está configurado
  - [ ] O API está en el mismo dominio

- [ ] **Rate limiting considerado**
  - [ ] (Opcional) Está en tu roadmap
  - [ ] (Opcional) Ya implementado

---

### FASE 9: Testing Final

**Flujo completo del usuario:**

- [ ] **1. Usuario se registra**
  ```
  POST /api/auth/register → 201 ✅
  Obtiene token
  ```

- [ ] **2. Usuario recibe email (si está implementado)**
  ```
  (Verificación pendiente)
  ```

- [ ] **3. Usuario hace login**
  ```
  POST /api/auth/login → 200 ✅
  Obtiene token
  ```

- [ ] **4. Usuario accede a recurso protegido**
  ```
  GET /api/user/profile + token → 200 ✅
  Obtiene sus datos
  ```

- [ ] **5. Intento de acceso sin token falla**
  ```
  GET /api/user/profile sin token → 401 ✅
  ```

---

### FASE 10: Documentación

- [ ] **Documentación actualizada**
  - [ ] Cambios están en README.md o documentación
  - [ ] DATABASE_URL está documentado
  - [ ] Variables de Vercel están documentadas

- [ ] **Variables de entorno documentadas**
  - [ ] .env.local.example está actualizado
  - [ ] DATABASE_URL ejemplo incluido
  - [ ] Comentarios claros

- [ ] **DEPLOYMENT_VERCEL_RAILWAY.md revisado**
  - [ ] Pasos siguen siendo válidos
  - [ ] Links funcionan
  - [ ] Ejemplos son correctos

---

## 🚨 Si Algo Falla

### Build Error
```
Vercel → Deployments → [deployment] → Logs
↓
Buscar error
↓
Sigue instrucciones en "Build failed" message
↓
Arregla localmente
↓
git push → Reintenta
```

### Connection Error
```
Vercel Logs:
"Failed to connect to database"
↓
Verifica:
1. DATABASE_URL en Vercel env vars
2. Formato correcto
3. Railway MySQL está activo
4. Credenciales son correctas
↓
Redeploy en Vercel
```

### Timeout Error
```
Vercel Logs:
"Function request timeout"
↓
Verifica:
1. Queries en BD son rápidas
2. vercel.json tiene maxDuration = 30
3. No hay loops infinitos
↓
Optimize query o aumenta timeout
```

---

## ✅ MARCAS OF DONE

### Es "LISTO" cuando:

- [x] Todos los checks arriba están ✅
- [x] Tests 1-6 pasan
- [x] No hay errores en logs
- [x] Base de datos funciona
- [x] Documentación está actualizada
- [x] Security está confirmado
- [x] Team está informado del despliegue

---

## 📞 Después del Despliegue

### Monitoreo Permanente

**Diario:**
- Verifica que endpoint responde
- Revisa Vercel logs si hay errores

**Semanal:**
- Railway logs para conexiones anómalas
- Performance en Vercel Analytics (si está activo)

**Mensual:**
- Revisar database size en Railway
- Optimizaciones si es necesario

---

## 🎯 Resumen Rápido

**Antes de desplegar:**
1. ✅ Todo funciona localmente
2. ✅ Base de datos en Railway lista
3. ✅ Proyecto creado en Vercel
4. ✅ Variables de entorno configuradas

**Durante el despliegue:**
1. ✅ Build completa sin errores
2. ✅ Tests pasan (6 tests)
3. ✅ Logs sin errores críticos

**Después del despliegue:**
1. ✅ Usuarios pueden registrarse
2. ✅ Usuarios pueden loguearse
3. ✅ Usuarios pueden acceder a rutas protegidas
4. ✅ Monitoreo activo

---

**¡Si has llegado hasta aquí y todo tiene ✅, estás listo para producción! 🎉**

**Timestamp de este checklist:** 2026-04-14  
**Próxima revisión:** Después de cada despliegue

---

*Mantén este archivo actualizado con cada nuevo despliegue*
