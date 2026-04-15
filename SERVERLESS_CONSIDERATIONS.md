# 🔧 Consideraciones de Serverless - Arquitectura para Vercel

**Versión:** 1.0.0  
**Fecha:** 2026-04-14  
**Enfoque:** Optimización de código para ambiente serverless (Vercel)

---

## 📋 Tabla de Contenidos

1. [Introducción a Serverless](#introducción-a-serverless)
2. [Problemas Comunes en Serverless](#problemas-comunes)
3. [Optimizaciones Implementadas](#optimizaciones-implementadas)
4. [Mejores Prácticas](#mejores-prácticas)
5. [Cold Starts](#cold-starts)
6. [Conexiones a Base de Datos](#conexiones-a-base-de-datos)

---

## 📊 Introducción a Serverless

### ¿Qué es Serverless?

Serverless (como Vercel) significa:
- **No tienes que gestionar servidores**
- Las funciones se ejecutan bajo demanda
- Se pagan solo por tiempo de ejecución
- Las funciones se pueden "dormir" cuando no se usan

### Diferencias vs Servidor Tradicional

| Aspecto | Tradicional | Serverless |
|--------|-------------|-----------|
| **Conexión BD** | Siempre activa | Se crea/destruye por request |
| **Pool Size** | 10-100 conexiones | 1-5 conexiones |
| **Cold Start** | N/A | 10-15s primera invocación |
| **Timeouts** | Ninguno | 30s máximo |
| **Escalado** | Manual | Automático |
| **Costo** | Fijo | Por ejecución |

---

## ⚠️ Problemas Comunes en Serverless

### 1. Cold Start (Primer Inicio Lento)

**Problema:** La primera llamada a una función es lenta (10-15s)

**Por qué ocurre:**
- Vercel crea una nueva instancia
- Node.js se inicia
- Módulos se cargan
- Conexión a BD se establece

**Solución implementada:**
```typescript
// El código ya tiene optimizaciones para esto
const config = getConnectionConfig();
const pool = mysql.createPool(config);
// Se crea FUERA de las funciones (reutilizable)
```

### 2. Connection Pool Exhaustion

**Problema:** Demasiadas conexiones simultáneas

**Por qué ocurre:**
- Multiplas instancias de función ejecutándose
- Cada una intenta crear pool con 10 conexiones
- BD rechaza conexiones

**Solución implementada:**
```typescript
// Reducimos pool en serverless
connectionLimit: process.env.NODE_ENV === 'production' ? 2 : 10
```

### 3. Conexiones Colgadas

**Problema:** Conexiones que nunca se cierran

**Por qué ocurre:**
- Función se ejecuta y termina
- Conexión aún abierta (por timeout)
- Agota recursos

**Solución implementada:**
```typescript
// Keep-alive y cierre automático
enableKeepAlive: true,
keepAliveInitialDelayMs: 0,
```

### 4. Timeouts

**Problema:** Función tarda más de 30s

**Límites en Vercel:**
```
Pro Plan: 30 segundos máximo
Enterprise: 60 segundos máximo
```

**Solución:**
- Optimizar queries
- Usar índices en BD
- Implementar caching
- Ver vercel.json para ajustes

### 5. Memory Issues

**Problema:** Función usa demasiada memoria

**Límites:**
```
Default: 1024 MB
Max: 3008 MB
```

**Solución:**
```json
{
  "functions": {
    "src/app/api/**": {
      "memory": 1024
    }
  }
}
```

---

## ✅ Optimizaciones Implementadas

### 1. Conexión Adaptativa

```typescript
// Archivo: src/lib/db.ts

// Detecta ambiente automáticamente
if (databaseUrl) {
  // Producción: Pool pequeño (2 conexiones)
  connectionLimit: process.env.NODE_ENV === 'production' ? 2 : 10
} else {
  // Desarrollo: Pool normal (10 conexiones)
  connectionLimit: 10
}
```

### 2. SSL Habilitado en Producción

```typescript
// Railway en producción requiere SSL
ssl: parsed.ssl || (process.env.NODE_ENV === 'production' ? true : false)
```

### 3. Keep-Alive para Conexiones

```typescript
// Previene desconexiones aleatorias
enableKeepAlive: true,
keepAliveInitialDelayMs: 0
```

### 4. Configuración en vercel.json

```json
{
  "functions": {
    "src/app/api/**": {
      "maxDuration": 30,      // Timeout máximo
      "memory": 1024          // Memoria allocated
    }
  }
}
```

### 5. Parsing Automático de DATABASE_URL

```typescript
// Soporta ambos formatos
// LOCAL: DB_HOST, DB_PORT, DB_USER, etc.
// PRODUCTION: DATABASE_URL

// Prioridad automática
const databaseUrl = process.env.DATABASE_URL;
if (databaseUrl) {
  // Usar DATABASE_URL
} else {
  // Usar variables individuales
}
```

---

## 📋 Mejores Prácticas

### ✅ DO (Haz esto)

#### 1. Usa Prepared Statements
```typescript
// ✅ CORRECTO - Safe contra SQL injection
const result = await query(
  'SELECT * FROM usuarios WHERE correo = ?',
  [userEmail]
);
```

#### 2. Maneja errores apropiadamente
```typescript
// ✅ CORRECTO
try {
  await query(sql, values);
} catch (error) {
  console.error('Query error:', error);
  return NextResponse.json(
    { success: false, message: 'Database error' },
    { status: 500 }
  );
}
```

#### 3. Libera conexiones
```typescript
// ✅ CORRECTO - finally asegura liberación
try {
  const connection = await getConnection();
  const [results] = await connection.execute(sql, values);
  return results;
} finally {
  connection.release(); // ← Importante
}
```

#### 4. Usa timeouts apropiados en vercel.json
```json
{
  "functions": {
    "src/app/api/**": {
      "maxDuration": 30
    }
  }
}
```

#### 5. Valida input rápidamente
```typescript
// ✅ CORRECTO - Valida primero, query después
const validationErrors = validateInput(data);
if (validationErrors) {
  return error_response; // Rápido
}

// Luego query lenta
await query(sql, values);
```

### ❌ DON'T (No hagas esto)

#### 1. No uses Queries infinitas
```typescript
// ❌ INCORRECTO
SELECT * FROM usuarios; // sin WHERE ni LIMIT

// ✅ CORRECTO
SELECT * FROM usuarios WHERE id = ? LIMIT 1;
```

#### 2. No dejes conexiones abiertas
```typescript
// ❌ INCORRECTO
const conn = await getConnection();
// ... nunca llamas connection.release()

// ✅ CORRECTO
try {
  const conn = await getConnection();
  // ...
} finally {
  conn.release();
}
```

#### 3. No hagas queries en loops
```typescript
// ❌ INCORRECTO - N queries
for (let user of users) {
  await query('SELECT * FROM orders WHERE user_id = ?', [user.id]);
}

// ✅ CORRECTO - 1 query
const users_ids = users.map(u => u.id);
await query(
  'SELECT * FROM orders WHERE user_id IN (?)',
  [users_ids]
);
```

#### 4. No esperes funciones que no terminen
```typescript
// ❌ INCORRECTO - No esperes que termine
setTimeout(() => {
  query(sql); // Sin await
}, 1000);

// ✅ CORRECTO
await query(sql);
```

#### 5. No ignores errores de conexión
```typescript
// ❌ INCORRECTO
try {
  await query(sql);
} catch (error) {
  // Ignorar
}

// ✅ CORRECTO
try {
  await query(sql);
} catch (error) {
  console.error('Database error:', error);
  throw error; // Re-lanzar
}
```

---

## ❄️ Cold Starts

### ¿Qué es un Cold Start?

La primera vez que se llama una función serverless después de inactividad:

```
Cliente: POST /api/auth/register
  ↓ (espera 10-15s)
Vercel: Inicializando función
  - Descargando código
  - Cargando Node.js
  - Ejecutando módulos
  - Conectando a BD
  ↓
Respuesta al cliente
```

### Cómo Medir Cold Start

En Vercel Logs:
```
X-Vercel-Function-Init-Duration: 5000  // 5 segundos init
Request Duration: 2000                  // 2 segundos lógica
Total: 7000ms (7 segundos)
```

### Cómo Reducir Cold Start

**1. Minimiza dependencias**
```json
{
  "dependencies": {
    "mysql2": "^3.0",        // Necesario
    "bcrypt": "^5.0",        // Necesario
    "jsonwebtoken": "^9.0"   // Necesario
    // NO incluyas libs innecesarias
  }
}
```

**2. Lazy-load si es posible**
```typescript
// En lugar de:
import bcrypt from 'bcrypt';

// Para funciones grandes:
const bcrypt = await import('bcrypt');
```

**3. Keepalive para reutilización**
```typescript
// El pool se reutiliza entre invocaciones
// Más rápido que crear uno nuevo cada vez
const pool = mysql.createPool(config);
```

---

## 🗄️ Conexiones a Base de Datos

### Arquitectura Actual

```
Vercel Function
     ↓
mysql2 Pool (2-10 conexiones)
     ↓
Railway MySQL
```

### Pool De Conexiones en Serverless

**Local (Desarrollo):**
```
connectionLimit: 10
```
- Máximo 10 conexiones al mismo tiempo
- 1 proceso Node.js únicamente

**Producción (Vercel):**
```
connectionLimit: 2
```
- Máximo 2 conexiones
- Múltiples procesos pueden ejecutarse
- Más seguro para no agotar recursos

### Flujo de Conexión

```
1. Request llega a Vercel
   ↓
2. Llama getConnection() en pool
   ↓
3. Pool verifica conexiones disponibles
   - Si hay disponible: Usa esa
   - Si no hay: Crea nueva (hasta limit)
   - Si está al límite: Espera en cola
   ↓
4. Ejecuta query
   ↓
5. Libera conexión con connection.release()
   ↓
6. Siguiente request puede usar esa conexión
```

### Monitoreo de Conexiones

En Railway, puedes ver:
- Conexiones activas
- Uso de memoria
- Slow queries

**Para debugging:**
```typescript
// En db.ts, puedes agregar logging
pool.on('connection', (connection) => {
  console.log('New connection established');
});

pool.on('release', (connection) => {
  console.log('Connection released');
});
```

---

## 🔍 Debugging en Producción

### Ver Logs en Vercel

1. Ve a Vercel Dashboard
2. Selecciona tu proyecto
3. Click "Deployments"
4. Click en el deployment
5. Ve a "Runtime Logs"

### Ver Logs en Railway

1. Ve a tu proyecto en Railway
2. Selecciona el servicio MySQL
3. Click "Logs"
4. Busca errores de conexión

### Comandos Útiles

**Ver estado de Railway:**
```bash
# Necesitas Railway CLI
railway link
railway logs mysql
```

**Ver status de Vercel:**
```bash
# Usando Vercel CLI
vercel logs api/auth/register
```

---

## 📊 Benchmarks (Estimados)

### Tiempos de Respuesta

| Operación | Tiempo | Notas |
|-----------|--------|-------|
| Register (first call) | 12-15s | Cold start incluído |
| Register (warm) | 200-300ms | Función ya cargada |
| Login | 200-300ms | Más light que register |
| Profile | 150-200ms | Solo a BD |

### Uso de Recursos

| Métrica | Limit | Típico |
|---------|-------|--------|
| Memory | 1024 MB | 50-100 MB |
| CPU | Unlimited | 20-50% |
| Conexiones | 2 | 1-2 |

---

## 🎯 Checklist de Optimización

- [ ] DATABASE_URL configurado en Vercel
- [ ] JWT_SECRET configurado
- [ ] vercel.json está presente
- [ ] connectionLimit = 2 en producción
- [ ] ssl = true en producción
- [ ] enableKeepAlive = true
- [ ] Todas las conexiones se liberan (finally)
- [ ] No hay queries en loops
- [ ] Prepared statements en todo
- [ ] Error handling en todas partes
- [ ] Loggers no muestran datos sensibles
- [ ] Primer deploy exitoso
- [ ] Cold start < 15s
- [ ] Warm request < 500ms

---

## 📞 Quick Reference

### Cuando algo falla en producción

**1. Verifica logs**
```
Vercel → Deployments → [Tu deployment] → Logs
```

**2. Verifica conexión BD**
```
Railway → MySQL → Logs
```

**3. Verifica env vars**
```
Vercel → Settings → Environment Variables
Compara con .env.local.example
```

**4. Redeploya**
```
Vercel → Deployments → [Tu deployment] → Redeploy
```

---

*Para más detalles, consulta DEPLOYMENT_VERCEL_RAILWAY.md*
