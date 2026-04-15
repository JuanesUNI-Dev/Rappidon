/**
 * Validar email formato
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validar contraseña (mínimo 6 caracteres)
 */
export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

/**
 * Validar nombre (no vacío, mínimo 2 caracteres)
 */
export function isValidName(name: string): boolean {
  return name.trim().length >= 2;
}

/**
 * Validar campos de registro
 */
export interface RegisterValidationErrors {
  nombre?: string;
  correo?: string;
  contraseña?: string;
}

export function validateRegisterInput(
  nombre: string,
  correo: string,
  contraseña: string
): RegisterValidationErrors | null {
  const errors: RegisterValidationErrors = {};

  if (!nombre || !isValidName(nombre)) {
    errors.nombre = 'El nombre debe tener al menos 2 caracteres';
  }

  if (!correo || !isValidEmail(correo)) {
    errors.correo = 'Email inválido';
  }

  if (!contraseña || !isValidPassword(contraseña)) {
    errors.contraseña = 'La contraseña debe tener al menos 6 caracteres';
  }

  return Object.keys(errors).length > 0 ? errors : null;
}

/**
 * Validar campos de login
 */
export interface LoginValidationErrors {
  correo?: string;
  contraseña?: string;
}

export function validateLoginInput(
  correo: string,
  contraseña: string
): LoginValidationErrors | null {
  const errors: LoginValidationErrors = {};

  if (!correo || !isValidEmail(correo)) {
    errors.correo = 'Email inválido';
  }

  if (!contraseña || contraseña.length === 0) {
    errors.contraseña = 'La contraseña es requerida';
  }

  return Object.keys(errors).length > 0 ? errors : null;
}
