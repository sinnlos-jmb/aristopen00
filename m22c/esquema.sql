CREATE TABLE nucleos (
  id VARCHAR(64) NOT NULL,
  unidad_id {{unidad}} NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_m22c_nu FOREIGN KEY (unidad_id) REFERENCES unidades(id) ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin COMMENT='agora.m22c.v1.nucleos';

CREATE TABLE evidencias (
  id VARCHAR(64) NOT NULL,
  obra VARCHAR(32) NOT NULL,
  libro SMALLINT UNSIGNED NOT NULL,
  subunidad_id {{subunidad}} NOT NULL,
  parrafo_local INT UNSIGNED NOT NULL,
  gr_ancla TEXT NOT NULL,
  es_ancla TEXT NULL,
  PRIMARY KEY (id),
  CONSTRAINT ck_m22c_pos CHECK (libro > 0 AND parrafo_local > 0),
  CONSTRAINT fk_m22c_es FOREIGN KEY (subunidad_id) REFERENCES subunidades(id) ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin COMMENT='agora.m22c.v1.evidencias';

CREATE TABLE nucleo_evidencia (
  nucleo_id VARCHAR(64) NOT NULL,
  evidencia_id VARCHAR(64) NOT NULL,
  orden INT UNSIGNED NOT NULL,
  PRIMARY KEY (nucleo_id,evidencia_id),
  UNIQUE KEY uq_m22c_orden (nucleo_id,orden),
  CONSTRAINT fk_m22c_ne_n FOREIGN KEY (nucleo_id) REFERENCES nucleos(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT fk_m22c_ne_e FOREIGN KEY (evidencia_id) REFERENCES evidencias(id) ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin COMMENT='agora.m22c.v1.nucleo_evidencia';
