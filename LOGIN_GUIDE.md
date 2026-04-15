# 🔐 Guía de Interfaz de Login

**Versión:** 2.0.0  
**Fecha:** 2026-04-14  
**Estado:** ✅ Completado

---

## 📋 Resumen

Se ha implementado una **interfaz de login completa** conectada con el endpoint de autenticación existente. El sistema incluye:

✅ Página de login responsiva con Tailwind CSS  
✅ Validación de campos con errores específicos  
✅ Conexión con `/api/auth/login`  
✅ Almacenamiento seguro de JWT en localStorage  
✅ Redirección automática a dashboard  
✅ Hook `useAuth` para reutilizar autenticación  
✅ Componente `ProtectedRoute` para proteger rutas  

---

## 📂 Archivos Creados

| Archivo | Propósito | Líneas |
|---------|-----------|--------|
| `src/app/login/page.tsx` | Página de login (formulario) | 230 |
| `src/app/dashboard/page.tsx` | Página de dashboard (post-login) | 200 |
| `src/hooks/useAuth.ts` | Hook para manejar autenticación | 90 |
| `src/components/ProtectedRoute.tsx` | Componente para proteger rutas | 70 |

---

## 🔑 Características Principales

### 1. **Página de Login** (`/login`)

```
GET /login
```

**Características:**
- ✅ Formulario con campos: correo y contraseña
- ✅ Validación en tiempo real
- ✅ Mensajes de error específicos por campo
- ✅ Estado de carga con spinner
- ✅ Links a register y forgot-password
- ✅ Responsive (mobile-first)

**Campos del formulario:**
- `correo` (email) - requerido
- `contraseña` (password) - requerido

**Flujo:**
1. Usuario ingresa correo y contraseña
2. Se valida localmente (campos requeridos)
3. Se envía POST a `/api/auth/login`
4. Si es exitoso:
   - ✅ Token se guarda en `localStorage.token`
   - ✅ Usuario se guarda en `localStorage.usuario`
   - ✅ Se redirige a `/dashboard`
5. Si hay error:
   - ❌ Se muestra mensaje en pantalla
   - ❌ Se muestran errores por campo

### 2. **Página de Dashboard** (`/dashboard`)

```
GET /dashboard
```

**Características:**
- ✅ Solo accesible si hay token en localStorage
- ✅ Muestra información del usuario
- ✅ Botón de logout
- ✅ Links a páginas relacionadas (órdenes, perfil, etc.)
- ✅ Loading state mientras verifica autenticación

**Verificación:**
```typescript
// Si no hay token, redirige a /login
const token = localStorage.getItem('token');
if (!token) router.push('/login');
```

### 3. **Hook `useAuth`** 

```typescript
const { user, token, loading, isAuthenticated, logout, setUser } = useAuth();
```

**Propiedades:**
- `user: User | null` - Usuario autenticado
- `token: string | null` - JWT token
- `loading: boolean` - Estado de carga
- `isAuthenticated: boolean` - ¿está autenticado?
- `logout: () => void` - Función para logout
- `setUser: (user: User | null) => void` - Actualizar usuario

**Ejemplo de uso:**
```tsx
'use client';

import { useAuth } from '@/hooks/useAuth';

export default function MiComponente() {
  const { user, loading, isAuthenticated, logout } = useAuth();

  if (loading) return <div>Cargando...</div>;
  if (!isAuthenticated) return <div>No autenticado</div>;

  return (
    <div>
      <h1>Bienvenido {user?.nombre}</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### 4. **Componente `ProtectedRoute`**

```tsx
<ProtectedRoute>
  <MiComponente />
</ProtectedRoute>
```

**Características:**
- ✅ Verifica autenticación
- ✅ Muestra loading mientras verifica
- ✅ Redirige a /login si no está autenticado
- ✅ Permite fallback personalizado

**Ejemplo:**
```tsx
export default function PaginaProtegida() {
  return (
    <ProtectedRoute fallback={<div>Acceso denegado</div>}>
      <h1>Contenido protegido</h1>
    </ProtectedRoute>
  );
}
```

---

## 🔄 Flujo de Datos

```
Usuario escribe en formulario
        ↓
