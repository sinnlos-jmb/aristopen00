# Ágora · N1-U.22.1b — Investigación mediante grafos reales

Base: rama `updating`, commit `2f74f9b5a27403bd060e92833f6a1b02b9b0b8ec` (22.1a.2). Piloto de solo lectura, sin agentes, dependencias nuevas, cambios en MariaDB ni modificación de Paseos. Conservá `AGORA_BOT_LAB_ENABLED=1`.

## Instalación

```powershell
git apply --check agora-n1u22.1b-investigacion-grafos.patch
git apply agora-n1u22.1b-investigacion-grafos.patch
node --test public/scripts/check-n1u22.1a.mjs public/scripts/check-n1u22.1a.1.mjs public/scripts/check-n1u22.1a.2.mjs public/scripts/check-n1u22.1b.mjs
```

Reiniciar Express y recargar (Ctrl+F5). Abrir `/#/lab/bots`. Encabezado esperado: `N1-U.22.1b`. Para revertir: `git apply -R --check` y `git apply -R` con el mismo parche, si no hubo cambios posteriores incompatibles.

## Modalidades

- **Libre / contexto manual:** conserva una sola llamada al proveedor, incluso si se agrega material manualmente o se incluye la bibliografía curada.
- **Investigar grafos de Ágora:** activa un ciclo acotado de planificación y ejecución de solo lectura. El mismo modelo y los mismos parámetros seleccionados se utilizan para la investigación y la respuesta. No depende de que el proveedor soporte llamadas nativas a herramientas. La función Maestro/Investigador determina el contexto de la respuesta, no cambia los permisos de lectura.

El servidor obtiene una revisión activa del servicio de corpus y verifica el hash textual y las incidencias de integridad mediante las funciones semánticas existentes. Cuando es compatible, también carga la red editorial de fichas del piloto N1-U.18.2 y su índice de evidencias. Si falla la carga semántica, la solicitud se detiene antes de contactar al proveedor; si solo falla la red editorial, la traza lo indica y se trabaja únicamente con el catálogo semántico. Alcance actual: Libro I, los núcleos y manifestaciones registrados y las fichas y apoyos de esa red piloto. No es acceso irrestricto al grafo universal, a MariaDB ni a documentos de Google Docs.

## Ciclo y contrato interno

1. El investigador recibe la pregunta, antecedentes acotados, inventario de núcleos, conceptos y fichas, y patrones de operaciones admitidas.
2. Propone hasta dos operaciones por ronda en JSON `{"consultas":[...]}`. El servidor valida las operaciones y las ejecuta con `parseSemanticPlan`, `reconstructSemanticContext` y `runGraphTool`. El modelo no ejecuta SQL, Cypher externo ni código. Los resultados conservan las direcciones y la procedencia editorial; una continuación no constituye una deducción.
3. En la segunda ronda, el investigador recibe los resultados de las consultas ejecutadas y vistas previas de las fuentes, y puede solicitar otras operaciones. `{"consultas":[]}` finaliza la planificación. Un plan mal formado o truncado detiene la planificación sin reintentar. Las operaciones duplicadas, rechazadas o excesivas se señalan en la traza.
4. Se entregan los materiales recuperados al bot que responde. Los prompts de planificación no se incorporan como instrucciones conversacionales. La respuesta puede ser texto, JSON o una propuesta Cytoscape con el contrato anterior de etiquetas breves, fichas y `parentId`.

Operaciones: `semantica` (los patrones de manifestaciones, relaciones, evidencias y continuaciones ya existentes; LIMIT 1–12), `ficha`, `subgrafo` (profundidad 1–2), `camino` (hasta tres aristas, según el motor existente) y `evidencia` (hasta cuatro apoyos registrados). Las operaciones editoriales requieren que la red esté disponible. La traza diferencia consultas ejecutadas de rechazadas; en el piloto no se separa el rechazo por falta de resultados de otros rechazos de consulta. Máximo dos rondas, cuatro operaciones, doce fuentes bilingües y 60 000 caracteres serializados de contexto recuperado. Se conservan fuentes completas según su unidad documental, sin recortar las citas en el conjunto final; una operación que excede el presupuesto se descarta como unidad. Las vistas previas para planificar sí pueden estar recortadas. Se deduplican operaciones idénticas y fuentes por identidad; si un mismo ID presenta textos distintos, se rechaza la operación. No hay escrituras en el catálogo.

