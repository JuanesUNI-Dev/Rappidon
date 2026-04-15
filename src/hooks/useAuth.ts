/**
 * Hook personalizado para manejar autenticación
 * 
 * Proporciona:
 * - Obtener usuario autenticado
 * - Token JWT
 * - Función para logout
 * - Estado de carga
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Interfaz del usuario autenticado
 */
export interface User {
  id: number;
  nombre: string;
  correo: string;
}

/**
 * Retorno del hook useAuth
 */
export interface UseAuthReturn {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
  setUser: (user: User | null) => void;
}

/**
 * Hook useAuth
 * 
 * @example
 * ```tsx
 * const { user, token, loading, isAuthenticated, logout } = useAuth();
 * 
 * if (loading) return <div>Cargando...</div>;
 * if (!isAuthenticated) return <div>No autenticado</div>;
 * 
 * return <div>Bienvenido {user?.nombre}</div>;
 * ```
 */
export function useAuth(): UseAuthReturn {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * Cargar usuario desde localStorage al montar el componente
   */
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('usuario');

    if (storedToken && storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(userData);
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
      }
    }

    setLoading(false);
  }, []);

  /**
   * Cerrar sesión
   */
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setToken(null);
    setUser(null);
    router.push('/login');
  };

  return {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    logout,
    setUser,
  };
}
