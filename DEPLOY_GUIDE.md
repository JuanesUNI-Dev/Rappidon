# 🔐 Rappidon Authentication - Despliegue Vercel + Railway (v1.1.0)

**Estado:** ✅ Listo para Producción  
**Última actualización:** 2026-04-14  
**Ambiente:** Local + Vercel (Cloud)

---

## 📚 Documentación de Despliegue - NUEVO ✨

Si vas a desplegar a **Vercel con Railway**, lee estos documentos en orden:

| Documento | Tiempo | Propósito |
|-----------|--------|-----------|
| **[EXPRESS_DEPLOYMENT.md](EXPRESS_DEPLOYMENT.md)** | 15 min | ⚡ **EMPIEZA AQUÍ** - Despliegue rápido |
| **[DEPLOYMENT_VERCEL_RAILWAY.md](DEPLOYMENT_VERCEL_RAILWAY.md)** | 30 min | 📖 Guía paso a paso con detalles |
| **[PRE_DEPLOYMENT_CHECKLIST.md](PRE_DEPLOYMENT_CHECKLIST.md)** | Var | ✅ Verificación antes de desplegar |
| **[SERVERLESS_CONSIDERATIONS.md](SERVERLESS_CONSIDERATIONS.md)** | 20 min | 🔧 Optimizaciones para serverless |
| **[DEPLOYMENT_SUMMARY.md](DEPLOYMENT_SUMMARY.md)** | 5 min | 📝 Resumen de cambios v1.1.0 |

---

## 🚀 Despliegue Express (15 minutos)

Si tienes prisa, sigue estos 10 pasos:

```bash
# PASO 1-2: Railway (5 min)
# Crear BD MySQL y obtener MYSQL_URL

# PASO 3: Railway (2 min)
# Ejecutar DATABASE_SCHEMA.sql

# PASO 4-5: Vercel (3 min)
# Conectar proyecto y agregar variables de entorno

# PASO 6: Vercel (1 min)
# Agregar DATABASE_URL, JWT_SECRET, NODE_ENV

# PASO 7-9: Test (3 min)
# Probar endpoints: register, login, profile

# PASO 10: Celebrar 🎉
```

👉 Detalles completos en [EXPRESS_DEPLOYMENT.md](EXPRESS_DEPLOYMENT.md)

---

## 📦 Qué Está Incluido

### Código de Autenticación (Completo)
- ✅ Registro de usuarios
- ✅ Login con JWT
- ✅ Rutas protegidas
- ✅ Encriptación con bcrypt
- ✅ Validación de entrada
- ✅ Manejo de errores

### Nuevas Características (v1.1.0)
- ✅ Soporte para `DATABASE_URL` (Railway)
- ✅ Configuración automática por ambiente
- ✅ Optimizaciones serverless
- ✅ SSL en producción
- ✅ Keep-alive de conexiones
- ✅ vercel.json configurado

### Documentación
- ✅ Guía de despliegue (Express)
- ✅ Guía de despliegue (Completa)
- ✅ Checklist de verificación
- ✅ Consideraciones serverless
- ✅ Troubleshooting incluído

---

## 🔑 Lo Nuevo en v1.1.0

### Cambio Principal: BASE DE DATOS ADAPTATIVA

**Antes:**
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=...
```

**Ahora (Producción):**
```env
DATABASE_URL=mysql://user:password@railway.internal:3306/db
(Desarrollo sigue igual)
```

### El código detecta automáticamente:
```typescript
if (process.env.DATABASE_URL) {
  // Usar Railway (producción)
  connectionLimit: 2        // Optimizado
  ssl: true                // Activado
} else {
  // Usar variables locales (desarrollo)
  connectionLimit: 10
  ssl: false
}
```

---

## 🎯 Flujo de Despliegue

```
Local Development
  ↓
  .env.local → DB Local MySQL
  npm run dev
  ✅ Funciona igual

        ↓↓↓

Despliegue a Producción
  ↓
  Vercel + Railway
  Environment Variables:
    DATABASE_URL → Railway MySQL
    JWT_SECRET
    NODE_ENV=production
  
  ✅ Automáticamente:
     - Parsea DATABASE_URL
     - Configura SSL
     - Reduce conexiones
     - Activa keep-alive
```

---

## ⚡ Quickstart

### 1. Desarrollo Local (Sin cambios)
```bash
cp .env.local.example .env.local
# Configura credenciales locales
npm run dev
```

### 2. Despliegue a Vercel (NUEVO)
```bash
# Sigue los 10 pasos en EXPRESS_DEPLOYMENT.md
# O lee DEPLOYMENT_VERCEL_RAILWAY.md para detalles
```

---

## 📋 Requisitos para Despliegue

### Necesitas:
- [ ] Cuenta Vercel (gratuita)
- [ ] Cuenta Railway (gratuita)
- [ ] GitHub para repositorio
- [ ] 15-20 minutos

### Que obtienes:
- [ ] API en producción
- [ ] Base de datos en la nube
- [ ] HTTPS automático
- [ ] Escalado automático
- [ ] Monitoring básico

---

## 🧪 Testing Post-Deploy

Una vez desplegado, prueba:

```bash
# Registrarse
curl -X POST https://tu-app.vercel.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Test","correo":"test@test.com","contraseña":"pass123"}'

