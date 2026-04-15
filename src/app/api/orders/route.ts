import { NextRequest, NextResponse } from 'next/server';
import { query, queryInsert } from '@/lib/db';
import { validateOrderInput } from '@/lib/validators';
import { Order, OrderItem, OrderResponse, CreateOrderRequest } from '@/types/orders';
import { withAuth } from '@/middleware/auth';

/**
 * POST /api/orders
 * Crear un nuevo pedido
 */
async function createOrder(request: NextRequest, userId: number) {
  try {
    // Parsear el body
    const body: CreateOrderRequest = await request.json();
    const { productos } = body;

    // Validar entrada (user_id viene del token JWT)
    const validationErrors = validateOrderInput(userId, productos);

    if (validationErrors) {
      const response: OrderResponse = {
        success: false,
        message: 'Validación fallida',
        errors: validationErrors as Record<string, string>,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // El usuario ya está verificado por el middleware JWT, no necesitamos verificar nuevamente
    // Obtener información de productos y verificar que existen
    const productIds = productos.map(p => p.product_id);
    const placeholders = productIds.map(() => '?').join(',');
    const productsData = await query<{ id: number; precio: number; nombre: string }>(
      `SELECT id, precio, nombre FROM products WHERE id IN (${placeholders})`,
      productIds
    );

    // Verificar que todos los productos existen
    if (productsData.length !== productIds.length) {
      const response: OrderResponse = {
        success: false,
        message: 'Uno o más productos no existen',
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Crear mapa de productos para fácil acceso
    const productsMap = new Map(productsData.map(p => [p.id, p]));

    // Calcular el total del pedido
    let total = 0;
    const orderItems: { product_id: number; cantidad: number; precio_unitario: number }[] = [];

    for (const producto of productos) {
      const productData = productsMap.get(producto.product_id);
      if (!productData) continue; // Esto no debería suceder por la verificación anterior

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
      [userId, total]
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

// Exportar el handler con autenticación
export const POST = withAuth(createOrder);