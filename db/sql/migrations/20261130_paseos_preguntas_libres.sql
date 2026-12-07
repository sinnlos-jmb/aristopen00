-- Ejecutar después de la migración de paseo_explicaciones, con respaldo.
-- Añade exclusivamente la posibilidad de archivo editorial de preguntas libres.
ALTER TABLE paseo_explicaciones
 MODIFY COLUMN tipo_paso ENUM('inicio','guiado','libre') NOT NULL,
 ADD COLUMN IF NOT EXISTS contexto_previo_json JSON NULL AFTER fuentes_json;
