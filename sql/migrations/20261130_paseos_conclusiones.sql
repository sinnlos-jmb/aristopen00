-- N1-U.21.4e · Ejecutar explícitamente en DB_NAME. No modifica tablas anteriores.
CREATE TABLE IF NOT EXISTS paseo_conclusiones (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
 clave_contexto CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 clave_variante CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 revision_corpus VARCHAR(128) NOT NULL,
 revision_catalogo VARCHAR(128) NOT NULL,
 sha256_texto CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 prompt_version VARCHAR(90) NOT NULL,
 tema VARCHAR(50) NOT NULL,
 nucleos_json JSON NOT NULL,
 expediente_json JSON NOT NULL,
 conclusion_json JSON NOT NULL,
 modelo VARCHAR(160) NOT NULL,
 modelo_solicitado VARCHAR(160) NOT NULL,
 tokens_entrada INT UNSIGNED NULL,
 tokens_salida INT UNSIGNED NULL,
 estado_editorial ENUM('propuesto','aprobado','retirado') NOT NULL DEFAULT 'propuesto',
 creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(id), UNIQUE KEY uq_conclusion(clave_contexto,clave_variante),
 KEY ix_conclusion_contexto(clave_contexto,estado_editorial,id),
 KEY ix_conclusion_revision(revision_corpus,estado_editorial,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
