# Ágora · N1-U.19.3.6b — Diálogo con las articulaciones

## Base y alcance

Requiere N1-U.19.3.6a y 19.3.5f instalados. Rama `updating`: se cotejaron los blobs de `public/js/views/labSemanticQueryView.js` (004b18b5cae81e5ad9d8d3d895a3a73977db73aa), `public/js/lab/semanticQuery.js` (bb82c364b202de9cd145613ceca56bc12e38892d) y los fragmentos de `src/llm/gateway.js` (6aa906888739252f01188773a4d826b0e5a32543). El parche amplía la tarjeta existente, no añade otra. No modifica corpus, traducción, tagueo, árboles ni esquema de MariaDB. Se reutilizan sesión, límite de generaciones, rate limit, configuración OpenRouter y auditoría existentes. La fórmula «virtud completa en una vida entera» se conserva en el prompt previo.

## Uso

1. Entrar a Laboratorio → Consultas semánticas. Ejecutar la consulta de lógos, escribir «¿Cómo se distingue lógos como argumento, razón y palabra?» y pulsar **Dialogar con esta consulta**. La pregunta y el patrón son los únicos insumos de contenido de la petición al servidor; se envían también revisión, hash e ID de solicitud.
2. Alternativamente, escribir «¿Qué significa la felicidad como principio?» y pulsar **Elegir consulta y dialogar**. El LLM recibe la pregunta, cuatro patrones fijos y el inventario de UIDs/núcleos (formulaciones editoriales). Propone una sola consulta como JSON estricto, con LIMIT 1–12. El servidor valida y ejecuta; si no hay resultados, no se produce una respuesta sin contexto.
3. Inspeccionar el patrón realmente ejecutado y los párrafos bilingües bajo la respuesta. El desplegable **Expediente técnico (opcional)** mantiene la exportación JSON local de las consultas manuales para investigación y revisión. La exportación no llama al LLM.

## Seguridad y procedencia

- Nuevo modo `semantica` de `POST /api/llm/chat`; no acepta el modo en `/chat/stream`. No se crea otra sesión ni se necesita otra API key. El modo manual llama una vez al proveedor; el automático llama hasta dos veces (plan y respuesta). Una respuesta válida consume una generación del cupo de sesión, y cada llamada cuenta para el límite temporal existente. Una llamada fallida o rechazada puede tener costo del proveedor aunque no consuma una generación de sesión.
- El servidor usa `servicioCorpus.obtener()` y `config.publicDir`, comprueba revisión, SHA-256 UTF-8 del texto del snapshot, identidad de párrafo, referencias, contrato, horizontes, grafo y sentido candidato. Reconstruye los datos con `runSemanticQuery` y `buildSemanticContext`; no confía en expediente, citas o historial suministrados por el cliente. No ejecuta Cypher externo ni SQL de escritura. Si la revisión o hash cambian, recargar. No eludir errores de integridad.
- El contexto está acotado a doce filas y 60.000 caracteres; si se excede, reducir LIMIT. Los estados editoriales, manifestaciones implícitas, candidatos, límites y transiciones se conservan. Las etiquetas [E...] identifican párrafos bilingües completos y se asignan en servidor. El patrón de consulta y la procedencia se muestran bajo la respuesta.
- Se comprueba que haya al menos una etiqueta de cita [E...] y que las etiquetas exactas empleadas pertenezcan al contexto. Esta comprobación no certifica que el contenido de cada afirmación esté fundamentado, ni que toda referencia Bekker escrita libremente sea correcta. La revisión filosófica continúa siendo necesaria. Se usa respuesta completa antes de mostrarla; streaming, diálogo acumulativo y selección de continuaciones se difieren.
- Si la auditoría está habilitada, se guarda el registro de interacción y una traza compacta en `grafo_json` (requiere las migraciones de auditoría existentes), no el expediente bilingüe completo. La evaluación editorial se mantiene separada. No se agrega una migración. El proveedor recibe la pregunta y los datos de catálogo necesarios para planificar y responder; no recibe claves de MariaDB ni cookies de sesión. No usar preguntas con información confidencial.

## Instalación

Desde la raíz del repositorio, con 19.3.6a instalado:

```bat
git apply --check agora-n1u1936b-dialogo-semantico.patch
git apply agora-n1u1936b-dialogo-semantico.patch
node --test public/scripts/check-n1u1936a.mjs public/scripts/check-n1u1936b.mjs
node --test test/llm/n1u1936b.test.mjs
```

Reiniciar el servidor Node con el procedimiento habitual (hay cambios en backend), comprobar que `OPENROUTER_API_KEY` y el modelo están configurados, recargar el navegador con Ctrl+F5. Probar primero modo manual, luego automático. El automático no exige que el usuario ejecute previamente una consulta; puede quedar sin plan válido con algunos modelos y en tal caso usar el manual. Para la prueba de integración se usa un proveedor simulado, sin consumo real. Si el parche no aplica, no forzarlo: revisar `git status` y la versión base. Para revertir, tras verificar que no se editaron los mismos archivos, `git apply -R --check agora-n1u1936b-dialogo-semantico.patch` y `git apply -R agora-n1u1936b-dialogo-semantico.patch`; reiniciar Node.

## Validación de entrega y pendientes

Se ejecutaron las nueve pruebas sintéticas de 19.3.6a y las diez nuevas pruebas del módulo semántico (19 aprobadas; una prueba del catálogo completo omitida por no disponer del clon). Sintaxis de módulo, vista y prueba de integración comprobadas con Node 22. La aplicación/reversión del parche se verificó contra la vista exacta y los fragmentos del gateway remoto, no contra el archivo completo o un clon del repositorio. Las cuatro pruebas de la pasarela se incluyen para ejecución en la instalación real: no se afirman superadas aquí. No se ha llamado a OpenRouter, conectado a MariaDB ni probado el navegador. No se modificó GitHub directamente. En la fase siguiente conviene revisar la organización de todas las tarjetas del Laboratorio antes de añadir más interfaces; 19.3.6c (continuidad semántica) y 19.4 (grafos sincrónicos) quedan en el itinerario.
