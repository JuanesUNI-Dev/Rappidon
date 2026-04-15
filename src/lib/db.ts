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
}

// Crear pool de conexiones
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'rappidon',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
} as ConnectionConfig);

/**
 * Obtener una conexión del pool
 */
export async function getConnection() {
  try {
    const connection = await pool.getConnection();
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
  try {
    await pool.end();
    console.log('Database pool closed');
  } catch (error) {
    console.error('Error closing database pool:', error);
    throw error;
  }
}

export default pool;
