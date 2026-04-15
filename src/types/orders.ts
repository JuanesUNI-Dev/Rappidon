/**
 * Tipos para API de pedidos
 */

// Tipos de base de datos
export interface Order {
  id: number;
  user_id: number;
  total: number;
  created_at?: Date;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  cantidad: number;
  precio_unitario: number;
}

// Request types
export interface CreateOrderRequest {
  user_id: number;
  productos: {
    product_id: number;
    cantidad: number;
  }[];
}

// Response types
export interface OrderResponse {
  success: boolean;
  message: string;
  order_id?: number;
  total?: number;
  errors?: Record<string, string>;
}