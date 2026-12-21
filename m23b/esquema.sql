CREATE TABLE familias_relacion_contextual (
  id VARCHAR(64) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin COMMENT='agora.m23b.v1.familias_relacion_contextual';

CREATE TABLE tipos_relacion_contextual (
  id VARCHAR(96) NOT NULL,
  familia_id VARCHAR(64) NOT NULL,
  orden INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_m23b_tipo (orden),
  CONSTRAINT fk_m23b_familia FOREIGN KEY (familia_id) REFERENCES familias_relacion_contextual(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin COMMENT='agora.m23b.v1.tipos_relacion_contextual';

CREATE TABLE manifestaciones (
  id VARCHAR(64) NOT NULL,
  nucleo_id VARCHAR(64) NOT NULL,
  clave_local VARCHAR(96) NOT NULL,
  concepto_id VARCHAR(96) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  sentido_clave VARCHAR(96) NULL,
  evidencia_id VARCHAR(64) NOT NULL,
  ancla TEXT NOT NULL,
  expreso TINYINT UNSIGNED NOT NULL,
  papel_local VARCHAR(96) NOT NULL,
  determinacion TEXT NOT NULL,
  funcion_sintactica TEXT NULL,
  justificacion_implicito TEXT NULL,
  sentido_candidato VARCHAR(96) NULL,
  orden INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_m23b_local (nucleo_id,clave_local),
  UNIQUE KEY uq_m23b_identidad (nucleo_id,id),
  UNIQUE KEY uq_m23b_orden (nucleo_id,orden),
  CONSTRAINT fk_m23b_contexto FOREIGN KEY (nucleo_id,evidencia_id) REFERENCES nucleo_evidencia(nucleo_id,evidencia_id),
  CONSTRAINT fk_m23b_concepto FOREIGN KEY (concepto_id) REFERENCES conceptos(id),
  CONSTRAINT fk_m23b_sentido FOREIGN KEY (concepto_id,sentido_clave) REFERENCES concepto_sentido(concepto_id,clave_local),
  CONSTRAINT ck_m23b_expreso CHECK (expreso IN (0,1)),
  CONSTRAINT ck_m23b_candidato CHECK (sentido_candidato IS NULL OR sentido_clave IS NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin COMMENT='agora.m23b.v1.manifestaciones';

CREATE TABLE relaciones_contextuales (
  id VARCHAR(64) NOT NULL,
  nucleo_id VARCHAR(64) NOT NULL,
  manifestacion_origen_id VARCHAR(64) NOT NULL,
  manifestacion_destino_id VARCHAR(64) NOT NULL,
  tipo_id VARCHAR(96) NOT NULL,
  justificacion TEXT NOT NULL,
  voz VARCHAR(32) NOT NULL,
  estado VARCHAR(32) NOT NULL,
  orden INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_m23b_rel_orden (nucleo_id,orden),
  CONSTRAINT fk_m23b_origen FOREIGN KEY (nucleo_id,manifestacion_origen_id) REFERENCES manifestaciones(nucleo_id,id),
  CONSTRAINT fk_m23b_destino FOREIGN KEY (nucleo_id,manifestacion_destino_id) REFERENCES manifestaciones(nucleo_id,id),
  CONSTRAINT fk_m23b_tipo FOREIGN KEY (tipo_id) REFERENCES tipos_relacion_contextual(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin COMMENT='agora.m23b.v1.relaciones_contextuales';
