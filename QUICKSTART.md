# 🔐 Autenticación Rappidon - Guía Rápida

## ⚡ Inicio Rápido (5 minutos)

### 1️⃣ Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp .env.local.example .env.local

# Editar .env.local con tus credenciales
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=tu_contraseña
# DB_NAME=rappidon
```

### 2️⃣ Crear Base de Datos

```bash
# Opción 1: Usando MySQL CLI
mysql -u root -p rappidon < DATABASE_SCHEMA.sql

# Opción 2: Copiar y pegar en tu cliente MySQL
# Ver contenido en DATABASE_SCHEMA.sql
```

### 3️⃣ Iniciar Servidor

```bash
npm run dev
```

El servidor estará en `http://localhost:3000`

### 4️⃣ Probar Endpoints

#### Registrarse

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "correo": "juan@example.com",
    "contraseña": "siempre123"
  }'
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "id": 1,
    "nombre": "Juan Pérez",
    "correo": "juan@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Iniciar Sesión

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo": "juan@example.com",
    "contraseña": "siempre123"
  }'
```

---

## 📁 Estructura de Carpetas

```
src/
├── app/api/auth/
│   ├── register/route.ts       ← POST /api/auth/register
│   └── login/route.ts          ← POST /api/auth/login
├── lib/
│   ├── db.ts                   ← Conexión MySQL
│   ├── auth.ts                 ← JWT y bcrypt
│   └── validators.ts           ← Validadores
├── middleware/
│   └── auth.ts                 ← Protección de rutas
├── types/
│   └── auth.ts                 ← Tipos TypeScript
└── middleware.ts               ← Middleware de Next.js
```

---

## 🔑 Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/auth/register` | Registrar usuario |
| `POST` | `/api/auth/login` | Iniciar sesión |
| `GET` | `/api/user/profile` | Obtener perfil (requiere autenticación) |

---

## 🛡️ Usar Token en Requests

```javascript
const token = "tu_token_jwt";

fetch("http://localhost:3000/api/user/profile", {
  headers: {
    "Authorization": `Bearer ${token}`
  }
});
```

---

## 📚 Documentación Completa

Para más información, consulta:
- [AUTHENTICATION.md](AUTHENTICATION.md) - Documentación completa
- [USAGE_EXAMPLES.ts](USAGE_EXAMPLES.ts) - Ejemplos de código
- [API_TESTING.ts](API_TESTING.ts) - Ejemplos con cURL y Postman

---

## ❓ Troubleshooting

### Error: "Failed to connect to database"
- Verifica que MySQL esté corriendo
- Comprueba las credenciales en `.env.local`
- Verifica que la base de datos exista

### Error: "JWT_SECRET is not defined"
- Asegúrate de tener `JWT_SECRET` en `.env.local`
- Reinicia el servidor después de cambiar variables

### Email ya registrado
- Usa otro email para pruebas
- O elimina/modifica el usuario en la BD

---

## 🎯 Próximos Pasos

1. ✅ Endpoints de autenticación básica (Done)
2. 📝 Crear página de registro (UI con React)
3. 📝 Crear página de login (UI con React)
4. 🔄 Implementar refresh tokens
5. 📧 Email de verificación
6. 🔐 2FA (autenticación de dos factores)

---

## 📞 Soporte

Para problemas o preguntas, revisa:
- [AUTHENTICATION.md](AUTHENTICATION.md) - Guía completa
- Los archivos de ejemplo en el proyecto

---

**¡Listo para empezar! 🚀**
