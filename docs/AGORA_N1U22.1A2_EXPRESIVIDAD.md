# Ágora · N1-U.22.1a.2 — Expresividad gráfica y continuidad

Base: commit `471fc6dc6f3dd332e2b4970fbc0780cffe62abe0` (22.1a.1). No modifica Paseos, MariaDB, el catálogo editorial ni la tipografía de otros experimentos. Sin dependencias nuevas. Conservá `AGORA_BOT_LAB_ENABLED=1`.

## Instalación

```powershell
git apply --check agora-n1u22.1a.2-expresividad.patch
git apply agora-n1u22.1a.2-expresividad.patch
node --test public/scripts/check-n1u22.1a.mjs public/scripts/check-n1u22.1a.1.mjs public/scripts/check-n1u22.1a.2.mjs
```

Reiniciar Express y recargar (Ctrl+F5). Encabezado esperado: `N1-U.22.1a.2`. Para revertir, usar `git apply -R --check` y luego `git apply -R` con el mismo archivo, siempre que no haya cambios locales posteriores incompatibles.

## Contrato gráfico

Se conserva `{"elements":[{"data":{...}}]}`. Se agrega `ficha` (texto plano opcional en nodos y aristas, hasta 2000 caracteres) y `parentId` (opcional, solo nodos). Ejemplo:

```json
{"elements":[
  {"data":{"id":"n1","label":"Felicidad","ficha":"Actividad del alma según la virtud completa en una vida entera."}},
  {"data":{"id":"n2","label":"Actividad","parentId":"n1","ficha":"Ejercicio efectivo, no mera posesión."}},
  {"data":{"id":"n3","label":"Vida entera"}},
  {"data":{"id":"e1","source":"n1","target":"n2","label":"consiste en","ficha":"La actividad constituye la felicidad."}},
  {"data":{"id":"e2","source":"n1","target":"n3","label":"en"}}
]}
```

- Etiquetas: hasta cuatro palabras y 42 caracteres en nodos; tres palabras y 30 caracteres en aristas. El modelo recibe estas pautas solamente para Cytoscape, no para el modo texto. Si genera una etiqueta larga (dentro del límite original de 240), se abrevia con puntos suspensivos y se antepone la expresión original a la ficha; la ficha normalizada se acota a 2000 caracteres y la salida original completa permanece en `raw`. No se hace una segunda generación ni se pretende que el recorte automático sea una nueva determinación filosófica.
- `parentId` identifica una jerarquía de exploración, no una relación filosófica. Los hijos están ocultos inicialmente; se rechazan ciclos, padres inexistentes, aristas huérfanas e identidades duplicadas. El contrato no admite estilos, HTML ni acciones arbitrarias del modelo.
- Seleccionar un nodo o arista en Cytoscape o en el selector de elementos visibles abre su ficha. Si un nodo tiene hijos, se ofrece un botón de expansión/colapso; también hay controles para expandir y colapsar todo. Se actualizan visibilidad y disposición del grafo; las aristas se muestran cuando ambos extremos son visibles. Colapsar un padre restablece las expansiones de sus descendientes. No se altera el grafo exportado. Si falla la biblioteca de dibujo, las fichas y el JSON siguen disponibles.
- Los grafos son propuestas del modelo, no consultas al catálogo ni evidencia verificada. Los resultados anteriores se conservan como texto/JSON en el banco; solo el último grafo válido se dibuja, como en 22.1a.

## Bibliografía secundaria

Se reutiliza `DIGITAL_BIBLIOGRAPHY` de `src/llm/paseoBibliography.js`, sin duplicar enlaces o textos: Gómez-Lobo, Blair, Berti y Bodéüs (cuatro fragmentos, tres documentos). El panel incluye sus enlaces de Google Docs y un selector opcional (activado por defecto en la interfaz, desactivado si una petición API antigua no incluye el campo). Al activarlo se envían los fragmentos curados, su orientación editorial y enlaces al proveedor seleccionado. La instrucción pide usar solo lo pertinente y no atribuir tesis generales a partir de fragmentos. No se abre Google Docs ni se obtiene automáticamente texto completo, no se añaden credenciales ni se cambian permisos de compartición. Se pueden pegar extractos adicionales en el contexto editable. En la futura etapa de investigación, diseñar un acceso de lectura autorizado para documentos completos y selección de pasajes antes del tagueo definitivo. La bibliografía está separada de la instrucción editable y su selección forma parte de la identidad de la conversación.

