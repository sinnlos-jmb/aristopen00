# Ágora · N1-U.21.4e · Cuaderno de investigación con Sol

Base: 21.4d y 21.4c.1, rama `updating`. Entrega local; no cambia el repositorio remoto.

## Instalación

1. Extraer el ZIP en la raíz del repositorio. `git apply --check agora-n1u21.4e-conclusion-sol.patch`; si no hay errores, `git apply agora-n1u21.4e-conclusion-sol.patch`.
2. Respaldar MariaDB; en el cliente habitual seleccionar la misma base de `DB_NAME` (`SELECT DATABASE();`). Ejecutar `sql/migrations/20261130_paseos_conclusiones.sql`. Es una creación aditiva e idempotente de `paseo_conclusiones`; no se ejecuta automáticamente ni altera `paseo_explicaciones`. Verificar `SHOW CREATE TABLE paseo_conclusiones;`. No borrar tablas existentes. El script no contiene datos ni credenciales.
3. Conservar la API key existente y `AGORA_PASEO_MEMORY_ENABLED=1`; agregar los parámetros de `parametros-conclusion.env.example` sin duplicarlos. Reiniciar Express y Ctrl+F5. `OPENAI_PASEO_SOL_ENABLED=0` puede mantenerse: el cierre tiene una habilitación independiente del selector de explicaciones.
4. `node --test public/scripts/check-n1u21.4e.mjs public/scripts/check-n1u21.4c.mjs public/scripts/check-n1u21.4d.mjs public/scripts/check-n1u21.4b.mjs public/scripts/check-n1u21.4a.mjs public/scripts/check-n1u21.2a.mjs` (sin banderas fixture en la instalación completa).

## Flujo

Concluir el paseo y abrir «Reflexionar sobre el paseo · Sol 6.2» en el modal. «Buscar conclusión guardada» realiza una búsqueda de solo lectura. HTTP 404 ofrece «Generar conclusión con Sol 6.2» (una llamada explícita, posiblemente facturable, una generación del cupo interno si es válida). HTTP 503 si MariaDB no responde: no genera a ciegas. El botón de generación vuelve a comprobar la memoria antes de reservar cupo. No hay sustitución automática de Sol. No se requiere generar previamente un subgrafo de Luna.

Cada expediente se reconstruye con los pasos efectivamente recorridos: lectura editorial calculada de nuevo, resultados verificados en la sesión firmada o variante concreta de `paseo_explicaciones`. El navegador aporta IDs, nunca respuestas ni pasajes como fuente. Se normalizan las etiquetas [E1] a identidades de párrafo. La huella incluye preguntas, orden, respuestas, fuentes bilingües, contexto semántico, corpus, catálogo, bibliografía y prompt. No depende de la sesión. Dos explicaciones distintas no comparten huella. Las conclusiones canónicas se recuperan aun sin cupo; se prefieren las aprobadas, luego las propuestas recientes. Si una variante de explicación recuperada fue retirada, el cierre se bloquea y debe reconstruirse el recorrido. Las preguntas libres se conservan únicamente en una caché efímera de la sesión (no en la nueva tabla). Esto no cambia la política de auditoría previa.

La síntesis, distinciones, preguntas abiertas, lecturas y orientaciones bibliográficas se validan estructuralmente. Los IDs de lecturas y bibliografía pertenecen al inventario del expediente. No se demuestra la corrección filosófica del texto libre generado; siempre se indica su estado editorial. Los pasajes disponibles en esta versión son los recuperados por el paseo (incluidas evidencias de origen y destino de sus transiciones), no el libro completo ni otros libros. Se muestran sus párrafos bilingües completos, no traducciones aisladas de anclas. Sol puede sugerir hasta cinco lecturas y cuatro referencias bibliográficas.

Repertorio inicial (identidades bibliográficas, no interpretación atribuida): Ackrill, *Aristotle on Eudaimonia* (Oxford: https://academic.oup.com/book/50048/chapter-abstract/422382910); Kraut, *Aristotle on the Human Good* (1989; bibliografía SEP: https://plato.stanford.edu/entries/aristotle-ethics/index.html); Gómez-Lobo, *The Ergon Inference*, Phronesis 34 (1989), 170–184 (https://www.jstor.org/stable/4182329); Berti, *Saggezza o filosofia pratica?* (2005; https://www.openstarts.units.it/items/fefb6369-fc51-4fed-89e1-2d8ac6e7a3b7); Blair, *Energeia and Entelecheia: Act in Aristotle* (1992; https://cbra.library.utoronto.ca/items/show/13034). No se incorporan obras inventadas ni tesis de autores no comprobadas.

## Prueba de persistencia

En lectura editorial: felicidad → «¿En qué sentido es un principio?» → «¿Puede el bien común ser llamado divino?». Concluir, buscar, generar si no existe. Comprobar síntesis, lecturas y bibliografía. Abrir un párrafo recomendado. Revisar:

```sql
SELECT id, tema, modelo, estado_editorial, tokens_entrada, tokens_salida, creado_en
FROM paseo_conclusiones ORDER BY id DESC LIMIT 10;
```

La fila nueva debe estar `propuesto`. Repetir exactamente el mismo recorrido editorial después de reiniciar Express, buscar la conclusión. Debe mostrar «Recuperado sin nueva generación» y el contador no debe disminuir. Comprobar que el número de filas no cambió. Repetir con explicaciones IA almacenadas mediante modo reutilizar: se usará la variante exacta; si es distinta de la del paseo anterior, se trata de otro expediente. Si falla la escritura después de una generación válida, la conclusión se muestra con aviso, no se afirma que quedó guardada; la generación válida consume cupo interno.

## Próxima fase: Sol → Luna

La tabla contiene `nucleos_json`, `revision_corpus`, `revision_catalogo`, `sha256_texto`, `prompt_version`, `expediente_json`, `conclusion_json` y estado editorial. Permitirá recuperar por núcleos relacionados, no solo por la huella del paseo. No se inyectan todavía conclusiones en los prompts de Luna. En el próximo incremento diseñar recuperación de un conjunto pequeño de conclusiones aprobadas, verificar sus huellas y vigencia, distinguir interpretación secundaria de fuentes aristotélicas, incorporar IDs/versiones de las conclusiones recuperadas al fingerprint de `paseo_explicaciones` y auditar procedencia. No promover automáticamente propuestas ni incluir preguntas libres. El corpus y las evidencias primarias tienen prioridad. La reutilización del cierre exacto admite propuestas expresamente señaladas; la recuperación editorial para Luna será más estricta. No se modifica el curador de subgrafos.

## Validación y límites

12 pruebas nuevas; 52 regresiones de curaduría, evaluación, exploración y Cypher; 11 pruebas unitarias de memoria de explicaciones, una prueba de pasarela omitida en el entorno reconstruido. Pruebas de sintaxis y aplicación/reversión del parche. Los tres archivos existentes modificados (vista Paseos, memoria y rutas) se reconstruyeron y cotejaron con hashes GitHub; gateway se modificó con fragmentos exactos (no se dispuso del servidor completo). Se utilizó un doble de MariaDB y respuestas simuladas. No se ejecutó la migración en una base real, ni Express completo, ni el navegador, ni llamadas autenticadas a Sol. El resultado de generación real y la persistencia deben comprobarse localmente. No hay cambios remotos. El próximo PDF podrá utilizar el contrato de salida del cierre; no se ha implementado todavía.
