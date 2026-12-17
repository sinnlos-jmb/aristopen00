# Ágora · 22.7b.4a — Cypher Playground

**Base:** rama `updating`, commit `7ba3544b06429e0f91074908d9e0ac78c1418f4f`.

## Objetivo y alcance

Primer playground de consultas libres dentro de la ficha comparativa del érgon, sin crear otra ruta ni otro catálogo de experimentos. La solapa Cypher y el botón «Cypher · consultar esta red» reutilizan los modelos comprobados de 3a-r2, 3b y 3c. No se modifica MariaDB, GitHub, el tagueo ni los catálogos JSON. No hay llamada a LLM, Neo4j, `eval` ni persistencia de consultas.

Dos ámbitos:
- **Catálogo completo del érgon**: cuatro fichas, cinco articulaciones, trece proposiciones, siete nexos, dos núcleos y sus referencias disponibles. Incluye léxico, ocurrencias, sintagmas, fuentes, evidencias, unidad, momentos, subunidades, manifestaciones, conceptos y sentidos recuperados del modelo validado. No equivale al catálogo completo de Ágora.
- **Grafo actualmente desplegado**: exactamente la proyección de la red al salir de la solapa Red de fichas. Respeta ramas expandidas y el ajuste de visualización de nexos. No incorpora entidades externas al visor.

Las relaciones de pertenencia, procedencia, sintaxis, apoyo y determinación conservan sus diferencias. `USA_LEXEMA` es un índice derivado de ocurrencias/alineaciones, no una equivalencia semántica. Las relaciones contextuales se proyectan de las manifestaciones registradas en los núcleos referenciados, no se infieren por coaparición. Los IDs de visualización de evidencias, momentos y nexos son compuestos; no son altas de entidades canónicas. El nexo conserva el conjunto completo de entradas aunque un camino devuelto solo contenga una. No se atribuye validez formal ni se cierra el argumento abierto.

## Sintaxis

Subconjunto local de Cypher, con palabras clave y etiquetas sensibles a mayúsculas. Un solo MATCH con nodo inicial y hasta seis relaciones explícitas, directas o inversas; etiquetas de nodo opcionales, nombres de variables obligatorios para nodos, opcionales para relaciones. WHERE opcional con hasta ocho igualdades de propiedades a texto entre comillas simples o enteros no negativos, combinadas por AND. RETURN de variables o propiedades, DISTINCT opcional y LIMIT 1–50 (20 por defecto). Longitud máxima 2500 caracteres y presupuesto de recorrido de 200 000 pasos. No admite mutaciones, llamadas, múltiples MATCH, OR, agregaciones, ORDER BY, UNION ni caminos de longitud variable. No pretende implementar toda la especificación de Cypher.

Ejemplo inicial:

```cypher
MATCH (p:Proposicion)
RETURN p.id, p.formulacion LIMIT 20
```

Roles locales de una proposición:

```cypher
MATCH (a:Articulacion)-[r:CONTIENE_PROPOSICION]->(p:Proposicion)
WHERE p.id = 'prop.ach89.menor'
RETURN a.id, r.rol, p.formulacion
```

Núcleo gramatical del sujeto:

```cypher
MATCH (p:Proposicion)-[:SUJETO]->(s:Sintagma)
-[:NUCLEO_GRAMATICAL]->(o:Ocurrencia)-[:TIENE_LEXEMA]->(l:Lexema)
WHERE l.id = 'lex.es.funcion'
RETURN p.id, p.formulacion, l.lema
```

La solapa ofrece ocho ejemplos editables con explicación, inventario de etiquetas y relaciones, resultados tabulares, caminos recuperados, JSON con revisión y huella, y visualización opcional de coincidencias con la biblioteca Cytoscape existente. Con DISTINCT se conserva un camino representativo por fila distinta; no se exportan todos los caminos equivalentes. El total se calcula antes de LIMIT. Un resultado vacío no afirma inexistencia fuera de su ámbito. Los botones Ver en red revelan nodos existentes explícitamente; no incorporan entidades ni cambian automáticamente la cámara. El grafo de resultados es una vista temporal y no modifica el original. Se conservan texto, ámbito y últimas diez consultas de la instancia de ficha entre solapas; no se conserva el resultado ejecutado al cambiar de solapa. No hay exportación automática a servicios ni almacenamiento permanente.

## Instalación

Extraer el ZIP en la raíz del repositorio. Ejecutar:

```sh
node agora-cypher-22.7b.4a/instalar-22.7b.4a.mjs
git apply --check agora-cypher-22.7b.4a.patch
git apply agora-cypher-22.7b.4a.patch
```

El instalador comprueba 12 hashes Git originales, ausencia de archivos nuevos y `git apply --check`, y copia el parche ya generado a la raíz. No modifica el código por sí mismo ni sobrescribe un parche diferente. El parche directo también está disponible por separado.

Archivos nuevos: `public/js/lab/ergonQueryGraph.js`, `public/js/lab/ergonCypher.js`, `public/js/lab/ergonCypherView.js`, `public/scripts/check-ergon-cypher.mjs`. Modificado: `public/js/views/labErgonSheetView.js`.

## Pruebas y límites

Ejecutadas realmente 50 pruebas Node después de aplicar el parche a un árbol parcial: 13 del motor/proyección + 3 de vista con DOM simulado + 12 de argumentos + 22 de proposiciones. Los 12 archivos comprobados por el instalador tenían los hashes exactos del commit de referencia. Los tres catálogos JSON son los originales; la instantánea documental de pruebas es sintética y las pruebas de UI utilizan dobles de DOM/Cytoscape. No se ha ejecutado la SPA completa, ni probado en el navegador real ni consultado MariaDB. No se ha modificado el remoto.

```sh
node --test public/scripts/check-ergon-cypher.mjs public/scripts/check-argument-pilot.mjs public/scripts/check-proposition-pilot.mjs public/scripts/check-ergon-comparative-sheet.mjs public/scripts/check-education-sheet-viewport.mjs public/scripts/check-lab-unification.mjs
```

Las últimas tres suites se incluyen en la validación local recomendada, no en el recuento de las 50 pruebas realizadas aquí. En el navegador abrir `/#/lab/ficha-ergon`, ejecutar los ocho ejemplos en Catálogo completo, luego probar el ámbito Visible con ramas retraídas/abiertas y nexos desactivados. Probar un error de sintaxis y una consulta de escritura rechazada. Verificar el grafo opcional, la navegación Ver en red, el zoom y posición previos, e historial al alternar pestañas. Salir durante la carga del visor y comprobar que no se monta tardíamente.

## Próximos pasos

Generalizar la solapa y el adaptador al resto de los grafos (sin sustituir aún sus consultas semánticas existentes), enriquecer gradualmente el lenguaje según necesidades comprobadas, recuperar consultas y preparar contexto para modelos de lenguaje preservando procedencia y consentimiento. Posponer el repaso estético general hasta consolidar las funciones. La gramática generativa y el lenguaje del pensamiento siguen siendo un horizonte de largo plazo, no dependencias de este incremento.

Convención acordada: `r.a.` = repositorio actualizado. Consultar el commit antes de cada incremento. No escribir remotamente sin autorización.
