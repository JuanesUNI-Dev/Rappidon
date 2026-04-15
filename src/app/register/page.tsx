'use client';

import { useState, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface RegisterForm {
  nombre: string;
  correo: string;
  contraseña: string;
}

interface RegisterResponse {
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

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState<RegisterForm>({
    nombre: '',
    correo: '',
    contraseña: '',
  });

  const [error, setError] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const data: RegisterResponse = await response.json();

      if (data.errors) {
        setFieldErrors(data.errors);
      }

      if (!data.success) {
        setError(data.message || 'Error en el registro');
        return;
      }

      router.push('/login?message=Registro exitoso, ahora puedes iniciar sesión');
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
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">🍔 Rappidon</h1>
            <p className="text-gray-600 mt-2">Tu comida al instante</p>
          </div>

          <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">
            Crear Cuenta
          </h2>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-2">
                Nombre completo
              </label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                disabled={loading}
                required
                className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                  fieldErrors.nombre
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-300'
                } focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100`}
                placeholder="Tu nombre completo"
              />
              {fieldErrors.nombre && (
                <p className="text-red-600 text-sm mt-1">{fieldErrors.nombre}</p>
              )}
            </div>

            <div>
              <label htmlFor="correo" className="block text-sm font-medium text-gray-700 mb-2">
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
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-300'
                } focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100`}
                placeholder="tu@email.com"
              />
              {fieldErrors.correo && (
                <p className="text-red-600 text-sm mt-1">{fieldErrors.correo}</p>
              )}
            </div>

            <div>
              <label htmlFor="contraseña" className="block text-sm font-medium text-gray-700 mb-2">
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
                minLength={6}
                className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                  fieldErrors.contraseña
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-300'
                } focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100`}
                placeholder="••••••••"
              />
              {fieldErrors.contraseña && (
                <p className="text-red-600 text-sm mt-1">{fieldErrors.contraseña}</p>
              )}
              <p className="text-gray-500 text-xs mt-1">Mínimo 6 caracteres</p>
            </div>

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
                  Creando cuenta...
                </div>
              ) : (
                'Crear cuenta'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              ¿Ya tienes cuenta?{' '}
              <Link href="/login" className="text-blue-600 font-semibold hover:text-blue-700">
                Inicia sesión aquí
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-8 text-center text-gray-600 text-sm">
          <p>© 2026 Rappidon. Todos los derechos reservados.</p>
        </div>
      </div>
    </div>
  );
}