Form Submit (handleSubmit)
        ↓
Validación local (checks básicos)
        ↓
POST /api/auth/login
  {correo, contraseña}
        ↓
Backend valida (BD)
        ↓
Si OK:
  ├─ Genera JWT
  └─ Retorna {success: true, data: {token, ...}}
        ↓
Frontend recibe respuesta
        ↓
localStorage.setItem('token', token)
localStorage.setItem('usuario', userData)
        ↓
router.push('/dashboard')
        ↓
Dashboard verifica token
  ├─ Si existe: muestra contenido
  └─ Si no existe: redirige a /login
```

---

## 🎨 Diseño y Estilos

### Colores
- **Primario:** Azul (`bg-blue-600`)
- **Fondo:** Gradiente azul a indigo
- **Error:** Rojo (`bg-red-50`, `text-red-600`)
- **Texto:** Gris oscuro (`text-gray-900`)

### Componentes Tailwind
- Inputs: `px-4 py-3 rounded-lg border`
- Botones: `py-3 rounded-lg font-semibold text-white`
- Cards: `bg-white rounded-lg shadow-md`
- Spinner: `border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin`

### Responsividad
- **Mobile first**
- Grid con `md:` y `lg:` breakpoints
- Padding dinámico con `px-4`
- Font sizes escalables

---

## 🛡️ Seguridad

### ✅ Lo que está implementado:
1. **Token en localStorage** - Accesible solo desde JavaScript
2. **HTTPS recomendado** - En producción usar HTTPS
3. **CORS** - Validado en middleware
4. **XSS prevention** - React escapa automáticamente
5. **CSRF protection** - Headers de content-type

### ⚠️ Lo que NO está implementado (próximas fases):
- [ ] HttpOnly cookies (mejor que localStorage)
- [ ] Refresh tokens
- [ ] Token expiration handling
- [ ] 2FA
- [ ] Rate limiting en login

---

## 🚀 Cómo Usar

### 1. **Acceder a Login**
```
GET http://localhost:3000/login
```

### 2. **Probar con credenciales válidas**
```
Correo: tu@email.com
Contraseña: tuContraseña123
```

### 3. **Verificar en DevTools**
```javascript
// En console del navegador:
localStorage.getItem('token')
localStorage.getItem('usuario')
```

### 4. **Usar en Componentes**
```tsx
import { useAuth } from '@/hooks/useAuth';

