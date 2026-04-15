/**
 * Script SQL para crear la tabla de usuarios
 * Ejecutar esto en tu base de datos MySQL
 */

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  correo VARCHAR(255) NOT NULL UNIQUE,
  contraseña VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_correo (correo)
);

/**
 * Opcional: Crear tabla para refresh tokens (para implementación futura)
 */
-- CREATE TABLE IF NOT EXISTS refresh_tokens (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   userId INT NOT NULL,
--   token VARCHAR(500) NOT NULL,
--   expiresAt DATETIME NOT NULL,
--   createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   FOREIGN KEY (userId) REFERENCES usuarios(id) ON DELETE CASCADE,
--   INDEX idx_token (token)
-- );
