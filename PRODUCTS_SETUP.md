# 🚀 Setup - Módulo de Catálogo de Productos

## Resumen de lo Implementado

Se ha construido un módulo completo de catálogo de productos con los siguientes componentes:

### ✅ Archivos Creados

1. **src/types/products.ts** (44 líneas)
   - Tipos TypeScript: `Product`, `CreateProductRequest`, `ProductResponse`, `ProductsListResponse`
   - Tipos sincronizados con la estructura de base de datos

2. **src/lib/validators.ts** (ACTUALIZADO)
   - Agregados validadores para productos: `validateProductInput()`
   - Validaciones: nombre (3+ caracteres), precio (>0), descripción (5+ caracteres), URL imagen

3. **src/app/api/products/route.ts** (112 líneas)
   - Endpoint GET: Lista productos con paginación
   - Endpoint POST: Crea nuevos productos
   - Manejo completo de errores
   - Validación de entrada

4. **sql/create_products_table.sql**
   - Script SQL para crear tabla con índices
   - Compatible con MySQL 5.7+

5. **PRODUCTS_API.md**
   - Documentación completa de endpoints
   - Ejemplos de solicitudes cURL
   - Respuestas esperadas
   - Guía de troubleshooting

6. **api_products.rest**
   - Archivo REST para testing en VS Code
   - 12+ ejemplos listos para usar
   - Pruebas de validación incluidas

---

## 📋 Pasos de Configuración

### PASO 1: Crear la tabla en MySQL

Ejecuta el script SQL en tu base de datos:

```bash
# Opción A: Desde terminal
mysql -u root -p rappidon < sql/create_products_table.sql

# Opción B: Manualmente en MySQL CLI
mysql -u root -p
USE rappidon;
SOURCE sql/create_products_table.sql;

# Opción C: Desde cliente MySQL (Workbench, DBeaver, phpMyAdmin)
# Copia y pega el contenido de sql/create_products_table.sql
```

**Verificar que se creó:**

```sql
USE rappidon;
DESCRIBE products;  -- Debería mostrar las 7 columnas
SHOW TABLES;        -- Debería listar: usuarios, products
```

### PASO 2: Verificar variables de entorno

Confirma que `.env.local` tiene estas variables (ya existentes):

```bash
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=jJuanes12.3,4
DB_NAME=rappidon
JWT_SECRET=rappidon_super_secret_jwt
```

### PASO 3: Iniciar el servidor

```bash
# Terminal en la carpeta raíz del proyecto
npm run dev
```

Debería ver:
```
> next dev
- ready started server on 0.0.0.0:3000, url: http://localhost:3000
```

### PASO 4: Testear los endpoints

**Opción A: Usando archivo .rest en VS Code**

1. Instala extensión: "REST Client" (Huachao Mao)
2. Abre archivo: `api_products.rest`
3. Haz click en "Send Request" encima de cada solicitud
4. Ver respuesta en el panel "Response"

**Opción B: Usando cURL en terminal**

```bash
# Listar productos (debe retornar lista vacía al inicio)
curl -X GET "http://localhost:3000/api/products"

# Crear un producto
curl -X POST "http://localhost:3000/api/products" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Hamburguesa Clásica",
    "precio": 12.50,
    "descripcion": "Hamburguesa con carne, lechuga, tomate y queso",
    "imagen_url": "https://example.com/hamburguesa.jpg"
  }'

# Listar productos nuevamente (debería mostrar el creado)
curl -X GET "http://localhost:3000/api/products"
```

**Opción C: Usando Postman**

1. Crea nueva request GET: `http://localhost:3000/api/products`
2. Crea nueva request POST: `http://localhost:3000/api/products`
3. En body (JSON): copia los ejemplos de PRODUCTS_API.md

---

## 🧪 Casos de Test Recomendados

### Test 1: GET sin productos
```
Esperado: Lista vacía con total: 0
Endpoint: GET /api/products
```

### Test 2: POST - Crear primer producto
```
Esperado: Status 201, id generado, created_at
Endpoint: POST /api/products
Body: {nombre, precio, descripcion, imagen_url}
```

### Test 3: GET - Listar con el nuevo producto
```
Esperado: Lista con 1 producto
Endpoint: GET /api/products
```

