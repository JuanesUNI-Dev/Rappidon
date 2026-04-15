'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

/**
 * Interfaz del usuario autenticado
 */
interface User {
  id: number;
  nombre: string;
  correo: string;
}

/**
 * Página de Dashboard
 * 
 * - Solo accesible si hay token en localStorage
 * - Muestra información del usuario autenticado
 * - Botón para cerrar sesión
 */
export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * Verificar autenticación al cargar la página
   */
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('usuario');

    if (!token || !userStr) {
      // Si no hay token, redirigir a login
      router.push('/login');
      return;
    }

    try {
      const userData = JSON.parse(userStr);
      setUser(userData);
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  /**
   * Manejar logout
   */
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // La redirección se maneja en el useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">🍔 Rappidon</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Welcome Card */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            ¡Bienvenido, {user.nombre}!
          </h2>
          <p className="text-gray-600">
            Correo: <span className="font-semibold text-gray-900">{user.correo}</span>
          </p>
          <p className="text-gray-600">
            ID: <span className="font-semibold text-gray-900">{user.id}</span>
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Pedidos */}
          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-2">📦</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Mis Pedidos</h3>
            <p className="text-gray-600 mb-4">Ver mis órdenes activas y anteriores</p>
            <Link
              href="/orders"
              className="text-blue-600 font-medium hover:text-blue-700 transition-colors"
            >
              Ver pedidos →
            </Link>
          </div>

          {/* Card 2: Perfil */}
          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-2">👤</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Mi Perfil</h3>
            <p className="text-gray-600 mb-4">Editar información personal y dirección</p>
            <Link
              href="/profile"
              className="text-blue-600 font-medium hover:text-blue-700 transition-colors"
            >
              Editar perfil →
            </Link>
          </div>

          {/* Card 3: Favoritos */}
          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-2">❤️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Favoritos</h3>
            <p className="text-gray-600 mb-4">Tus restaurantes y comidas favoritas</p>
            <Link
              href="/favorites"
              className="text-blue-600 font-medium hover:text-blue-700 transition-colors"
            >
              Ver favoritos →
            </Link>
          </div>

          {/* Card 4: Historial */}
          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-2">📋</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Historial</h3>
            <p className="text-gray-600 mb-4">Tus pedidos anteriores y actividad</p>
            <button className="text-blue-600 font-medium hover:text-blue-700 transition-colors">
              Ver historial →
            </button>
          </div>

          {/* Card 5: Configuración */}
          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-2">⚙️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Configuración</h3>
            <p className="text-gray-600 mb-4">Notificaciones, privacidad y preferencias</p>
            <Link
              href="/settings"
              className="text-blue-600 font-medium hover:text-blue-700 transition-colors"
            >
              Configurar →
            </Link>
          </div>

          {/* Card 6: Soporte */}
          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-2">💬</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Soporte</h3>
            <p className="text-gray-600 mb-4">Preguntas frecuentes y contacto</p>
            <Link
              href="/support"
              className="text-blue-600 font-medium hover:text-blue-700 transition-colors"
            >
              Ir a soporte →
            </Link>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">💡 Tip</h3>
          <p className="text-blue-800">
            Tu sesión está protegida con JWT. Tu token se almacena de forma segura en el navegador
            y se utiliza para verificar tus peticiones al servidor.
          </p>
        </div>
      </main>
    </div>
  );
}
