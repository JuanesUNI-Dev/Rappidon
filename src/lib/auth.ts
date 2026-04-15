import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

/**
 * Interfaz para el payload del JWT
 */
export interface JWTPayload {
  id: number;
  correo: string;
  nombre: string;
}

/**
 * Interfaz para los datos del usuario
 */
export interface UserData {
  id: number;
  nombre: string;
  correo: string;
  contraseña?: string;
  createdAt?: Date;
}

/**
 * Encriptar contraseña con bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  } catch (error) {
    console.error('Error hashing password:', error);
    throw new Error('Failed to hash password');
  }
}

/**
 * Comparar contraseña con hash
 */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  try {
    const isMatch = await bcrypt.compare(password, hash);
    return isMatch;
  } catch (error) {
    console.error('Error comparing passwords:', error);
    throw new Error('Failed to compare passwords');
  }
}

/**
 * Generar JWT token
 */
export function generateJWT(user: JWTPayload): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined');
  }

  try {
    const token = jwt.sign(
      user as object,
      secret as jwt.Secret,
      { expiresIn: process.env.JWT_EXPIRE || '24h' } as jwt.SignOptions
    );
    return token;
  } catch (error) {
    console.error('Error generating JWT:', error);
    throw new Error('Failed to generate JWT');
  }
}

/**
 * Verificar y decodificar JWT token
 */
export function verifyJWT(token: string): JWTPayload | null {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as JWTPayload;
    return decoded;
  } catch (error) {
    console.error('Error verifying JWT:', error);
    return null;
  }
}

/**
 * Extraer token del header Authorization
 */
export function extractTokenFromHeader(authHeader?: string): string | null {
  if (!authHeader) return null;

  const parts = authHeader.split(' ');
  if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
    return parts[1];
  }

  return null;
}
