/**
 * JWT utilities compatible con Edge Runtime (para middleware de Next.js)
 * 
 * Usa la librería `jose` en vez de `jsonwebtoken` porque el middleware
 * de Next.js corre en Edge Runtime, que NO soporta paquetes nativos de Node.js.
 */

import { jwtVerify, SignJWT } from 'jose';

export interface JWTPayload {
  id: number;
  correo: string;
  nombre: string;
}

/**
 * Obtener la clave secreta como Uint8Array (formato requerido por jose)
 */
function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined');
  }
  return new TextEncoder().encode(secret);
}

/**
 * Verificar y decodificar JWT token (Edge-compatible)
 */
export async function verifyJWTEdge(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload as unknown as JWTPayload;
  } catch (error) {
    console.error('Error verifying JWT (edge):', error);
    return null;
  }
}

/**
 * Generar JWT token (Edge-compatible)
 */
export async function generateJWTEdge(user: JWTPayload): Promise<string> {
  const secret = getSecret();
  const expire = process.env.JWT_EXPIRE || '24h';

  const token = await new SignJWT({ ...user } as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(expire)
    .setIssuedAt()
    .sign(secret);

  return token;
}