### Test 4: POST - Validación (nombre faltante)
```
Esperado: Status 400, errores.nombre
Endpoint: POST /api/products
Body: {precio: 10, descripcion: "test"}
```

### Test 5: POST - Validación (precio inválido)
```
Esperado: Status 400, errores.precio
Endpoint: POST /api/products
Body: {nombre: "Test", precio: -5, descripcion: "test"}
```

### Test 6: GET - Paginación
```
Esperado: Máximo 5 productos
Endpoint: GET /api/products?limit=5&offset=0
```

---

## 📊 Estructura de Respuestas

### GET exitoso (200)
```json
{
  "success": true,
  "message": "Productos obtenidos correctamente",
  "data": [...],
  "total": 5
}
```

### POST exitoso (201)
```json
{
  "success": true,
  "message": "Producto creado exitosamente",
  "data": {
    "id": 1,
    "nombre": "...",
    "precio": 12.50,
    "descripcion": "...",
    "imagen_url": "...",
    "created_at": "2026-04-15T..."
  }
}
```

### Error de validación (400)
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

### Error de servidor (500)
```json
{
  "success": false,
  "message": "Error al crear el producto"
}
```

---

## 🔍 Verificación de Instalación

Ejecuta estos comandos para verificar que todo está correcto:

```bash
# 1. Verificar que los archivos existen
ls -la src/types/products.ts
ls -la src/app/api/products/route.ts
ls -la sql/create_products_table.sql

# 2. Verificar TypeScript compila
npm run build

# 3. Verificar tabla existe en MySQL
mysql -u root -p rappidon -e "SHOW TABLES;"

# 4. Iniciar en desarrollo
npm run dev
```

---

## ⚙️ Configuración Adicional (Opcional)

### Agregar índices para búsqueda

Si quieres búsqueda por nombre después, agregar a la tabla:

```sql
ALTER TABLE products ADD FULLTEXT INDEX ft_nombre_descripcion (nombre, descripcion);
```

### Agregar campo de categoría

Si necesitas categorizar productos:

```sql
ALTER TABLE products ADD COLUMN categoria VARCHAR(100);
```

### Agregar control de stock

```sql
ALTER TABLE products ADD COLUMN stock INT DEFAULT 0;
```

---

## 🚨 Troubleshooting Rápido

| Problema | Solución |
|----------|----------|
| Error: Table 'products' doesn't exist | Ejecutar script SQL de create_products_table.sql |
| Error: JSON.parse | Verificar header `Content-Type: application/json` en POST |
| Status 500 sin detalle | Revisar logs: `npm run dev` muestra errores en terminal |
| imagen_url null en DB | Es opcional, puede ser null |
| Conexión rechazada | Verificar MySQL esté corriendo, credenciales en .env.local |

---

## 📈 Próximos Pasos (Roadmap)

Después de confirmar que GET y POST funcionan:

1. **GET /api/products/:id** - Obtener producto específico
2. **PUT /api/products/:id** - Actualizar producto
3. **DELETE /api/products/:id** - Eliminar producto
4. **GET /api/products/search?q=pizza** - Búsqueda por nombre
5. **Filtrado** - Por precio, categoría, etc.
6. **Autenticación** - Requeri autenticación para crear/editar/borrar

---

## ✅ Checklist Final

- [ ] Tabla `products` creada en MySQL
- [ ] Server inicia con `npm run dev` sin errores
- [ ] GET /api/products retorna `{success: true, data: []}`
- [ ] POST /api/products crea producto exitosamente
- [ ] Validaciones funcionan (retornan 400 si hay errores)
- [ ] Datos se persisten en base de datos
- [ ] Archivo PRODUCTS_API.md leído y entendido
- [ ] Archivo api_products.rest funciona con REST Client

---

## 📞 Referencia Rápida

**Endpoints implementados:**
- `GET /api/products` - Listar con paginación
- `POST /api/products` - Crear producto

**Archivos clave:**
- Tipos: `src/types/products.ts`
- Lógica: `src/app/api/products/route.ts`
- Validadores: `src/lib/validators.ts`
- SQL: `sql/create_products_table.sql`
- Docs: `PRODUCTS_API.md`
- Tests: `api_products.rest`

**Variables de ambiente necesarias:**
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`

---

**Estado:** ✅ Implementación completada y lista para testing

Ejecuta `npm run dev` y comienza a testear con el archivo `api_products.rest`
