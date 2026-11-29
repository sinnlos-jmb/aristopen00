-- N1-U.21.2a · Ejecutar explícitamente sobre la base configurada en DB_NAME.
-- No altera tablas existentes. Las variantes conservan su estado editorial.
CREATE TABLE IF NOT EXISTS paseo_explicaciones (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  clave_contexto CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  clave_variante CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  tipo_paso ENUM('inicio','guiado') NOT NULL,
  nucleo_origen VARCHAR(12) NULL,
  nucleo_destino VARCHAR(12) NOT NULL,
  pregunta VARCHAR(1000) NOT NULL,
  consulta VARCHAR(1500) NOT NULL,
  revision_corpus VARCHAR(128) NOT NULL,
  revision_catalogo VARCHAR(128) NOT NULL,
  sha256_texto CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  sha256_contexto CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  prompt_version VARCHAR(90) NOT NULL,
  proveedor VARCHAR(40) NOT NULL,
  modelo VARCHAR(160) NOT NULL,
  respuesta MEDIUMTEXT NOT NULL,
  fuentes_json JSON NOT NULL,
  tokens_entrada INT UNSIGNED NULL,
  tokens_salida INT UNSIGNED NULL,
  estado_editorial ENUM('propuesto','aprobado','retirado') NOT NULL DEFAULT 'propuesto',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_paseo_variante (clave_contexto, clave_variante),
  KEY ix_paseo_contexto_estado (clave_contexto, estado_editorial, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
