-- N1-U.22.5f · Ejecutar explícitamente en la base configurada de Ágora.
-- Archivo privado del piloto, independiente del catálogo y de la memoria editorial.
CREATE TABLE IF NOT EXISTS agora_archivo_personal (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
 propietario_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 contenido_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 contenido_json JSON NOT NULL,
 resumen_json JSON NOT NULL,
 creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(id),
 UNIQUE KEY uq_personal_contenido(propietario_hash,contenido_hash),
 KEY ix_personal_propietario(propietario_hash,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
