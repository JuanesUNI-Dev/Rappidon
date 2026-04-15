/**
 * Componente para proteger rutas que requieren autenticación
 * 
 * Uso:
 * ```tsx
 * <ProtectedRoute>
 *   <MiComponente />
 * </ProtectedRoute>
 * ```
 */

'use client';

import { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';

/**
 * Props del componente ProtectedRoute
 */
interface ProtectedRouteProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Componente ProtectedRoute
 * 
 * - Verifica si el usuario está autenticado
 * - Si no lo está, muestra un mensaje o componente alternativo
 * - Si lo está, renderiza los children
 */
export function ProtectedRoute({ children, fallback }: ProtectedRouteProps) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Acceso Denegado
          </h2>
          <p className="text-gray-600 mb-4">
            Necesitas estar autenticado para acceder a esta página.
          </p>
          <a
            href="/login"
            className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Ir a Login
          </a>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
