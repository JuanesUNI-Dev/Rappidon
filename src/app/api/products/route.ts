import { NextRequest, NextResponse } from 'next/server';
import { query, queryInsert } from '@/lib/db';
import { validateProductInput } from '@/lib/validators';
import { Product, ProductResponse, ProductsListResponse, CreateProductRequest } from '@/types/products';

/**
 * GET /api/products
 * Listar todos los productos
 */
export async function GET(request: NextRequest) {
  try {
    // Obtener parámetros de query para paginación (opcional)
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    // Validar límites razonables
    const finalLimit = Math.min(limit, 100); // Máximo 100 productos por request
    const finalOffset = Math.max(offset, 0);

    // Obtener total de productos
    const countResult = await query<{ total: number }>(
      'SELECT COUNT(*) as total FROM products'
    );
    const total = countResult[0]?.total || 0;

    // Obtener productos con paginación
    const products = await query<Product>(
      'SELECT id, nombre, precio, descripcion, imagen_url, created_at FROM products ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [finalLimit, finalOffset]
    );

    const response: ProductsListResponse = {
      success: true,
      message: 'Productos obtenidos correctamente',
      data: products || [],
      total,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('Error fetching products:', error);

    const response: ProductResponse = {
      success: false,
      message: 'Error al obtener los productos',
    };

    return NextResponse.json(response, { status: 500 });
  }
}

/**
 * POST /api/products
 * Crear un nuevo producto
 */
export async function POST(request: NextRequest) {
  try {
    // Parsear el body
    const body: CreateProductRequest = await request.json();
    const { nombre, precio, descripcion, imagen_url } = body;

    // Validar entrada
    const validationErrors = validateProductInput(
      nombre || '',
      precio,
      descripcion || '',
      imagen_url
    );

    if (validationErrors) {
      const response: ProductResponse = {
        success: false,
        message: 'Validación fallida',
        errors: validationErrors as Record<string, string>,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Insertar producto en base de datos
    const productId = await queryInsert(
      'INSERT INTO products (nombre, precio, descripcion, imagen_url) VALUES (?, ?, ?, ?)',
      [nombre, precio, descripcion, imagen_url || null]
    );

    // Obtener el producto creado
    const newProduct = await query<Product>(
      'SELECT id, nombre, precio, descripcion, imagen_url, created_at FROM products WHERE id = ?',
      [productId]
    );

    const response: ProductResponse = {
      success: true,
      message: 'Producto creado exitosamente',
      data: newProduct[0] || {
        id: productId,
        nombre,
        precio,
        descripcion,
        imagen_url,
      },
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);

    const response: ProductResponse = {
      success: false,
      message: 'Error al crear el producto',
    };

    return NextResponse.json(response, { status: 500 });
  }
}
