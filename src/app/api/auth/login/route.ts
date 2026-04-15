import { NextRequest, NextResponse } from 'next/server';
import { queryOne } from '@/lib/db';
import { comparePassword, generateJWT } from '@/lib/auth';
import { validateLoginInput } from '@/lib/validators';
import { AuthResponse, User } from '@/types/auth';

/**
 * Obtener tipos del body
 */
interface LoginBody {
  correo?: string;
  contraseña?: string;
}

/**
 * User con contraseña para verificación
 */
interface UserWithPassword extends User {
  contraseña: string;
}

/**
 * POST /api/auth/login
 * Autenticar usuario y generar JWT
 */
export async function POST(request: NextRequest) {
  try {
    // Parsear el body
    const body: LoginBody = await request.json();
    const { correo, contraseña } = body;

    // Validar entrada
    const validationErrors = validateLoginInput(correo || '', contraseña || '');
    if (validationErrors) {
      const response: AuthResponse = {
        success: false,
        message: 'Validación fallida',
        errors: validationErrors as Record<string, string>,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Buscar usuario en base de datos
    const user = await queryOne<UserWithPassword>(
      'SELECT id, nombre, correo, contraseña FROM usuarios WHERE correo = ?',
      [correo]
    );

    if (!user) {
      const response: AuthResponse = {
        success: false,
        message: 'Credenciales inválidas',
        errors: { correo: 'Usuario no encontrado' },
      };
      return NextResponse.json(response, { status: 401 });
    }

    // Comparar contraseña
    const isPasswordValid = await comparePassword(contraseña || '', user.contraseña);

    if (!isPasswordValid) {
      const response: AuthResponse = {
        success: false,
        message: 'Credenciales inválidas',
        errors: { contraseña: 'Contraseña incorrecta' },
      };
      return NextResponse.json(response, { status: 401 });
    }

    // Generar JWT
    const token = generateJWT({
      id: user.id,
      correo: user.correo,
      nombre: user.nombre,
    });

    const response: AuthResponse = {
      success: true,
      message: 'Autenticación exitosa',
      data: {
        id: user.id,
        nombre: user.nombre,
        correo: user.correo,
        token,
      },
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('Login error:', error);

    const errorMessage = error instanceof Error ? error.message : 'Error en la autenticación';
    const response: AuthResponse = {
      success: false,
      message: errorMessage,
    };

    return NextResponse.json(response, { status: 500 });
  }
}
