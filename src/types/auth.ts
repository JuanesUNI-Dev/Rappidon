/**
 * Tipos para API de autenticación
 */

// Request types
export interface RegisterRequest {
  nombre: string;
  correo: string;
  contraseña: string;
}

export interface LoginRequest {
  correo: string;
  contraseña: string;
}

// Response types
export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    id?: number;
    nombre?: string;
    correo?: string;
    token?: string;
  };
  errors?: Record<string, string>;
}

export interface User {
  id: number;
  nombre: string;
  correo: string;
  createdAt?: Date;
}