export default function Mi Componente() {
  const { user, isAuthenticated } = useAuth();
  
  return isAuthenticated ? (
    <div>Hola {user?.nombre}</div>
  ) : (
    <div>Por favor inicia sesión</div>
  );
}
```

### 5. **Proteger Rutas**
```tsx
import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function PaginaProtegida() {
  return (
    <ProtectedRoute>
      <h1>Contenido solo para autenticados</h1>
    </ProtectedRoute>
  );
}
```

---

## 🧪 Testing Manual

### Test 1: Renderizado del formulario
✅ `GET /login`
- [ ] Se ve el formulario
- [ ] Se ven los inputs de correo y contraseña
- [ ] Se ve el botón "Iniciar sesión"
- [ ] Se ven los links de "Regístrate" y "¿Olvidaste contraseña?"

### Test 2: Validación de campos
✅ `Dejar campos vacíos + Submit`
- [ ] Se muestran errores en los campos

### Test 3: Login exitoso
✅ `Credenciales válidas + Submit`
- [ ] Se muestra "Iniciando sesión..." en el botón
- [ ] Se redirige a `/dashboard`
- [ ] Se guarda `localStorage.token`
- [ ] Se guarda `localStorage.usuario`

### Test 4: Login fallido
✅ `Credenciales inválidas + Submit`
- [ ] Se muestra mensaje de error
- [ ] Los campos se quedan llenos (para intentar de nuevo)
- [ ] Se puede intentar de nuevo

### Test 5: Dashboard protegido
✅ `GET /dashboard sin token`
- [ ] Se redirige a `/login`

✅ `GET /dashboard con token`
- [ ] Se muestra el contenido
- [ ] Se muestra nombre del usuario
- [ ] Se puede hacer logout

### Test 6: Logout
✅ `Botón logout en dashboard`
- [ ] Se borra `localStorage.token`
- [ ] Se borra `localStorage.usuario`
- [ ] Se redirige a `/login`

---

## 📊 Respuestas del API

### ✅ Login Exitoso (200)
```json
{
  "success": true,
  "message": "Autenticación exitosa",
  "data": {
    "id": 1,
    "nombre": "Juan Pérez",
    "correo": "juan@email.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### ❌ Credenciales Inválidas (401)
```json
{
  "success": false,
  "message": "Credenciales inválidas",
  "errors": {
    "correo": "Usuario no encontrado"
  }
}
```

### ❌ Validación Fallida (400)
```json
{
  "success": false,
  "message": "Validación fallida",
  "errors": {
    "correo": "Correo es requerido",
    "contraseña": "Contraseña debe tener mínimo 8 caracteres"
  }
}
```

### ❌ Error del Servidor (500)
```json
{
  "success": false,
  "message": "Error en la autenticación"
}
```

---

## 🔗 Rutas Relacionadas

| Ruta | Propósito | Status |
|------|-----------|--------|
| `/login` | Formulario de login | ✅ Hecho |
| `/register` | Formulario de registro | ⏳ Por hacer |
| `/dashboard` | Dashboard del usuario | ✅ Hecho |
| `/forgot-password` | Recuperar contraseña | ⏳ Por hacer |
| `/api/auth/login` | Endpoint de login | ✅ Ya existía |
| `/api/auth/register` | Endpoint de registro | ✅ Ya existía |

---

## 📚 Archivos Relacionados

**Frontend:**
- [src/app/login/page.tsx](src/app/login/page.tsx) - Página de login
- [src/app/dashboard/page.tsx](src/app/dashboard/page.tsx) - Dashboard
- [src/hooks/useAuth.ts](src/hooks/useAuth.ts) - Hook de autenticación
- [src/components/ProtectedRoute.tsx](src/components/ProtectedRoute.tsx) - Componente de protección

**Backend:**
- [src/app/api/auth/login/route.ts](src/app/api/auth/login/route.ts) - Endpoint de login
- [src/lib/auth.ts](src/lib/auth.ts) - Funciones de autenticación
- [src/middleware/auth.ts](src/middleware/auth.ts) - Middleware de JWT
- [src/lib/validators.ts](src/lib/validators.ts) - Validadores

**Tipos:**
- [src/types/auth.ts](src/types/auth.ts) - Tipos de autenticación

---

## 🎯 Próximos Pasos

### Corto Plazo (Esta semana)
- [ ] Crear página de registro `/register`
- [ ] Crear página de perfil `/profile`
- [ ] Crear página de logout

### Mediano Plazo (Este mes)
- [ ] Implementar refresh tokens
- [ ] Agregar email verification
- [ ] Agregar password reset
- [ ] Implementar 2FA

### Largo Plazo (Próximos meses)
- [ ] Pasar token a HttpOnly cookies
- [ ] Agregar rate limiting
- [ ] Agregar social login (Google, GitHub)
- [ ] Dashboard mejorado con estadísticas

---

## 📞 Soporte

Si encuentras problemas:

1. **Revisa los logs** en la consola del navegador (F12)
2. **Verifica localStorage** con `localStorage.getItem('token')`
3. **Comprueba el endpoint** con Postman: `POST /api/auth/login`
4. **Asegúrate de** que el usuario existe en la base de datos

---

## 📝 Changelog

### v2.0.0 - Interfaz de Login
- ✅ Página de login completa
- ✅ Dashboard post-login
- ✅ Hook useAuth
- ✅ Componente ProtectedRoute
- ✅ Documentación

### v1.1.0 - Deployment
- Backend configurado para Vercel + Railway
- DATABASE_URL support

### v1.0.0 - Autenticación API
- Endpoints de login y registro
- JWT token generation
- Password hashing

---

**Creado:** 2026-04-14  
**Última actualización:** 2026-04-14  
**Mantenedor:** Equipde Rappidon

---

*¡La interfaz de login está lista para usar! 🚀*
