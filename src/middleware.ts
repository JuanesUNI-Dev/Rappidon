/**
 * Middleware de Next.js para proteger rutas
 * 
 * Usar este archivo en la raíz del proyecto (src/middleware.ts)
 */

import { NextRequest, NextResponse } from 'next/server';
import { createAuthMiddleware } from '@/middleware/auth';

// Rutas que requieren autenticación
const PROTECTED_ROUTES = [
  '/api/user',
  '/api/profile',
  // '/api/orders', // Removido - usa autenticación JWT directa
  // Agrega más rutas según sea necesario
];

// Rutas públicas (no se requiere autenticación)
const PUBLIC_ROUTES = [
  '/api/auth/register',
  '/api/auth/login',
];

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Permitir rutas públicas sin autenticación
  if (PUBLIC_ROUTES.some(route => pathname === route)) {
    return NextResponse.next();
  }

  // Usar middleware de autenticación para rutas protegidas
  const authMiddleware = createAuthMiddleware(PROTECTED_ROUTES);
  return authMiddleware(request);
}

export const config = {
  matcher: ['/api/:path*'],
};
