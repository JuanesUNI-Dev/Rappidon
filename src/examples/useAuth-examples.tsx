/**
 * EJEMPLOS DE USO: Hook useAuth
 * 
 * Este archivo contiene ejemplos prácticos de cómo usar
 * el hook useAuth en diferentes escenarios.
 * 
 * NO es código que deba ejecutarse directamente,
 * sino una referencia para copiar/pegar en tus componentes.
 */

// ============================================
// EJEMPLO 1: Componente Simple con Verificación
// ============================================

'use client';

import { useAuth } from '@/hooks/useAuth';

/**
 * Componente que muestra información del usuario
 * o un mensaje si no está autenticado
 */
export function EjemploSimple() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return <div>Cargando...</div>;

  return (
    <div>
      {isAuthenticated ? (
        <div>
          <h1>Bienvenido, {user?.nombre}!</h1>
          <p>Email: {user?.correo}</p>
        </div>
      ) : (
        <div>
          <p>Por favor inicia sesión</p>
          <a href="/login">Ir a login</a>
        </div>
      )}
    </div>
  );
}

// ============================================
// EJEMPLO 2: Header con Usuario y Logout
// ============================================

'use client';

import { useAuth } from '@/hooks/useAuth';

/**
 * Componente header que muestra el usuario
 * y botón de logout si está autenticado
 */
export function EjemploHeader() {
  const { user, isAuthenticated, logout, loading } = useAuth();

  if (loading) return <header>Cargando...</header>;

  return (
    <header className="bg-white shadow">
      <div className="flex justify-between items-center p-4">
        <h1>Mi App</h1>

        {isAuthenticated ? (
          <div className="flex gap-4 items-center">
            <span>Hola, {user?.nombre}</span>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-600 text-white rounded"
            >
              Logout
            </button>
          </div>
        ) : (
          <a href="/login" className="text-blue-600">
            Inicia Sesión
          </a>
        )}
      </div>
    </header>
  );
}

// ============================================
// EJEMPLO 3: Formulario que Usa la Info del Usuario
// ============================================

'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

/**
 * Componente que pre-llena un formulario
 * con la información del usuario autenticado
 */
export function EjemploFormularioConUsuario() {
  const { user, isAuthenticated, loading } = useAuth();
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    mensaje: '',
  });

  // Llenar formulario cuando se carga el usuario
  useState(() => {
    if (isAuthenticated && user) {
      setFormData({
        nombre: user.nombre,
        email: user.correo,
        mensaje: '',
      });
    }
  }, [isAuthenticated, user]);

  if (loading) return <div>Cargando...</div>;
  if (!isAuthenticated) return <div>Por favor inicia sesión</div>;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Enviando:', formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label>Nombre:</label>
        <input
          type="text"
          name="nombre"
          value={formData.nombre}
          onChange={handleChange}
          disabled // Pre-llenado automático, solo lectura
          className="block w-full px-4 py-2 border rounded"
        />
      </div>

      <div>
        <label>Email:</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          disabled // Pre-llenado automático, solo lectura
          className="block w-full px-4 py-2 border rounded"
        />
      </div>

      <div>
        <label>Mensaje:</label>
        <input
          type="text"
          name="mensaje"
          value={formData.mensaje}
          onChange={handleChange}
          className="block w-full px-4 py-2 border rounded"
        />
      </div>

      <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded">
        Enviar
      </button>
    </form>
  );
}

// ============================================
// EJEMPLO 4: Cambiar Usuario Dinámicamente
// ============================================

'use client';

import { useAuth } from '@/hooks/useAuth';

/**
 * Componente que permite actualizar los datos del usuario
 * sin refrescar la página (optimista update)
 */
export function EjemploActualizarUsuario() {
  const { user, setUser } = useAuth();

  const handleActualizarNombre = async () => {
    const nuevoNombre = prompt('Nuevo nombre:');

    if (nuevoNombre && user) {
      // Actualizar localmente primero (optimista)
      setUser({
        ...user,
        nombre: nuevoNombre,
      });

      // Luego hacer la petición al servidor
      try {
        const response = await fetch('/api/user/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ nombre: nuevoNombre }),
        });

        if (!response.ok) {
          // Si falla, revertir el cambio local
          // (en una app real, guardarías el usuario anterior)
          throw new Error('No se pudo actualizar');
        }
      } catch (error) {
        console.error('Error:', error);
        // Revertir cambio aquí si es necesario
      }
    }
  };

  return (
    <div>
      <h2>Perfil</h2>
      <p>Nombre: {user?.nombre}</p>
      <button onClick={handleActualizarNombre} className="px-4 py-2 bg-blue-600 text-white rounded">
        Cambiar nombre
      </button>
    </div>
  );
}

// ============================================
// EJEMPLO 5: Redirección Condicional
// ============================================

'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';

/**
 * Componente que redirige según si está autenticado
 */
