'use client';

import { useState, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

/**
 * Interfaz para el formulario de login
 */
interface LoginForm {
  correo: string;
  contraseña: string;
}

/**
 * Interfaz para la respuesta del API
 */
interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    id: number;
    nombre: string;
    correo: string;
    token: string;
  };
  errors?: Record<string, string>;
}

/**
 * Página de Login
 * 
 * - Formulario con correo y contraseña
 * - Conecta con POST /api/auth/login
 * - Guarda JWT en localStorage
 * - Redirige a /dashboard en caso de éxito
 */
export default function LoginPage() {
  const router = useRouter();

  // Estado del formulario
  const [form, setForm] = useState<LoginForm>({
    correo: '',
    contraseña: '',
  });

  // Estado de errores
  const [error, setError] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Estado de carga
  const [loading, setLoading] = useState(false);

  /**
   * Manejar cambios en los inputs
   */
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value,
    }));
    // Limpiar error del campo cuando el usuario empieza a escribir
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  /**
   * Manejar envío del formulario
   */
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);

    try {
      // Realizar petición POST al endpoint de login
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const data: LoginResponse = await response.json();

      // Manejar errores de validación
      if (data.errors) {
        setFieldErrors(data.errors);
      }

      // Manejar errores generales
      if (!data.success) {
        setError(data.message || 'Error en el login');
        return;
      }

      // Guardar token en localStorage
      if (data.data?.token) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('usuario', JSON.stringify({
          id: data.data.id,
          nombre: data.data.nombre,
          correo: data.data.correo,
        }));
      }

      // Redirigir al dashboard
      router.push('/dashboard');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error en la conexión';
      setError(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Card del formulario */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">🍔 Rappidon</h1>
            <p className="text-gray-600 mt-2">Tu comida al instante</p>
          </div>

          {/* Título */}
          <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">
            Inicia Sesión
          </h2>

          {/* Error General */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Campo Correo */}
            <div>
              <label
                htmlFor="correo"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Correo electrónico
              </label>
              <input
                type="email"
                id="correo"
                name="correo"
                value={form.correo}
                onChange={handleChange}
                disabled={loading}
                required
                className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                  fieldErrors.correo
                    ? 'border-red-300 bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-400'
                    : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500'
                } disabled:bg-gray-100 disabled:cursor-not-allowed`}
                placeholder="tu@email.com"
              />
              {fieldErrors.correo && (
                <p className="text-red-600 text-sm mt-1">{fieldErrors.correo}</p>
              )}
            </div>

            {/* Campo Contraseña */}
            <div>
              <label
                htmlFor="contraseña"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Contraseña
              </label>
              <input
                type="password"
                id="contraseña"
                name="contraseña"
                value={form.contraseña}
                onChange={handleChange}
                disabled={loading}
                required
                className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                  fieldErrors.contraseña
                    ? 'border-red-300 bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-400'
                    : 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500'
                } disabled:bg-gray-100 disabled:cursor-not-allowed`}
                placeholder="••••••••"
              />
              {fieldErrors.contraseña && (
                <p className="text-red-600 text-sm mt-1">{fieldErrors.contraseña}</p>
              )}
            </div>

            {/* Botón de Submit */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold text-white transition-all ${
                loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 active:scale-95'
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Iniciando sesión...
                </div>
              ) : (
                'Iniciar sesión'
              )}
            </button>
          </form>

          {/* Enlace a Registro */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              ¿No tienes cuenta?{' '}
              <Link
                href="/register"
                className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
              >
                Regístrate aquí
              </Link>
            </p>
          </div>

          {/* Enlace de Recuperación (opcional) */}
          <div className="mt-4 text-center">
            <p className="text-gray-600 text-sm">
              <Link
                href="/forgot-password"
                className="text-gray-600 hover:text-gray-700 transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-600 text-sm">
          <p>© 2026 Rappidon. Todos los derechos reservados.</p>
        </div>
      </div>
    </div>
  );
}
