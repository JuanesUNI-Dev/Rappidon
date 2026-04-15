import { NextRequest, NextResponse } from 'next/server';
import { query, queryInsert } from '@/lib/db';

/**
 * Interfaz para la solicitud de crear pedido
 */
interface CreateOrderRequest {
  productos: {
    product_id: number;
    cantidad: number;
  }[];
}

/**
 * Interfaz para la respuesta del API
 */
interface OrderResponse {
  success: boolean;
  message: string;
  order_id?: number;
  total?: number;
  errors?: Record<string, string>;
}

/**
 * POST /api/orders
 * Crear un nuevo pedido
 */
export async function POST(request: NextRequest) {
  try {
    // Obtener user_id del header (por ahora, asumimos que viene en el body o header)
    // En producción, usar JWT middleware
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, message: 'No autorizado' }, { status: 401 });
    }

    // Por simplicidad, asumir user_id viene en el body (debería venir del token)
    const body: CreateOrderRequest & { user_id?: number } = await request.json();
    const { productos, user_id } = body;

    if (!user_id || !productos || !Array.isArray(productos) || productos.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Datos inválidos: se requiere user_id y productos'
      }, { status: 400 });
    }

    // Verificar que el usuario existe
    const userCheck = await query('SELECT id FROM usuarios WHERE id = ?', [user_id]);
    if (userCheck.length === 0) {
      return NextResponse.json({ success: false, message: 'Usuario no encontrado' }, { status: 400 });
    }

    // Obtener información de productos y verificar que existen
    const productIds = productos.map(p => p.product_id);
    const placeholders = productIds.map(() => '?').join(',');
    const productsData = await query<{ id: number; precio: number; nombre: string }>(
      `SELECT id, precio, nombre FROM products WHERE id IN (${placeholders})`,
      productIds
    );

    // Verificar que todos los productos existen
    if (productsData.length !== productIds.length) {
      return NextResponse.json({
        success: false,
        message: 'Uno o más productos no existen'
      }, { status: 400 });
    }

    // Crear mapa de productos para fácil acceso
    const productsMap = new Map(productsData.map(p => [p.id, p]));

    // Calcular el total del pedido
    let total = 0;
    const orderItems: { product_id: number; cantidad: number; precio_unitario: number }[] = [];

    for (const producto of productos) {
      const productData = productsMap.get(producto.product_id);
      if (!productData) continue;

      const subtotal = productData.precio * producto.cantidad;
      total += subtotal;

      orderItems.push({
        product_id: producto.product_id,
        cantidad: producto.cantidad,
        precio_unitario: productData.precio,
      });
    }

    // Crear el pedido en la tabla orders
    const orderId = await queryInsert(
      'INSERT INTO orders (user_id, total) VALUES (?, ?)',
      [user_id, total]
    );

    // Insertar los items del pedido
    for (const item of orderItems) {
      await queryInsert(
        'INSERT INTO order_items (order_id, product_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.cantidad, item.precio_unitario]
      );
    }

    // Respuesta exitosa
    const response: OrderResponse = {
      success: true,
      message: 'Pedido creado exitosamente',
      order_id: orderId,
      total: total,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);

    const response: OrderResponse = {
      success: false,
      message: 'Error al crear el pedido',
    };

    return NextResponse.json(response, { status: 500 });
  }
}