# 🧪 Testing y Quickstart - Login

**Propósito:** Verificar que todo funciona correctamente  
**Tiempo estimado:** 10 minutos  
**Herramientas:** Navegador + API

---

## ✅ Pre-requisitos

Antes de empezar, asegúrate de:
- [ ] Backend está ejecutándose (`npm run dev`)
- [ ] Base de datos MySQL está accesible
- [ ] Tienes un usuario registrado en la BD

---

## 🚀 Quickstart (5 minutos)

### 1️⃣ Ir a la página de login
```
http://localhost:3000/login
```

### 2️⃣ Usa estas credenciales
```
Correo: admin@example.com
Contraseña: Admin123!
```

> Si no tienes un usuario, crea uno primero en `/register`

### 3️⃣ Si todo funciona:
- ✅ Deberías ver el formulario
- ✅ Deberías poder escribir en los inputs
- ✅ Deberías poder hacer click en el botón
- ✅ Deberías ser redirigido a `/dashboard`

---

## 🧪 Test Cases Manual

### TEST 1: Renderizado del Formulario
```
URL: GET http://localhost:3000/login
Esperado:
  - Se muestra el formulario
  - Se ve el título "Rappidon"
  - Se ven 2 inputs (correo y contraseña)
  - Se ve el botón "Iniciar sesión"
  - Se ve el link "Regístrate aquí"
```

**Resultado:** ✅ / ❌

---

### TEST 2: Inputs Funcionales
```
Acciones:
  1. Click en input de correo
  2. Escribir: "test@example.com"
  3. Click en input de contraseña
  4. Escribir: "password123"

Esperado:
  - El texto aparece en los inputs
  - Los caracteres de contraseña aparecen como puntos
  - El botón está habilitado
```

**Resultado:** ✅ / ❌

---

### TEST 3: Validación de Campos Vacíos
```
Acciones:
  1. Dejar ambos campos vacíos
  2. Click en "Iniciar sesión"

Esperado:
  - El navegador previene el submit (validación HTML)
  - O se muestra error "Campo requerido"
```

**Resultado:** ✅ / ❌

---

### TEST 4: Login Exitoso
```
Acciones:
  1. Correo: admin@example.com
  2. Contraseña: Admin123!
  3. Click "Iniciar sesión"
  4. Esperar 2 segundos

Esperado:
  - Se muestra "Iniciando sesión..." en botón
  - Se redirige a /dashboard
  - En DevTools → localStorage ves:
    ✓ localStorage.token = (JWT token)
    ✓ localStorage.usuario = {id, nombre, correo}
```

**Resultado:** ✅ / ❌

---

### TEST 5: Login Fallido - Usuario No Existe
```
Acciones:
  1. Correo: noexiste@example.com
  2. Contraseña: password123
  3. Click "Iniciar sesión"

Esperado:
  - Se muestra error: "Credenciales inválidas"
  - No se redirige
  - Los campos quedan llenos
  - localStorage está vacío
```

**Resultado:** ✅ / ❌

---

### TEST 6: Login Fallido - Contraseña Incorrecta
```
Acciones:
  1. Correo: admin@example.com
  2. Contraseña: contraseñaWrong
  3. Click "Iniciar sesión"

Esperado:
  - Se muestra error: "Credenciales inválidas"
  - No se redirige
  - localStorage está vacío
```

**Resultado:** ✅ / ❌

---

### TEST 7: Dashboard Protegido
```
Acciones sin login:
  1. Ir a http://localhost:3000/dashboard (SIN token)
  2. Esperar 1 segundo

Esperado:
  - Se redirige a /login
  - localStorage está vacío
```

**Resultado:** ✅ / ❌

---

### TEST 8: Dashboard con Token
```
Acciones:
  1. Completar Test 4 (login exitoso)
  2. Estar en /dashboard
  3. Recargar la página (F5)

Esperado:
  - El contenido del dashboard se carga
  - Se ve "¡Bienvenido, [nombre]!"
  - Se ve el correo del usuario
  - El botón "Cerrar sesión" está visible
```

**Resultado:** ✅ / ❌

---

### TEST 9: Logout
```
Acciones:
  1. Estar en /dashboard (con token)
  2. Click en "Cerrar sesión"

Esperado:
  - localStorage se vacía
  - Se redirige a /login
  - No puedes volver a /dashboard sin login
```

**Resultado:** ✅ / ❌

---

### TEST 10: Links de Navegación
```
Acciones:
  1. Ir a /login
  2. Click en "¿Olvidaste tu contraseña?"

Esperado:
  - Se va a /forgot-password (o muestra 404)

Acciones:
  1. Ir a /login
  2. Click en "Regístrate aquí"

Esperado:
  - Se va a /register (o muestra 404)
```

**Resultado:** ✅ / ❌

---

## 🔍 Debug con DevTools

### Verificar Token
```javascript
// En la consola del navegador (F12 → Console)

// Ver token
localStorage.getItem('token')
// Output: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

// Ver usuario
JSON.parse(localStorage.getItem('usuario') || '{}')
// Output: {id: 1, nombre: "Admin", correo: "admin@example.com"}

// Limpiar todo
localStorage.clear()
```