export function EjemploRedireccion() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated) {
        // Ir a dashboard si está logeado
        router.push('/dashboard');
      } else {
        // Ir a login si no está logeado
        router.push('/login');
      }
    }
  }, [isAuthenticated, loading, router]);

  return <div>Redirigiendo...</div>;
}

// ============================================
// EJEMPLO 6: Petición HTTP con Token
// ============================================

'use client';

import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';

/**
 * Componente que hace una petición HTTP
 * incluyendo el token JWT en los headers
 */
export function EjemploFetchConToken() {
  const { token, isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchUserData = async () => {
    if (!isAuthenticated || !token) {
      alert('No está autenticado');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/user/profile', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`, // ← Token en header
        },
      });

      if (!response.ok) {
        throw new Error('Error en la petición');
      }

      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={fetchUserData} disabled={loading}>
        {loading ? 'Cargando...' : 'Cargar datos del usuario'}
      </button>
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  );
}

// ============================================
// EJEMPLO 7: Guard para Rutas (Client)
// ============================================

'use client';

import { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface ProtectedPageProps {
  children: ReactNode;
}

/**
 * Componente protector de página
 * Redirige a login si no está autenticado
 */
export function EjemploProtectorDePagina({ children }: ProtectedPageProps) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return <div>Verificando acceso...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}

// ============================================
// EJEMPLO 8: Mostrar/Ocultar Elementos
// ============================================

'use client';

import { useAuth } from '@/hooks/useAuth';

/**
 * Componente que muestra/oculta elementos
 * basado en el estado de autenticación
 */
export function EjemploMostrarOcultar() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <div>Cargando...</div>;

  return (
    <div>
      <h1>Contenido Público</h1>

      {!isAuthenticated && (
        <div className="bg-blue-100 p-4 rounded">
          <p>¿Ya tienes cuenta? <a href="/login">Inicia sesión aquí</a></p>
        </div>
      )}

      {isAuthenticated && (
        <div className="bg-green-100 p-4 rounded">
          <p>¡Bienvenido de vuelta!</p>
        </div>
      )}
    </div>
  );
}

// ============================================
// EJEMPLO 9: Modal de Login Condicional
// ============================================

'use client';

import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';

/**
 * Modal que solo se muestra si no está autenticado
 */
export function EjemploModalLogin() {
  const { isAuthenticated } = useAuth();
  const [showModal, setShowModal] = useState(false);

  return (
    <div>
      {!isAuthenticated && (
        <div className="bg-yellow-100 border border-yellow-400 p-4 rounded">
          <p>Necesitas estar autenticado para acceder a esta función</p>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded mt-2"
          >
            Inicia Sesión
          </button>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg">
            <h2>Inicia Sesión</h2>
            <p>Redirecting a /login...</p>
            <button
              onClick={() => (window.location.href = '/login')}
              className="px-4 py-2 bg-blue-600 text-white rounded mt-4"
            >
              Ir a Login
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// EJEMPLO 10: Contador de Sesión
// ============================================

'use client';

import { useAuth } from '@/hooks/useAuth';
import { useEffect, useState } from 'react';

/**
 * Componente que muestra el tiempo de sesión
 */
export function EjemploContadorSesion() {
  const { isAuthenticated } = useAuth();
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setSegundos(0);
      return;
    }

    const interval = setInterval(() => {
      setSegundos(s => s + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <div>No autenticado</div>;
  }

  const minutos = Math.floor(segundos / 60);
  const secs = segundos % 60;

  return (
    <div>
      <p>Tiempo de sesión: {minutos}m {secs}s</p>
    </div>
  );
}

// ============================================
// CÓMO USAR ESTOS EJEMPLOS
// ============================================

/*

1. COPIAR Y PEGAR
   - Copia el componente que necesites
   - Pégatelo en tu archivo
   - Ajusta según tus necesidades

2. IMPORTAR EL HOOK
   'use client'; // ← Importante declara client component
   import { useAuth } from '@/hooks/useAuth';

3. USAR EN TU COMPONENTE
   const { user, token, loading, isAuthenticated, logout } = useAuth();

4. RENDERIZAR CONDICIONALMENTE
   {isAuthenticated ? <ContenidoProtegido /> : <LoginPrompt />}

5. HACER PETICIONES CON TOKEN
   headers: {
     'Authorization': `Bearer ${token}`
   }

*/

// ============================================
// CASOS DE USO COMUNES
// ============================================

/*

🔐 PROTEGER RUTA
→ Usar EjemploProtectorDePagina

👤 MOSTRAR PERFIL DEL USUARIO
→ Usar EjemploSimple

🚪 LOGOUT
→ Usar EjemploHeader

🔑 PETICIÓN AUTENTICADA
→ Usar EjemploFetchConToken

🔄 ACTUALIZAR USUARIO
→ Usar EjemploActualizarUsuario

➡️ REDIRECCIONAR SEGÚN AUTH
→ Usar EjemploRedireccion

👁️ MOSTRAR/OCULTAR
→ Usar EjemploMostrarOcultar

⏱️ TRACKING DE SESIÓN
→ Usar EjemploContadorSesion

*/
