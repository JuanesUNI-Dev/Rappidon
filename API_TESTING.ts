/**
 * COLECCIÓN DE PRUEBAS - POSTMAN / Insomnia
 * 
 * Importa estas requests en Postman o Insomnia
 * Reemplaza {{BASE_URL}} con http://localhost:3000
 */

// ============================================
// REGISTER - POST /api/auth/register
// ============================================

/*
POST {{BASE_URL}}/api/auth/register
Content-Type: application/json

{
  "nombre": "Juan Pérez García",
  "correo": "juan.perez@example.com",
  "contraseña": "MiContraseña123"
}

RESPONSE (201):
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "id": 1,
    "nombre": "Juan Pérez García",
    "correo": "juan.perez@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
*/

// ============================================
// LOGIN - POST /api/auth/login
// ============================================

/*
POST {{BASE_URL}}/api/auth/login
Content-Type: application/json

{
  "correo": "juan.perez@example.com",
  "contraseña": "MiContraseña123"
}

RESPONSE (200):
{
  "success": true,
  "message": "Autenticación exitosa",
  "data": {
    "id": 1,
    "nombre": "Juan Pérez García",
    "correo": "juan.perez@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
*/

// ============================================
// TEST CASES - VALIDACIONES
// ============================================

/*

TEST 1: Registro con email inválido
POST {{BASE_URL}}/api/auth/register
Content-Type: application/json

{
  "nombre": "Juan",
  "correo": "email-invalido",
  "contraseña": "MiContraseña123"
}

RESPONSE (400):
{
  "success": false,
  "message": "Validación fallida",
  "errors": {
    "correo": "Email inválido"
  }
}

---

TEST 2: Registro con contraseña corta
POST {{BASE_URL}}/api/auth/register
Content-Type: application/json

{
  "nombre": "Juan",
  "correo": "juan@example.com",
  "contraseña": "123"
}

RESPONSE (400):
{
  "success": false,
  "message": "Validación fallida",
  "errors": {
    "contraseña": "La contraseña debe tener al menos 6 caracteres"
  }
}

---

TEST 3: Registro con nombre corto
POST {{BASE_URL}}/api/auth/register
Content-Type: application/json

{
  "nombre": "J",
  "correo": "juan@example.com",
  "contraseña": "MiContraseña123"
}

RESPONSE (400):
{
  "success": false,
  "message": "Validación fallida",
  "errors": {
    "nombre": "El nombre debe tener al menos 2 caracteres"
  }
}

---

TEST 4: Registro con email duplicado
POST {{BASE_URL}}/api/auth/register
Content-Type: application/json

{
  "nombre": "Otro Usuario",
  "correo": "juan.perez@example.com",
  "contraseña": "MiContraseña123"
}

RESPONSE (409):
{
  "success": false,
  "message": "El email ya está registrado",
  "errors": {
    "correo": "Este email ya está en uso"
  }
}

---

TEST 5: Login con credenciales incorrectas
POST {{BASE_URL}}/api/auth/login
Content-Type: application/json

{
  "correo": "juan.perez@example.com",
  "contraseña": "ContraseñaIncorrecta"
}

RESPONSE (401):
{
  "success": false,
  "message": "Credenciales inválidas",
  "errors": {
    "contraseña": "Contraseña incorrecta"
  }
}

---

TEST 6: Login con usuario no existente
POST {{BASE_URL}}/api/auth/login
Content-Type: application/json

{
  "correo": "noexiste@example.com",
  "contraseña": "MiContraseña123"
}

RESPONSE (401):
{
  "success": false,
  "message": "Credenciales inválidas",
  "errors": {
    "correo": "Usuario no encontrado"
  }
}

*/

// ============================================
// CURL EXAMPLES
// ============================================

/*

REGISTRO CON CURL:
---

curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez García",
    "correo": "juan.perez@example.com",
    "contraseña": "MiContraseña123"
  }'


LOGIN CON CURL:
---

curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo": "juan.perez@example.com",
    "contraseña": "MiContraseña123"
  }'


USAR TOKEN EN REQUEST:
---

TOKEN="tu_token_jwt_aqui"

curl -X GET http://localhost:3000/api/user/profile \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

*/

// ============================================
// POSTMAN COLLECTION JSON
// ============================================

/*
{
  "info": {
    "_postman_id": "rappidon-auth",
    "name": "Rappidon Auth",
    "description": "API de Autenticación - Registro y Login",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Register",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json",
            "type": "text"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\\n  \"nombre\": \"Juan Pérez García\",\\n  \"correo\": \"juan.perez@example.com\",\\n  \"contraseña\": \"MiContraseña123\"\\n}"
        },
        "url": {
          "raw": "{{BASE_URL}}/api/auth/register",
          "host": ["{{BASE_URL}}"],
          "path": ["api", "auth", "register"]
        }
      }
    },
    {
      "name": "Login",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json",
            "type": "text"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\\n  \"correo\": \"juan.perez@example.com\",\\n  \"contraseña\": \"MiContraseña123\"\\n}"
        },
        "url": {
          "raw": "{{BASE_URL}}/api/auth/login",
          "host": ["{{BASE_URL}}"],
          "path": ["api", "auth", "login"]
        }
      }
    }
  ],
  "variable": [
    {
      "key": "BASE_URL",
      "value": "http://localhost:3000",
      "type": "string"
    }
  ]
}
*/