# Loguearse
curl -X POST https://tu-app.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo":"test@test.com","contraseña":"pass123"}'

# Perfil (con token)
curl -X GET https://tu-app.vercel.app/api/user/profile \
  -H "Authorization: Bearer TOKEN_AQUI"
```

---

## 🔒 Seguridad

✅ Credenciales en Vercel (encriptadas)  
✅ DATABASE_URL privada (Railway)  
✅ SSL automático en producción  
✅ Contraseñas hasheadas con bcrypt  
✅ JWT firmados y validados  
✅ Validación en servidor  

---

## 🆘 Problemas Comunes

| Problema | Solución |
|----------|----------|
| "Failed to connect" | Verifica DATABASE_URL en Vercel |
| "JWT_SECRET undefined" | Agrega JWT_SECRET en Vercel env vars |
| "timeout" | Espera 30s (first call es lenta) |
| "Email duplicado" | Usa otro email o elimina registro anterior |

👉 Completo en [SERVERLESS_CONSIDERATIONS.md](SERVERLESS_CONSIDERATIONS.md)

---

## 📚 Documentación Completa

**Para Desarrollo:**
- [POST_INSTALL.md](POST_INSTALL.md) - Setup inicial
- [QUICKSTART.md](QUICKSTART.md) - Inicio rápido
- [AUTHENTICATION.md](AUTHENTICATION.md) - Referencia

**Para Despliegue:**
- [EXPRESS_DEPLOYMENT.md](EXPRESS_DEPLOYMENT.md) - Despliegue rápido ⭐
- [DEPLOYMENT_VERCEL_RAILWAY.md](DEPLOYMENT_VERCEL_RAILWAY.md) - Guía detallada
- [SERVERLESS_CONSIDERATIONS.md](SERVERLESS_CONSIDERATIONS.md) - Optimizaciones
- [PRE_DEPLOYMENT_CHECKLIST.md](PRE_DEPLOYMENT_CHECKLIST.md) - Validación

**Referencias:**
- [USAGE_EXAMPLES.ts](USAGE_EXAMPLES.ts) - Ejemplos de código
- [API_TESTING.ts](API_TESTING.ts) - Testing

---

## 🎯 Próximos Pasos

### Ya está en local:
1. ✅ Autenticación funcionando
2. ✅ Endpoints testeados
3. ✅ Documentación lista

### Despliegue inmediato:
4. → Lee [EXPRESS_DEPLOYMENT.md](EXPRESS_DEPLOYMENT.md)
5. → Sigue los 10 pasos
6. → ¡Celebra! 🎉

### Después del despliegue:
7. Crear UI (React components)
8. Implementar logout
9. Agregar refresh tokens
10. Monitoreo en Vercel/Railway

---

## 📊 Características

| Característica | v1.0 | v1.1 |
|---|---|---|
| Registro | ✅ | ✅ |
| Login | ✅ | ✅ |
| JWT | ✅ | ✅ |
| Bcrypt | ✅ | ✅ |
| Local MySQL | ✅ | ✅ |
| **Railway MySQL** | ❌ | ✅ |
| **DATABASE_URL** | ❌ | ✅ |
| **Vercel** | ❌ | ✅ |
| **Serverless** | ❌ | ✅ |

---

## 💡 Consejos Importantes

1. **DATABASE_URL** debe estar en Vercel, NO en `.env.local`
2. **JWT_SECRET** debe cambiar de local a producción
3. **Primera llamada es lenta** (10-15s) en serverless
4. **Usa Railway MYSQL_URL**, no MYSQL_PUBLIC_URL
5. **Redeploy** después de cambiar env vars

---

## 🎓 Recursos Externos

- [Vercel Docs](https://vercel.com/docs)
- [Railway Docs](https://docs.railway.app)
- [MySQL2 GitHub](https://github.com/sidorares/node-mysql2)
- [JWT.io](https://jwt.io)

---

## ✉️ Preguntas Frecuentes

**¿Cuánto cuesta?**
- Vercel: Gratis hasta 100GB/mes
- Railway: Gratis $5 de crédito

**¿Cuál es la latencia?**
- Desarrollo local: ~50ms
- Producción (Vercel + Railway): ~300-500ms

**¿Qué ocurre con cold starts?**
- Primera llamada: 10-15s
- Siguientes: 200-300ms

---

## 🏁 Estado Actual

- ✅ **Desarrollo:** Completamente funcional
- ✅ **Documentación:** Completa
- ✅ **Testing:** Pasado
- ✅ **Despliegue:** Listo
- ✅ **Producción:** Preparado

---

## 📅 Histórico de Versiones

| Versión | Fecha | Cambios |
|---------|-------|---------|
| 1.0.0 | 14/04/2026 | Implementación inicial |
| 1.1.0 | 14/04/2026 | Despliegue Vercel+Railway |

---

## 🚀 ¡Vamos a Desplegar!

👉 **Haz clic aquí para empezar:** [EXPRESS_DEPLOYMENT.md](EXPRESS_DEPLOYMENT.md)

Tiempo estimado: **15 minutos**

---

*Última actualización: 2026-04-14*  
*Versión actual: 1.1.0*  
*Estado: ✅ Listo para Producción*
