/**
 * Ejemplo de endpoint protegido
 * POST /api/user/profile
 * 
 * Requiere autenticación (token JWT en header)
 */

import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/middleware/auth';
import { queryOne } from '@/lib/db';
import { User } from '@/types/auth';

async function handler(request: NextRequest, userId: number) {
  try {
    if (request.method === 'GET') {
      // Obtener perfil del usuario actual
      const user = await queryOne<User>(
        'SELECT id, nombre, correo, createdAt FROM usuarios WHERE id = ?',
        [userId]
      );

      if (!user) {
        return NextResponse.json(
          {
            success: false,
            message: 'Usuario no encontrado',
          },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          success: true,
          message: 'Perfil obtenido',
          data: user,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: 'Método no permitido',
      },
      { status: 405 }
    );
  } catch (error) {
    console.error('Profile error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Error al obtener perfil',
      },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
export const POST = withAuth(handler);
