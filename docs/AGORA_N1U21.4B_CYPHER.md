# Ágora · N1-U.21.4b · Del paseo a la consulta Cypher

## Instalación
Base: 21.4a.1. Extraer el ZIP en la raíz de aristopen.

```bat
git apply --check agora-n1u21.4b-cypher.patch
git apply agora-n1u21.4b-cypher.patch
node --test public/scripts/check-n1u21.4b.mjs public/scripts/check-n1u1936a.mjs
```

Recargar Ctrl+F5. Encabezado N1-U.21.4b · piloto. No requiere migraciones, cambios del .env ni llamadas a IA. No modifica la selección de proveedores.

## Comportamiento
- Concluir un paseo; seleccionar un paso y pulsar «Preparar consulta Cypher» en el inspector. Se abre un panel independiente con una consulta de evidencias preparada. Se puede elegir la consulta de relaciones contextuales o de continuaciones; la preparación no ejecuta nada.
- Para un concepto con UID estático o funcional, se prepara la consulta de manifestaciones; una arista guiada permite consultar la transición concreta. Las fichas y enlaces de pregunta propia no tienen una plantilla directa en esta gramática.
- El usuario puede editar el texto o elegir uno de los cuatro ejemplos del motor existente. «Ejecutar consulta» ejecuta runSemanticQuery en el navegador sobre el catálogo activo; no hay acceso a Neo4j, SQL ni escritura. LIMIT 1–50. No se amplía la gramática en este incremento.
- El resultado muestra total de filas, truncamiento, nodos y aristas. Cytoscape proyecta solo el patrón efectivamente recuperado, sin crear vínculos por coincidencias. La lista permite inspeccionar los registros incluso sin el visor. Las identidades canónicas se preservan. Seleccionar un núcleo o concepto del resultado permite preparar otra consulta.
- El subgrafo de consulta es independiente del camino recorrido. El cierre del modal destruye ambos visores; no se guardan consultas en MariaDB. La expansión y las posiciones del grafo principal no se modifican al consultar.
- El panel y el grafo de consulta respetan el tema mediante las mismas paletas de 21.4a.1.

## Prueba manual
1. Lectura editorial, El sentido de nuestras acciones, ¿Cuál es nuestra actividad propia?, ¿Qué significa realizarla bien? Concluir paseo.
2. Seleccionar el primer paso (n06). Preparar evidencias y ejecutar. Inspeccionar un nodo y una arista; comprobar la subunidad y el ancla.
3. Elegir continuaciones y ejecutar. Confirmar que las flechas salen de n06. Cambiar LIMIT a 1 y comprobar el aviso de truncamiento si hay más filas.
4. Seleccionar una arista guiada del grafo principal; preparar transición elegida y ejecutar. Confirmar los extremos y las propiedades editoriales.
5. Desplegar conceptos desde el grafo principal, elegir un concepto con UID exacto, consultar manifestaciones. Si no hay filas, comprobar que no aparece un grafo inventado.
6. Intentar `MATCH (n) DETACH DELETE n`: debe rechazarse. Ejecutar otra consulta válida y cerrar el panel. El grafo principal y sus posiciones deben permanecer intactos.
7. Probar el tema claro y oscuro; cerrar el modal y retomar el paseo. No se solicita generación ni cambia el cupo.

## Verificación efectuada
Node v22.16.0: 11 pruebas nuevas superadas; 9 regresiones superadas y 1 omitida (fixture de catálogo instalado no presente). Sintaxis JS comprobada. Se reconstruyeron los archivos base de los parches previos: labPaseosView.js coincide con SHA Git 33a3ecf9529494956ed38d32ef45f6537bfbb55f; paseoGraphView.js con d60ff0005858b5bcc949958e6c83978507d0d0c7; semanticQuery.js (sin cambios) con f43731b278d5bae0d84d78ff14a009cf932b460f. No se ejecutó el navegador ni el servidor real ni se accedió a MariaDB. Pendiente prueba visual y de integración local.

## Plan actualizado (propuesta, no implementado en este parche)
- 21.4c: Luna selecciona un subgrafo de fichas candidatas verificadas, hasta cinco inicialmente; alternancia editorial/IA sin regeneración ni pérdida de pasos. Las justificaciones son propuestas, no aristas nuevas. Caché por huella y revisión; consentimiento explícito.
- 21.4d: evaluar selección, redundancia y fidelidad, con casos de prueba y el mismo expediente.
- 21.4e: cierre reflexivo con GPT-6.2 Sol. Botón explícito «Reflexionar sobre el paseo con Sol» en el modal, no automático ni con sustitución de modelo. Mantener separado del selector ordinario de Paseos. Una llamada a Responses API, presupuesto y timeout en .env, aviso de costo/cupo. Resumen del movimiento de investigación sin atribuir tesis al lector; 2–4 pasajes para lectura detenida elegidos entre identidades bilingües verificadas de EN I, con referencia Bekker y motivo; preguntas que permanecen abiertas; 0–2 orientaciones bibliográficas o debates. No afirmar que expertos debatieron directamente si solo se comparan posiciones. Ackrill/Kraut, Gómez-Lobo, Berti y Blair son candidatos editoriales aportados por el usuario; identificar textos y tesis exactas mediante comprobación antes de publicar. No inventar título, página, DOI, cita o posición; si falta catálogo bibliográfico validado, marcar una orientación como pendiente de comprobación o no ofrecerla. No incorporar sugerencias a la KB automáticamente. Si se permite reutilización, huella del paseo, corpus, catálogo, versión de prompt, modelo y referencias bibliográficas. Separar resumen de una opinión del modelo y de la posterior aprobación editorial. La selección de pasajes debe reconstruirse desde MariaDB activa; no permitir citas que no se encuentren en las fuentes verificadas. La respuesta de Sol será una síntesis, no sustituto de la lectura.
- 21.5: PDF y glosario, incluir el cierre reflexivo si existe y su procedencia. Sin regeneración al exportar.
- 21.6a/b: mini-enigmas y enigmas aporéticos.
- 21.7: consolidación pública.
- Etapa transversal posterior: curado de nodos, aristas y fichas; jerarquías viales relativas al recorrido, orientaciones (iniciación, pintoresco, lógica, metafísica, teología, léxico/traducción, bibliografía), complejidad y contextualización. No alterar la KB mientras evaluamos el piloto.
