CREATE TABLE sentidos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  etiqueta TEXT NOT NULL,
  definicion TEXT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin COMMENT='agora.m21.v1.sentidos';

CREATE TABLE concepto_sentido (
  concepto_id VARCHAR(96) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  clave_local VARCHAR(96) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  sentido_id INT UNSIGNED NOT NULL,
  orden INT UNSIGNED NOT NULL,
  referencia TEXT NOT NULL,
  voz VARCHAR(96) NULL,
  ancla TINYINT UNSIGNED NULL,
  ver_destino VARCHAR(200) NULL,
  en_destino VARCHAR(200) NULL,
  PRIMARY KEY (concepto_id, clave_local),
  UNIQUE KEY uq_m21_orden (concepto_id, orden),
  UNIQUE KEY uq_m21_sentido (sentido_id, concepto_id),
  CONSTRAINT fk_m21_concepto FOREIGN KEY (concepto_id) REFERENCES conceptos(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_m21_sentido FOREIGN KEY (sentido_id) REFERENCES sentidos(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT ck_m21_ancla CHECK (ancla IS NULL OR ancla IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin COMMENT='agora.m21.v1.concepto_sentido';
