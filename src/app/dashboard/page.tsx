'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

/**
 * Interfaz del usuario autenticado
 */
interface User {
  id: number;
  nombre: string;
  correo: string;
}

/**
 * Interfaz de Producto
 */
interface Product {
  id: number;
  nombre: string;
  precio: number;
  descripcion: string;
  imagen_url?: string;
  created_at?: string;
}

/**
 * Interfaz de respuesta del API de pedidos
 */
interface OrderResponse {
  success: boolean;
  message: string;
  order_id?: number;
  total?: number;
  errors?: Record<string, string>;
}

/**
 * Página de Catálogo de Productos
 * 
 * - Solo accesible si hay token en localStorage
 * - Consume datos de /api/products
 * - Muestra catálogo estilo Rappi
 * - Botón para cerrar sesión
 */
export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderLoading, setOrderLoading] = useState<number | null>(null); // ID del producto que se está pidiendo
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  /**
   * Verificar autenticación al cargar la página y obtener productos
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
      return;
    }

    // Fetch de productos
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('/api/products', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }

        const data: ApiResponse = await response.json();
        
        if (data.success && data.data) {
          setProducts(data.data);
        } else {
          setError('No se pudieron cargar los productos');
        }
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Error al cargar los productos. Intenta nuevamente.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [router]);

  /**
   * Manejar logout
   */
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    router.push('/login');
  };

  /**
   * Crear un pedido para un producto
   */
  const handleOrderProduct = async (productId: number) => {
    if (!user) return;

    const token = localStorage.getItem('token');
    if (!token) {
      setOrderError('No tienes sesión activa. Inicia sesión nuevamente.');
      setTimeout(() => setOrderError(null), 5000);
      return;
    }

    try {
      setOrderLoading(productId);
      setOrderError(null);
      setOrderSuccess(null);

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          productos: [
            {
              product_id: productId,
              cantidad: 1
            }
          ]
        }),
      });

      const data: OrderResponse = await response.json();

      if (data.success) {
        setOrderSuccess(`¡Pedido creado! ID: ${data.order_id}, Total: $${data.total}`);
        // Limpiar el mensaje después de 5 segundos
        setTimeout(() => setOrderSuccess(null), 5000);
      } else {
        setOrderError(data.message || 'Error al crear el pedido');
        // Limpiar el mensaje después de 5 segundos
        setTimeout(() => setOrderError(null), 5000);
      }
    } catch (err) {
      console.error('Error creating order:', err);
      setOrderError('Error al crear el pedido. Intenta nuevamente.');
      setTimeout(() => setOrderError(null), 5000);
    } finally {
      setOrderLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando catálogo...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // La redirección se maneja en el useEffect
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header - Estilo Rappi */}
      <header className="bg-white sticky top-0 z-50 border-b border-gray-100">
        <div className="px-4 py-3 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">🍔 Rappidon</h1>
            <p className="text-xs text-gray-500">Bienvenido, {user.nombre}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium text-sm"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Search Bar - Estilo Rappi */}
      <div className="px-4 py-4 bg-white sticky top-16 z-40 border-b border-gray-100">
        <div className="relative">
          <input
            type="text"
            placeholder="¿Qué deseas comer?"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
          <span className="absolute right-3 top-3 text-gray-400">🔍</span>
        </div>
      </div>

      {/* Main Content */}
      <main className="px-4 py-6">
        {/* Banners / Promociones */}
        <div className="mb-6">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white mb-4">
            <p className="font-semibold">🎉 Envío gratis en tu primer pedido</p>
            <p className="text-sm opacity-90">Usa código: RAPPE100</p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {/* Order Success Message */}
        {orderSuccess && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 text-sm">✅ {orderSuccess}</p>
          </div>
        )}

        {/* Order Error Message */}
        {orderError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">❌ {orderError}</p>
          </div>
        )}

        {/* Sección de Productos */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4">Los más populares</h2>

          {products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No hay productos disponibles</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pb-8">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow hover:scale-105 duration-200 cursor-pointer"
                >
                  {/* Imagen del producto */}
                  <div className="relative w-full h-32 bg-gray-100 overflow-hidden">
                    {product.imagen_url ? (
                      <img
                        src={product.imagen_url}
                        alt={product.nombre}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400 text-3xl">
                        🍔
                      </div>
                    )}
                  </div>

                  {/* Info del producto */}
                  <div className="p-3">
                    <h3 className="font-semibold text-gray-900 text-sm truncate">
                      {product.nombre}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {product.descripcion}
                    </p>
                    <div className="flex justify-between items-center mt-3">
                      <span className="font-bold text-gray-900 text-lg">
                        ${product.precio}
                      </span>
                      <button
                        onClick={() => handleOrderProduct(product.id)}
                        disabled={orderLoading === product.id}
                        className="bg-blue-500 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-blue-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-1"
                      >
                        {orderLoading === product.id ? (
                          <>
                            <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                            <span>Procesando...</span>
                          </>
                        ) : (
                          <>
                            <span>+</span>
                            <span>Pedir</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Información de pie */}
        <div className="border-t border-gray-100 pt-4 pb-4 text-center">
          <p className="text-xs text-gray-500">
            {products.length} productos disponibles
          </p>
        </div>
      </main>
    </div>
  );
}
