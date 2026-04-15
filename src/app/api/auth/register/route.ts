import { NextRequest, NextResponse } from 'next/server';
import { queryOne, queryInsert } from '@/lib/db';
import { hashPassword, generateJWT } from '@/lib/auth';
import { validateRegisterInput } from '@/lib/validators';
import { AuthResponse, User } from '@/types/auth';

/**
 * Obtener tipos del body
 */
interface RegisterBody {
  nombre?: string;
  correo?: string;
  contraseña?: string;
}

/**
 * POST /api/auth/register
 * Registrar nuevo usuario
 */
export async function POST(request: NextRequest) {
  try {
    // Parsear el body
    const body: RegisterBody = await request.json();
    const { nombre, correo, contraseña } = body;

    // Validar entrada
    const validationErrors = validateRegisterInput(nombre || '', correo || '', contraseña || '');
    if (validationErrors) {
      const response: AuthResponse = {
        success: false,
        message: 'Validación fallida',
        errors: validationErrors as Record<string, string>,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Verificar si el usuario ya existe
    const existingUser = await queryOne<User>(
      'SELECT id, nombre, correo FROM usuarios WHERE correo = ?',
      [correo]
    );

    if (existingUser) {
      const response: AuthResponse = {
        success: false,
        message: 'El email ya está registrado',
        errors: { correo: 'Este email ya está en uso' },
      };
      return NextResponse.json(response, { status: 409 });
    }

    // Encriptar contraseña
    const hashedPassword = await hashPassword(contraseña || '');

    // Insertar usuario en base de datos
    const userId = await queryInsert(
      'INSERT INTO usuarios (nombre, correo, contraseña) VALUES (?, ?, ?)',
      [nombre, correo, hashedPassword]
    );

    // Generar JWT
    const token = generateJWT({
      id: userId,
      correo: correo || '',
      nombre: nombre || '',
    });

    const response: AuthResponse = {
      success: true,
      message: 'Usuario registrado exitosamente',
      data: {
        id: userId,
        nombre,
        correo,
        token,
      },
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Register error:', error);

    const errorMessage = error instanceof Error ? error.message : 'Error en el registro';
    const response: AuthResponse = {
      success: false,
      message: errorMessage,
    };

    return NextResponse.json(response, { status: 500 });
  }
}

/**
 * Script SQL para crear la tabla de usuarios
 *
 * CREATE TABLE usuarios (
 *   id INT AUTO_INCREMENT PRIMARY KEY,
 *   nombre VARCHAR(255) NOT NULL,
 *   correo VARCHAR(255) NOT NULL UNIQUE,
 *   contraseña VARCHAR(255) NOT NULL,
 *   createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
 * );
 *
 * CREATE INDEX idx_correo ON usuarios(correo);
 */