### Verificar Network
```
1. Abre DevTools (F12)
2. Ir a pestaña Network
3. En la página de login, llena el formulario
4. Click en "Iniciar sesión"
5. Busca la petición con nombre "login"
6. Verifica:
   ✓ Método: POST
   ✓ URL: /api/auth/login
   ✓ Status: 200 (éxito) o 400/401 (error)
   ✓ Request body: {correo: "...", contraseña: "..."}
   ✓ Response: {success: true, data: {token: "..."}}
```

### Verificar Consola
```javascript
// Los logs del componente deberían mostrar:
// "Enviando petición a /api/auth/login"
// "Respuesta recibida: {success: true}"
// "Token guardado en localStorage"
```

---

## 🐛 Troubleshooting

### Problema: El formulario no se muestra
**Solución:**
```
1. Abre DevTools (F12 → Console)
2. Busca errores en rojo
3. Verifica que Next.js está compilado sin errores
4. Intenta: npm run build
```

### Problema: El login no funciona
**Pasos a seguir:**
```
1. Verifica que el backend está corriendo
2. Va a Network tab y verifica la respuesta
3. Si Status 404: El endpoint no existe
4. Si Status 500: Error en el servidor (ve logs del terminal)
5. Si Status 401: Credenciales incorrectas
6. Si Status 400: Error de validación
```

### Problema: No se redirige a dashboard
**Pasos a seguir:**
```
1. Abre DevTools → Console
2. Busca errores
3. Verifica que localStorage.token existe
4. Verifica que router.push() se ejecutó
5. Manualmente ve a /dashboard para probar
```

### Problema: El dashboard está en blanco
**Pasos a seguir:**
```
1. Abre DevTools → Console
2. Busca errores
3. Verifica localStorage.token y localStorage.usuario
4. Si localStorage está vacío pero estás en /dashboard:
   - El logout se ejecutó pero no se redirigió
   - Ve manualmente a /login
```

### Problema: "localhost:3000 rechazó la conexión"
**Solución:**
```
1. Verifica que npm run dev está ejecutándose
2. Usa: npm run dev (en la carpeta del proyecto)
3. Espera que diga "ready - started server on ..."
4. Intenta otra vez
```

---

## 📊 Checklist de Validación

- [ ] Login page se renderiza correctamente
- [ ] Puedo escribir en los inputs
- [ ] Validación de campos vacíos funciona
- [ ] Login exitoso con credenciales válidas
- [ ] Token se guarda en localStorage
- [ ] Se redirige a /dashboard
- [ ] Dashboard muestra info del usuario
- [ ] Login fallido muestra error
- [ ] Logout borra localStorage
- [ ] Logout redirige a login
- [ ] Dashboard protegido (sin token = redirige a login)
- [ ] Hook useAuth funciona en otros componentes
- [ ] Token se envía en headers de peticiones
- [ ] Responsive en mobile
- [ ] Errores se muestran con estilo

---

## 🔐 Pruebas de Seguridad

### ✅ XSS Prevention
```javascript
// Intenta inyectar HTML
Correo: admin@example.com
Contraseña: <script>alert('xss')</script>

Esperado:
- El script NO se ejecuta
- Se muestra el texto entre comillas en el error
```

### ✅ CSRF Prevention
```
El token JWT en headers previene CSRF
(Se valida automáticamente en el backend)
```

### ✅ Brute Force
```
Intenta hacer login 10 veces con contraseña incorrecta
Nota: Sin rate limiting, debería permitir todos
(Rate limiting es para implementar después)
```

---

## 📈 Benchmark

Tiempo promedio de login:
```
Network latency: ~50ms
Backend processing: ~150ms
Redirect time: ~100ms
Total: ~300ms (0.3 segundos)
```

Esperado: Debería ser < 1 segundo

---

## 📝 Test Report

```markdown
Fecha: ___________
Navegador: _________ v__
Sistema: __________

Tests Manuales: __ / 10 ✅
Tests Automáticos: __ / 10 ✅
Bugs encontrados: __

Notas:
_________________________________
_________________________________
```

---

## 🎯 Próximos Tests

Cuando tengas implementado:
- [ ] Página de registro
- [ ] Página de perfil
- [ ] Refresh tokens
- [ ] Email verification

Ejecuta los tests de integration...

---

## 💡 Tips

**Para simular diferentes escenarios:**

```javascript
// Simular logout sin hacer click
localStorage.removeItem('token')
localStorage.removeItem('usuario')

// Simular token expirado
localStorage.setItem('token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid')

// Simular usuario modificado
localStorage.setItem('usuario', JSON.stringify({id: 999, nombre: 'Fake'}))
```

---

## 📞 Soporte

Si un test falla:

1. **Captura de pantalla** del error
2. **Console logs** (F12 → Console)
3. **Network tab** (F12 → Network → [filtrar por login request])
4. **Revisa** [LOGIN_GUIDE.md](LOGIN_GUIDE.md)

---

*¡Todos los tests pasados? Excelente, estás listo para producción! 🚀*