## Continuidad

Se habilitan dos repreguntas sucesivas en la misma conversación (tres generaciones como máximo por cadena), en texto, JSON y Cytoscape. Después de una respuesta válida la interfaz selecciona continuar por defecto, si quedan repreguntas, pero permite iniciar una nueva prueba. Se preserva modelo, función, formato, contexto, bibliografía y parámetros; cambiar esos elementos obliga a iniciar otra conversación. El backend comprueba la identidad del antecedente y el límite de profundidad. Como antes, un antecedente inválido, truncado, expirado o de otra sesión no se reutiliza; se mantiene el límite de 36000 caracteres del historial. Cada generación consume un cupo y puede tener costo de API. Expandir/colapsar fichas no consume cupos. No se archivan los experimentos automáticamente.

## Protocolo de prueba manual

1. Generar con Sol un grafo sobre la felicidad, comprobando etiquetas cortas y fichas de nodos/aristas.
2. Pedir un grafo con dos niveles de subnodos y comprobar que solo se ven las raíces inicialmente. Expandir, seleccionar fichas, colapsar, expandir todo y restaurar.
3. Revisar el JSON y la salida original exportada; verificar que una abreviación no borra el sentido de la etiqueta original.
4. Hacer dos repreguntas, por ejemplo pedir agregar `érgon` y después distinguir `érgon` de `enérgeia`. Comprobar antecedentes 1 y 2 y el aviso de final de conversación. Repetir en texto o JSON. Confirmar que se puede iniciar una prueba independiente.
5. Abrir los enlaces de bibliografía desde el navegador; generar con materiales activados y desactivados. No se presupone acceso del modelo al documento completo.
6. Verificar Sol directo, tamaño de letra, cupos y comportamiento habitual de Paseos.

## Tareas reservadas para la revisión y etapas siguientes

- 22.1b: acceso investigador a grafos reales, nodos, aristas, textos y fichas; comparar con el modo libre. No confundir identidades inventadas por el modelo con identidades del catálogo.
- 22.2: reutilizar este patrón de exploración para subnodos de FAQ y fichas editoriales compactas, sin trasladar directamente las propuestas experimentales al repertorio aprobado.
- Bibliografía: acceso autorizado a documentos de Google Docs, selección contextual de fragmentos y posterior tagueo; Sol debe seleccionar solo comentaristas que aporten a la pregunta, incluso ninguno. Revisar también el cierre general de Paseos, que no se modifica aquí.
- Etapa de agentes: diseñar una herramienta de consulta de MariaDB de solo lectura y alcance explícito, con credenciales restringidas en el servidor, operaciones parametrizadas y permitidas (inventario del esquema editorial, buscar conceptos, unidades/subunidades, fichas y pasajes), límites de filas y tiempo, y trazabilidad. No exponer SQL libre, credenciales ni tablas de preguntas privadas; no permitir escritura directa. Agregar o corregir relaciones será una propuesta revisable. Integración posterior con consulta de grafos y orquestador; no se implementan agentes en este incremento.

## Validación y alcance

31 pruebas unitarias superadas (10 nuevas y 21 anteriores; se ajustó una expectativa antigua que prohibía repreguntas JSON). Proveedores y sesiones simulados. Los cuatro archivos originales modificados se reconstruyeron de los parches previos y se cotejaron mediante los SHA de Git devueltos por GitHub para el commit 471fc6d. Se reconstruyeron los adaptadores necesarios y la bibliografía a partir de los archivos consultados. Se verifica aplicación y reversión sobre esta base parcial, no sobre un clon completo. Pendiente validar la interfaz real, Cytoscape, Express, proveedores y el resto de la suite. No se ha modificado GitHub. No se reevalúan las respuestas de Sol: su texto y JSON no acompañaban las observaciones en el mensaje recibido.
