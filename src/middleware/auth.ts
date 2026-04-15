import { NextRequest, NextResponse } from 'next/server';
import { verifyJWTEdge } from '@/lib/jwt-edge';

/**
 * Middleware para verificar autenticación en rutas protegidas
 * 
 * Usa `jose` (Edge-compatible) en vez de `jsonwebtoken` + `bcrypt`
 * porque el middleware de Next.js corre en Edge Runtime.
 * 
 * Uso en route.ts:
 * 
 * import { withAuth } from '@/middleware/auth';
 * 
 * async function handler(request: NextRequest) {
 *   // Tu código aquí
 * }
 * 
 * export const POST = withAuth(handler);
 */

export function withAuth(
  handler: (request: NextRequest, userId: number) => Promise<NextResponse>
) {
  return async (request: NextRequest) => {
    try {
      // Obtener el token del header Authorization
      const authHeader = request.headers.get('Authorization');

      if (!authHeader) {
        return NextResponse.json(
          {
            success: false,
            message: 'No autorizado. Token requerido',
          },
          { status: 401 }
        );
      }

      // Extraer el token
      const parts = authHeader.split(' ');
      if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return NextResponse.json(
          {
            success: false,
            message: 'Formato de token inválido',
          },
          { status: 401 }
        );
      }

      const token = parts[1];

      // Verificar el token (async con jose)
      const decoded = await verifyJWTEdge(token);

      if (!decoded) {
        return NextResponse.json(
          {
            success: false,
            message: 'Token inválido o expirado',
          },
          { status: 401 }
        );
      }

      // Pasar el usuario al handler
      return handler(request, decoded.id);
    } catch (error) {
      console.error('Auth middleware error:', error);
      return NextResponse.json(
        {
          success: false,
          message: 'Error en autenticación',
        },
        { status: 500 }
      );
    }
  };
}

/**
 * Hook de middleware para Next.js (middleware.ts en raíz)
 */

export function createAuthMiddleware(protectedRoutes: string[]) {
  return async (request: NextRequest) => {
    const pathname = request.nextUrl.pathname;

    // Verificar si la ruta requiere autenticación
    const isProtected = protectedRoutes.some(route =>
      pathname.startsWith(route)
    );

    if (!isProtected) {
      return NextResponse.next();
    }

    // Obtener el token
    const authHeader = request.headers.get('Authorization');

    if (!authHeader) {
      return NextResponse.json(
        {
          success: false,
          message: 'No autorizado',
        },
        { status: 401 }
      );
    }

    // Extraer y verificar el token (async con jose)
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return NextResponse.json(
        {
          success: false,
          message: 'Formato de token inválido',
        },
        { status: 401 }
      );
    }

    const token = parts[1];
    const decoded = await verifyJWTEdge(token);

    if (!decoded) {
      return NextResponse.json(
        {
          success: false,
          message: 'Token inválido o expirado',
        },
        { status: 401 }
      );
    }

    return NextResponse.next();
  };
}