## Presentación, procedencia y consumo

La respuesta final se distingue de **Investigación documental · consultas y fuentes**. Este apartado muestra revisión, disponibilidad de la red editorial, rondas, operaciones, resultados reales, identidades y texto bilingüe, y consumo por llamada. La respuesta Cytoscape sigue siendo una propuesta de IA: sus IDs y aristas no se certifican como pertenecientes al catálogo. Las etiquetas `[Tn]` identifican fuentes del turno actual. Se comprueba si las referencias remiten a una fuente recuperada, no la literalidad automática de las citas ni la validez de las inferencias. Sin evidencia recuperada, se informa en la traza y la explicación no debe presentarse como respaldada por citas verificadas. Se preservan las dos repreguntas, pero cada una investiga de nuevo; cambiar modalidad, configuración, sesión o revisión invalida la continuidad correspondiente.

El modo grafo puede generar hasta tres llamadas facturables por solicitud (dos de planificación y una de respuesta), todas sujetas al límite de tasa existente. Cada solicitud con respuesta consume un cupo del Banco; el campo `usage` mantiene el consumo de la respuesta final y `researchUsage`/`research.planning` informan el consumo de planificación, si el proveedor lo informa. El presupuesto de salida seleccionado se aplica a cada llamada, no al conjunto. Si falla una llamada tras la planificación, se libera la reserva de cupo como antes, pero puede haber cargos externos; no se reintenta automáticamente ni se cambia de proveedor. La repetición idempotente de una solicitud completada no genera nuevas llamadas. Los resultados y trazas se conservan únicamente en la memoria efímera de la sesión y se pueden exportar manualmente. Los materiales recuperados se envían al proveedor elegido, no las credenciales ni las tablas de archivo personal.

## Experimento comparativo sugerido

Usar la misma pregunta, modelo, contexto de Maestro, parámetros y formato texto en dos pruebas independientes, con bibliografía desactivada inicialmente para aislar el efecto del acceso a grafos:

> ¿Qué diferencia hay entre érgon y enérgeia, y cómo se articulan en la definición aristotélica de felicidad?

- Libre: una llamada; sirve como referencia.
- Investigar grafos: buscar si el modelo llega a `n04` y a `EN:1:p27`, si recupera otros pasajes pertinentes, y si aprovecha realmente lo leído. Son resultados esperados para evaluar, no resultados de una ejecución real ni rutas impuestas.
- Repetir con Terra y Sol y luego con formato Cytoscape. Evaluar pertinencia, fidelidad textual, distinciones, fluidez, calidad gráfica, consultas, latencia y consumo. Para aislar la calidad gráfica, comparar el mismo formato entre modelos y no cambiar simultáneamente el prompt.
- Repreguntar: «¿Qué distingue adquirir una virtud de ejercerla?». No exigir al catálogo del Libro I una respuesta documental completa sobre la habituación del Libro II; el modelo debe reconocer cuándo falta cobertura.

## Validación y pendientes

43 pruebas unitarias superadas (12 nuevas y 31 previas), sobre reconstrucción parcial; las nuevas simulan el proveedor, el cargador documental y las funciones de consulta. Se cotejaron los blobs modificados del Banco con GitHub; los bloques de integración de `gateway.js` se verificaron contra el contexto exacto del commit, no un clon completo. Pendiente: prueba real de Express, carga desde MariaDB, gramática y red con el catálogo instalado, navegador, Cytoscape y proveedores. No se modificó el repositorio remoto.

Próximo incremento: 22.2, FAQ con subnodos desplegables y fichas compactas. Mantener en la revisión general, antes de pasar al Libro II, un recorrido de todos los experimentos del Lab; pulir expresividad, navegación, calidad de conversación y selección de bibliografía secundaria de Sol (citar solo lo que contribuya, incluso ninguna referencia). Más adelante: trayectos temáticos, rotondas y agentes/orquestador, acceso autorizado de solo lectura a MariaDB y Google Docs, sin exponer archivos personales ni credenciales al modelo.
