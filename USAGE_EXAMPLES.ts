/**
 * EJEMPLOS DE USO - MÓDULO DE AUTENTICACIÓN
 * 
 * Browser Console, Node.js o cualquier entorno JavaScript
 */

// ============================================
// 1. REGISTRO DE USUARIO
// ============================================

async function registerUser() {
  const userData = {
    nombre: 'Juan Pérez García',
    correo: 'juan.perez@example.com',
    contraseña: 'MiContraseña123',
  };

  try {
    const response = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    const result = await response.json();

    if (result.success) {
      console.log('✅ Registro exitoso:', result.data);
      // Guardar token en localStorage
      localStorage.setItem('authToken', result.data.token);
      localStorage.setItem('userId', result.data.id);
      localStorage.setItem('userName', result.data.nombre);
      
      return result.data;
    } else {
      console.error('❌ Error en registro:', result.errors || result.message);
    }
  } catch (error) {
    console.error('❌ Error de conexión:', error);
  }
}

// ============================================
// 2. LOGIN DE USUARIO
// ============================================

async function loginUser() {
  const credentials = {
    correo: 'juan.perez@example.com',
    contraseña: 'MiContraseña123',
  };

  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const result = await response.json();

    if (result.success) {
      console.log('✅ Login exitoso:', result.data);
      // Guardar token en localStorage
      localStorage.setItem('authToken', result.data.token);
      localStorage.setItem('userId', result.data.id);
      localStorage.setItem('userName', result.data.nombre);
      
      return result.data;
    } else {
      console.error('❌ Error en login:', result.errors || result.message);
    }
  } catch (error) {
    console.error('❌ Error de conexión:', error);
  }
}

// ============================================
// 3. HACER REQUEST AUTENTICADO
// ============================================

async function makeAuthenticatedRequest(endpoint: string) {
  const token = localStorage.getItem('authToken');

  if (!token) {
    console.error('❌ No hay token disponible. Por favor, inicia sesión primero.');
    return null;
  }

  try {
    const response = await fetch(`http://localhost:3000${endpoint}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();
    console.log('✅ Request exitoso:', result);
    return result;
  } catch (error) {
    console.error('❌ Error en request:', error);
  }
}

// ============================================
// 4. VERIFICAR TOKEN
// ============================================

async function verifyToken() {
  const token = localStorage.getItem('authToken');

  if (!token) {
    console.log('❌ No hay token guardado');
    return false;
  }

  try {
    // Decodificar JWT (solo válido en el servidor, aquí es solo para ejemplo)
    const parts = token.split('.');
    if (parts.length !== 3) {
      console.log('❌ Token inválido');
      return false;
    }

    const payload = JSON.parse(atob(parts[1]));
    console.log('✅ Token válido. Datos:', payload);

    // Verificar expiración
    if (payload.exp * 1000 < Date.now()) {
      console.log('⚠️ Token expirado');
      localStorage.removeItem('authToken');
      return false;
    }

    return true;
  } catch (error) {
    console.error('❌ Error al verificar token:', error);
    return false;
  }
}

// ============================================
// 5. LOGOUT
// ============================================

function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userId');
  localStorage.removeItem('userName');
  console.log('✅ Sesión cerrada');
}

// ============================================
// 6. OBTENER DATOS DEL USUARIO ACTUAL
// ============================================

function getCurrentUser() {
  return {
    id: localStorage.getItem('userId'),
    nombre: localStorage.getItem('userName'),
    token: localStorage.getItem('authToken'),
  };
}

// ============================================
// 7. CREAR HOOK PERSONALIZADO (REACT)
// ============================================

/*
// useAuth.ts
import { useState, useCallback } from 'react';

interface User {
  id: number;
  nombre: string;
  correo: string;
  token: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: false,
    error: null,
  });

  const register = useCallback(async (nombre: string, correo: string, contraseña: string) => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, correo, contraseña }),
      });

      const result = await response.json();

      if (result.success) {
        setAuthState({
          user: result.data,
          isLoading: false,
          error: null,
        });
        localStorage.setItem('authToken', result.data.token);
        return result.data;
      } else {
        setAuthState(prev => ({
          ...prev,
          isLoading: false,
          error: result.message,
        }));
      }
    } catch (error) {
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Error desconocido',
      }));
    }
  }, []);

  const login = useCallback(async (correo: string, contraseña: string) => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, contraseña }),
      });

      const result = await response.json();

      if (result.success) {
        setAuthState({
          user: result.data,
          isLoading: false,
          error: null,
        });
        localStorage.setItem('authToken', result.data.token);
        return result.data;
      } else {
        setAuthState(prev => ({
          ...prev,
          isLoading: false,
          error: result.message,
        }));
      }
    } catch (error) {
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Error desconocido',
      }));
    }
  }, []);

  const logout = useCallback(() => {
    setAuthState({
      user: null,
      isLoading: false,
      error: null,
    });
    localStorage.removeItem('authToken');
  }, []);

  return {
    ...authState,
    register,
    login,
    logout,
  };
}
*/

// ============================================
// 8. USAR EN COMPONENTE REACT
// ============================================

/*
// pages/register.tsx
'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

export default function RegisterPage() {
  const { register, isLoading, error } = useAuth();
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    contraseña: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = await register(
      formData.nombre,
      formData.correo,
      formData.contraseña
    );
    
    if (user) {
      // Redirigir a dashboard
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Nombre"
        value={formData.nombre}
        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
      />
      <input
        type="email"
        placeholder="Email"
        value={formData.correo}
        onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
      />
      <input
        type="password"
        placeholder="Contraseña"
        value={formData.contraseña}
        onChange={(e) => setFormData({ ...formData, contraseña: e.target.value })}
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Registrando...' : 'Registrarse'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
  );
}
*/

// ============================================
// EJEMPLOS ADICIONALES - API FETCH AVANZADO
// ============================================

/**
 * Clase para manejar autenticación
 */
class AuthService {
  private baseUrl: string = 'http://localhost:3000/api/auth';

  async register(nombre: string, correo: string, contraseña: string) {
    return this.fetchWithErrorHandling(`${this.baseUrl}/register`, {
      method: 'POST',
      body: JSON.stringify({ nombre, correo, contraseña }),
    });
  }

  async login(correo: string, contraseña: string) {
    return this.fetchWithErrorHandling(`${this.baseUrl}/login`, {
      method: 'POST',
      body: JSON.stringify({ correo, contraseña }),
    });
  }

  async makeRequest(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem('authToken');

    return this.fetchWithErrorHandling(endpoint, {
      ...options,
      headers: {
        ...options.headers,
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
  }

  private async fetchWithErrorHandling(url: string, options: RequestInit) {
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error en la solicitud');
      }

      return data;
    } catch (error) {
      console.error('Error en request:', error);
      throw error;
    }
  }
}

// Uso
const authService = new AuthService();

// Registrarse
// authService.register('Juan', 'juan@example.com', 'contraseña123')
//   .then(result => console.log('Registrado:', result))
//   .catch(error => console.error('Error:', error));

// Iniciar sesión
// authService.login('juan@example.com', 'contraseña123')
//   .then(result => console.log('Logueado:', result))
//   .catch(error => console.error('Error:', error));
