# Módulo de Catálogo de Productos - Documentación

## 📋 Descripción General

Este módulo proporciona una API para gestionar el catálogo de productos de Rappidon. Incluye endpoints para:
- **Listar productos** (GET /api/products)
- **Crear productos** (POST /api/products)

## 🗄️ Estructura de Base de Datos

### Tabla: `products`

```sql
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  descripcion TEXT NOT NULL,
  imagen_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_nombre (nombre),
  INDEX idx_created_at (created_at)
);
```

**Campos:**
- `id`: Identificador único (entero, auto-incrementado)
- `nombre`: Nombre del producto (máximo 255 caracteres)
- `precio`: Precio decimal (hasta 10 dígitos, 2 decimales)
- `descripcion`: Descripción detallada (texto)
- `imagen_url`: URL de la imagen (opcional)
- `created_at`: Fecha de creación (automática)
- `updated_at`: Fecha última actualización (automática)

## 🔌 Endpoints

### 1. GET /api/products - Listar Productos

**Descripción:** Obtiene la lista de todos los productos con paginación.

**Parámetros de Query (opcionales):**
- `limit`: Número máximo de productos a retornar (default: 50, máximo: 100)
- `offset`: Número de productos a saltar (default: 0)

**Ejemplo de solicitud:**

```bash
# Sin parámetros (retorna primeros 50 productos)
curl -X GET "http://localhost:3000/api/products"

# Con paginación
curl -X GET "http://localhost:3000/api/products?limit=10&offset=0"
```

**Respuesta exitosa (200):**

```json
{
  "success": true,
  "message": "Productos obtenidos correctamente",
  "data": [
    {
      "id": 1,
      "nombre": "Hamburguesa Clásica",
      "precio": 12.50,
      "descripcion": "Hamburguesa con carne, lechuga, tomate y queso",
      "imagen_url": "https://example.com/hamburguesa.jpg",
      "created_at": "2026-04-15T10:30:00.000Z"
    },
    {
      "id": 2,
      "nombre": "Pizza Margherita",
      "precio": 15.99,
      "descripcion": "Pizza tradicional italiana con tomate y mozzarella",
      "imagen_url": "https://example.com/pizza.jpg",
      "created_at": "2026-04-15T11:00:00.000Z"
    }
  ],
  "total": 2
}
```

**Respuesta de error (500):**

```json
{
  "success": false,
  "message": "Error al obtener los productos"
}
```

---

### 2. POST /api/products - Crear Producto

**Descripción:** Crea un nuevo producto en la base de datos.

**Headers requeridos:**
```
Content-Type: application/json
```

**Body de solicitud:**

```json
{
  "nombre": "Ensalada César",
  "precio": 8.50,
  "descripcion": "Ensalada fresca con lechuga romana, croutons y queso parmesano",
  "imagen_url": "https://example.com/ensalada.jpg"
}
```

**Validaciones:**
- `nombre`: Mínimo 3 caracteres
- `precio`: Número mayor a 0
- `descripcion`: Mínimo 5 caracteres
- `imagen_url`: (Opcional) Debe ser una URL válida (http:// o https://)

**Ejemplo de solicitud con cURL:**

```bash
curl -X POST "http://localhost:3000/api/products" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Ensalada César",
    "precio": 8.50,
    "descripcion": "Ensalada fresca con lechuga romana, croutons y queso parmesano",
    "imagen_url": "https://example.com/ensalada.jpg"
  }'
```

**Respuesta exitosa (201):**

```json
{
  "success": true,
  "message": "Producto creado exitosamente",
  "data": {
    "id": 3,
    "nombre": "Ensalada César",
    "precio": 8.50,
    "descripcion": "Ensalada fresca con lechuga romana, croutons y queso parmesano",
    "imagen_url": "https://example.com/ensalada.jpg",
    "created_at": "2026-04-15T12:15:00.000Z"
  }
}
```

**Respuesta con errores de validación (400):**

```json
{
  "success": false,
  "message": "Validación fallida",
  "errors": {
    "nombre": "El nombre debe tener al menos 3 caracteres",
    "precio": "El precio debe ser un número mayor a 0"
  }
}
```

**Respuesta de error (500):**

```json
{
  "success": false,
  "message": "Error al crear el producto"
}
```

---

## 📁 Archivos Creados

- **src/types/products.ts**: Definiciones de tipos TypeScript
- **src/lib/validators.ts**: Validadores para campos de productos (actualizado)
- **src/app/api/products/route.ts**: Endpoints GET y POST
- **sql/create_products_table.sql**: Script SQL para crear tabla

---

## ✅ Checklist de Implementación

- [x] Tabla `products` creada en MySQL
- [x] Endpoint GET /api/products implementado
- [x] Endpoint POST /api/products implementado
- [x] Validación de entrada completa
- [x] Tipos TypeScript definidos
- [x] Manejo de errores implementado
- [x] Documentación completa

---

## 🧪 Testing Manual

### 1. Crear un producto

```bash
curl -X POST "http://localhost:3000/api/products" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Combo Hamburguesa y Papas",
    "precio": 18.99,
    "descripcion": "Hamburguesa premium con papas fritas doradas y bebida incluida",
    "imagen_url": "https://example.com/combo.jpg"
  }'
```

### 2. Listar productos

```bash
curl -X GET "http://localhost:3000/api/products"
```

### 3. Listar con paginación

```bash
curl -X GET "http://localhost:3000/api/products?limit=5&offset=0"
```

### 4. Testear validación (faltará nombre)

```bash
curl -X POST "http://localhost:3000/api/products" \
  -H "Content-Type: application/json" \
  -d '{
    "precio": 10,
    "descripcion": "Producto sin nombre"
  }'
```

---

## 🔧 Configuración Requerida

### 1. Crear la tabla en MySQL

Ejecuta el script SQL en tu base de datos:

```bash
mysql -u root -p rappidon < sql/create_products_table.sql
```

O manualmente en MySQL:

```sql
USE rappidon;
SOURCE sql/create_products_table.sql;
```

### 2. Variables de entorno

El módulo usa las variables existentes en `.env.local`:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=jJuanes12.3,4
DB_NAME=rappidon
```

### 3. Iniciar el servidor

```bash
npm run dev
```

Visita: `http://localhost:3000/api/products`

---

## 📈 Próximas Mejoras (Roadmap)

- [ ] Endpoint GET /api/products/:id para obtener producto específico
- [ ] Endpoint PUT /api/products/:id para actualizar producto
- [ ] Endpoint DELETE /api/products/:id para eliminar producto
- [ ] Filtrado por nombre, rango de precio
- [ ] Autenticación requerida para crear/editar/eliminar
- [ ] Soft deletes (deleted_at timestamp)
- [ ] Categorías de productos
- [ ] Stock management

---

## 🐛 Troubleshooting

**Error: "Table 'rappidon.products' doesn't exist"**
- Solución: Ejecutar el script SQL en create_products_table.sql

**Error: "JSON.parse error"**
- Verificar que la solicitud POST tenga header `Content-Type: application/json`
- Verificar que el body sea JSON válido

**Error: Conexión a base de datos**
- Verificar que MySQL esté corriendo
- Verificar credenciales en .env.local

---

## 📞 Referencia de Errores

| Status | Mensaje | Causa |
|--------|---------|-------|
| 200 | Productos obtenidos correctamente | GET exitoso |
| 201 | Producto creado exitosamente | POST exitoso |
| 400 | Validación fallida | Campos inválidos |
| 500 | Error al obtener/crear productos | Error de servidor/BD |
