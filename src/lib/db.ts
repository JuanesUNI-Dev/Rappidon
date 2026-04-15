import mysql from 'mysql2/promise';

// Tipo para la configuración de conexión
interface ConnectionConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  waitForConnections: boolean;
  connectionLimit: number;
  queueLimit: number;
  enableKeepAlive?: boolean;
  keepAliveInitialDelayMs?: number;
  ssl?: boolean | any;
}

/**
 * Parsear DATABASE_URL en formato: mysql://user:password@host:port/database
 * Soporta URL de Railway y formato estándar MySQL
 */
function parseDatabaseUrl(url: string): Partial<ConnectionConfig> {
  try {
    const dbUrl = new URL(url);
    
    return {
      host: dbUrl.hostname || 'localhost',
      port: dbUrl.port ? Number(dbUrl.port) : 3306,
      user: decodeURIComponent(dbUrl.username || 'root'),
      password: decodeURIComponent(dbUrl.password || ''),
      database: dbUrl.pathname?.substring(1) || 'rappidon',
      ssl: dbUrl.searchParams.get('ssl') === 'true' ? true : undefined,
    };
  } catch (error) {
    console.error('Error parsing DATABASE_URL:', error);
    throw new Error('Invalid DATABASE_URL format');
  }
}

/**
 * Obtener configuración de conexión desde variable de entorno
 * Prioridad:
 * 1. DATABASE_URL (Railway/Producción)
 * 2. Variables individuales (Desarrollo local)
 */
function getConnectionConfig(): ConnectionConfig {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (databaseUrl) {
    // Usar DATABASE_URL si está disponible (Railway/Producción)
    const parsed = parseDatabaseUrl(databaseUrl);
    
    return {
      host: parsed.host || 'localhost',
      port: parsed.port || 3306,
      user: parsed.user || 'root',
      password: parsed.password || '',
      database: parsed.database || 'rappidon',
      waitForConnections: true,
      // En serverless: reducir connectionLimit
      connectionLimit: process.env.NODE_ENV === 'production' ? 2 : 10,
      queueLimit: 0,
      // Soporte para SSL (Railway usa SSL para conexiones remotas)
      ssl: parsed.ssl || (process.env.NODE_ENV === 'production' ? true : false),
      // Keep-alive para conexiones de larga duración en serverless
      enableKeepAlive: true,
      keepAliveInitialDelayMs: 0,
    } as ConnectionConfig;
  }
  
  // Usar variables individuales (Desarrollo local)
  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'rappidon',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: false,
  } as ConnectionConfig;
}

// Lazy initialization del pool — se crea en el primer uso
let pool: mysql.Pool | null = null;

function getPool(): mysql.Pool {
  if (!pool) {
    const config = getConnectionConfig();
    pool = mysql.createPool(config);
  }
  return pool;
}

/**
 * Obtener una conexión del pool
 */
export async function getConnection() {
  try {
    const connection = await getPool().getConnection();
    return connection;
  } catch (error) {
    console.error('Database connection error:', error);
    throw new Error('Failed to connect to database');
  }
}

/**
 * Ejecutar una consulta con parámetros
 */
export async function query<T = any>(
  sql: string,
  values?: any[]
): Promise<T[]> {
  const connection = await getConnection();
  try {
    const [results] = await connection.execute(sql, values);
    return results as T[];
  } catch (error) {
    console.error('Query execution error:', error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Ejecutar una consulta que retorna una sola fila
 */
export async function queryOne<T = any>(
  sql: string,
  values?: any[]
): Promise<T | null> {
  const results = await query<T>(sql, values);
  return results.length > 0 ? results[0] : null;
}

/**
 * Ejecutar INSERT y retornar el ID insertado
 */
export async function queryInsert(
  sql: string,
  values?: any[]
): Promise<number> {
  const connection = await getConnection();
  try {
    const [result] = await connection.execute(sql, values) as any;
    return result.insertId;
  } catch (error) {
    console.error('Insert query error:', error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Cerrar todas las conexiones del pool
 */
export async function closePool() {
  if (!pool) return; // Si nunca se inicializó, no hay nada que cerrar
  try {
    await pool.end();
    pool = null; // Resetear para permitir reconexión si es necesario
    console.log('Database pool closed');
  } catch (error) {
    console.error('Error closing database pool:', error);
    throw error;
  }
}

export default getPool;
