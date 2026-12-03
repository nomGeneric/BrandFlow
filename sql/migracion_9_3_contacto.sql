-- Migración aditiva: ejecutar una sola vez en la base de datos seleccionada.
CREATE TABLE IF NOT EXISTS mensajes_contacto (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(254) NOT NULL,
  servicio VARCHAR(30) NOT NULL,
  mensaje TEXT NOT NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
