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

/**
 * Validar campos de creación de productos
 */
export interface ProductValidationErrors {
  nombre?: string;
  precio?: string;
  descripcion?: string;
  imagen_url?: string;
}

export function validateProductInput(
  nombre: string,
  precio: number | string,
  descripcion: string,
  imagen_url?: string
): ProductValidationErrors | null {
  const errors: ProductValidationErrors = {};

  // Validar nombre
  if (!nombre || nombre.trim().length < 3) {
    errors.nombre = 'El nombre debe tener al menos 3 caracteres';
  }

  // Validar precio
  const precioNum = typeof precio === 'string' ? parseFloat(precio) : precio;
  if (!precioNum || precioNum <= 0 || isNaN(precioNum)) {
    errors.precio = 'El precio debe ser un número mayor a 0';
  }

  // Validar descripción
  if (!descripcion || descripcion.trim().length < 5) {
    errors.descripcion = 'La descripción debe tener al menos 5 caracteres';
  }

  // Validar imagen_url si se proporciona
  if (imagen_url && imagen_url.trim().length > 0) {
    const urlRegex = /^https?:\/\/.+/;
    if (!urlRegex.test(imagen_url)) {
      errors.imagen_url = 'La URL debe comenzar con http:// o https://';
    }
  }

  return Object.keys(errors).length > 0 ? errors : null;
}

/**
 * Validar campos de creación de pedidos
 */
export interface OrderValidationErrors {
  user_id?: string;
  productos?: string;
  general?: string;
}

export function validateOrderInput(
  user_id: number,
  productos: { product_id: number; cantidad: number }[]
): OrderValidationErrors | null {
  const errors: OrderValidationErrors = {};

  // Validar user_id
  if (!user_id || user_id <= 0 || !Number.isInteger(user_id)) {
    errors.user_id = 'El ID de usuario debe ser un número entero positivo';
  }

  // Validar productos
  if (!productos || !Array.isArray(productos) || productos.length === 0) {
    errors.productos = 'Debe incluir al menos un producto';
  } else {
    // Validar cada producto
    for (let i = 0; i < productos.length; i++) {
      const producto = productos[i];

      if (!producto.product_id || producto.product_id <= 0 || !Number.isInteger(producto.product_id)) {
        errors.productos = `El producto ${i + 1} debe tener un ID válido`;
        break;
      }

      if (!producto.cantidad || producto.cantidad <= 0 || !Number.isInteger(producto.cantidad)) {
        errors.productos = `El producto ${i + 1} debe tener una cantidad mayor a 0`;
        break;
      }
    }
  }

  return Object.keys(errors).length > 0 ? errors : null;
}
