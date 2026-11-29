-- DESTRUCTIVO: ejecutar solo tras exportar/respaldar paseo_explicaciones.
-- Para desactivar la funcionalidad no hace falta borrar esta tabla:
-- basta quitar AGORA_PASEO_MEMORY_ENABLED=1 y reiniciar Express.
DROP TABLE IF EXISTS paseo_explicaciones;
