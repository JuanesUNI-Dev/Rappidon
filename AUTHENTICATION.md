# Módulo de Autenticación - Rappidon

Documentación completa del módulo de autenticación (registro y login) para la aplicación Rappidon.

## 📋 Tabla de Contenidos

- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Endpoints](#api-endpoints)
- [Ejemplos de Uso](#ejemplos-de-uso)
- [Base de Datos](#base-de-datos)

## 🔧 Requisitos

- Node.js 18+
- Next.js 16+
- MySQL 8.0+
- npm o yarn

## 📦 Instalación

Las dependencias ya han sido instaladas:

```bash
npm install mysql2 bcrypt jsonwebtoken
npm install --save-dev @types/bcrypt @types/jsonwebtoken
```

## ⚙️ Configuración

### 1. Crear archivo `.env.local`

Copia el archivo `.env.local.example` a `.env.local` y actualiza los valores:

```bash
cp .env.local.example .env.local
```

Actualiza los valores según tu configuración:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_contraseña
DB_NAME=rappidon

# JWT Configuration
JWT_SECRET=tu_clave_super_secreta_de_32_caracteres_minimo_!!!
JWT_EXPIRE=24h

# Application
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 2. Crear Tabla en Base de Datos

Ejecuta el script SQL en tu base de datos MySQL:

```bash
# Opción 1: Usando mysql CLI
mysql -h localhost -u root -p rappidon < DATABASE_SCHEMA.sql

# Opción 2: Copiar y ejecutar en tu cliente MySQL favorito
# Ver contenido en DATABASE_SCHEMA.sql
```

O ejecuta manualmente:

```sql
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

## 📁 Estructura del Proyecto

```
src/
├── app/
│   └── api/
│       └── auth/
│           ├── register/
│           │   └── route.ts      # POST /api/auth/register
│           └── login/
│               └── route.ts      # POST /api/auth/login
├── lib/
│   ├── db.ts                     # Conexión y utilidades de base de datos
│   ├── auth.ts                   # Funciones de autenticación (JWT, bcrypt)
│   └── validators.ts             # Validadores de entrada
└── types/
    └── auth.ts                   # Tipos TypeScript para autenticación
```

## 🔌 API Endpoints

### POST `/api/auth/register`

Registrar un nuevo usuario.

**Request Body:**
```json
{
  "nombre": "Juan Pérez",
  "correo": "juan@example.com",
  "contraseña": "micontraseña123"
}
```

**Response (201 Created):**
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

**Response Error (400 - Validación):**
```json
{
  "success": false,
  "message": "Validación fallida",
  "errors": {
    "correo": "Email inválido",
    "contraseña": "La contraseña debe tener al menos 6 caracteres"
  }
}
```

**Response Error (409 - Email en uso):**
```json
{
  "success": false,
  "message": "El email ya está registrado",
  "errors": {
    "correo": "Este email ya está en uso"
  }
}
```

### POST `/api/auth/login`

Autenticar usuario y obtener token JWT.

**Request Body:**
```json
{
  "correo": "juan@example.com",
  "contraseña": "micontraseña123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Autenticación exitosa",
  "data": {
    "id": 1,
    "nombre": "Juan Pérez",
    "correo": "juan@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Response Error (401 - Credenciales inválidas):**
```json
{
  "success": false,
  "message": "Credenciales inválidas",
  "errors": {
    "correo": "Usuario no encontrado"
  }
}
```

## 📝 Ejemplos de Uso

### Registro - cURL

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "correo": "juan@example.com",
    "contraseña": "micontraseña123"
  }'
```

### Login - cURL

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo": "juan@example.com",
    "contraseña": "micontraseña123"
  }'
```

### Registro - JavaScript/Fetch

```javascript
async function register() {
  const response = await fetch('http://localhost:3000/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      nombre: 'Juan Pérez',
      correo: 'juan@example.com',
      contraseña: 'micontraseña123',
    }),
  });

  const data = await response.json();
  
  if (data.success) {
    console.log('Usuario registrado:', data.data);
    // Guardar token en localStorage
    localStorage.setItem('authToken', data.data.token);
  } else {
    console.error('Error:', data.errors);
  }
}
```

### Login - JavaScript/Fetch

```javascript
async function login() {
  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      correo: 'juan@example.com',
      contraseña: 'micontraseña123',
    }),
  });

  const data = await response.json();
  
  if (data.success) {
    console.log('Autenticación exitosa:', data.data);
    // Guardar token en localStorage
    localStorage.setItem('authToken', data.data.token);
  } else {
    console.error('Error:', data.errors);
  }
}
```

### Usar Token en Requests Posteriores

```javascript
const token = localStorage.getItem('authToken');

fetch('http://localhost:3000/api/user/profile', {
  headers: {
    'Authorization': `Bearer ${token}`,
  },
});
```

## 🗄️ Base de Datos

### Tabla `usuarios`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | INT | ID único del usuario (Primary Key) |
| nombre | VARCHAR(255) | Nombre completo del usuario |
| correo | VARCHAR(255) | Email del usuario (Unique) |
| contraseña | VARCHAR(255) | Contraseña encriptada con bcrypt |
| createdAt | TIMESTAMP | Fecha de creación |
| updatedAt | TIMESTAMP | Fecha de última actualización |

### Índices

- `idx_correo`: Índice en la columna `correo` para búsquedas rápidas.

## 🔐 Seguridad

### Buenas Prácticas Implementadas

1. **Encriptación de Contraseñas**: Utilizamos bcrypt con salt de 10 rondas
2. **JWT para Autenticación**: Tokens con expiración configurable
3. **Validación de Entrada**: Validadores en el servidor
4. **Variables de Entorno**: Credenciales sensibles en `.env.local`
5. **Manejo de Errores**: Respuestas seguras sin exponer detalles internos
6. **Índices en BD**: Para búsquedas óptimas

### Mejoras Futuras Sugeridas

1. Implementar refresh tokens
2. Rate limiting en endpoints de autenticación
3. Email de verificación para nuevos usuarios
4. Two-factor authentication (2FA)
5. Logging de intentos de login fallidos
6. CORS configuration
7. HTTPS en producción

## 🚀 Desarrollo

### Inicia el servidor de desarrollo

```bash
npm run dev
```

El servidor estará disponible en `http://localhost:3000`

### Prueba los endpoints

Puedes usar:
- **Postman**: Importa las requests desde el archivo de ejemplos
- **Thunder Client**: Extensión de VS Code para testing API
- **cURL**: Desde la terminal
- **Insomnia**: Cliente REST alternativo

## 📚 Variables de Entorno Explicadas

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| DB_HOST | Host del servidor MySQL | localhost |
| DB_PORT | Puerto de MySQL | 3306 |
| DB_USER | Usuario de base de datos | root |
| DB_PASSWORD | Contraseña de BD | contraseña |
| DB_NAME | Nombre de la base de datos | rappidon |
| JWT_SECRET | Clave secreta para firmar JWT (min 32 chars) | mi_clave_secreta_super_larga |
| JWT_EXPIRE | Tiempo de expiración del JWT | 24h |
| NODE_ENV | Entorno (development/production) | development |
| NEXT_PUBLIC_API_URL | URL base de la API (pública en cliente) | http://localhost:3000 |

## 🐛 Troubleshooting

### Error: "Failed to connect to database"

Verifica que:
- MySQL esté corriendo
- Las credenciales en `.env.local` sean correctas
- La base de datos exista

### Error: "JWT_SECRET is not defined"

Asegúrate de:
- Tener `JWT_SECRET` definido en `.env.local`
- Reiniciar el servidor de desarrollo después de cambiar variables

### Error: "Unique constraint failed on usuarios.correo"

El email ya existe en la base de datos. Usa otro email para el registro.

## 📖 Referencias

- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [Bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)
- [JWT.io](https://jwt.io)
- [MySQL2 Node.js](https://github.com/sidorares/node-mysql2)

