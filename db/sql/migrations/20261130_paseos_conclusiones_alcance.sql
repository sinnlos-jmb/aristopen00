-- Ejecutar en DB_NAME después de crear paseo_conclusiones.
-- Registros anteriores son canónicos: la versión previa rechazaba los cierres libres.
ALTER TABLE paseo_conclusiones
 ADD COLUMN IF NOT EXISTS alcance ENUM('canonico','archivo_libre') NOT NULL DEFAULT 'canonico' AFTER estado_editorial;
