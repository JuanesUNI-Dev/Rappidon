/**
 * Tipos para API de productos
 */

// Tipos de base de datos
export interface Product {
  id: number;
  nombre: string;
  precio: number;
  descripcion: string;
  imagen_url?: string;
  created_at?: Date;
}

// Request types
export interface CreateProductRequest {
  nombre: string;
  precio: number;
  descripcion: string;
  imagen_url?: string;
}

// Response types
export interface ProductResponse {
  success: boolean;
  message: string;
  data?: Product | Product[];
  errors?: Record<string, string>;
}

// Tipo para respuesta de listado
export interface ProductsListResponse {
  success: boolean;
  message: string;
  data: Product[];
  total?: number;
}
