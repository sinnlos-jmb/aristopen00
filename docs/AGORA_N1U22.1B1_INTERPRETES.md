# Ágora · N1-U.22.1b.1 — Investigación de intérpretes

Base: `updating`, commit `2650d713b56458c8d352b588433c60be2c9f00c1` (22.1b). Incremento del Banco de bots, de solo lectura. Sin cambios en Paseos, MariaDB, agentes, Cypher, visores originales ni dependencias nuevas. Conservar `AGORA_BOT_LAB_ENABLED=1`.

## Instalación

```powershell
git apply --check agora-n1u22.1b.1-interpretes.patch
git apply agora-n1u22.1b.1-interpretes.patch
node --test public/scripts/check-n1u22.1a.mjs public/scripts/check-n1u22.1a.1.mjs public/scripts/check-n1u22.1a.2.mjs public/scripts/check-n1u22.1b.mjs public/scripts/check-n1u22.1b.1.mjs
```

Reiniciar Express y recargar Ctrl+F5. Abrir `/#/lab/bots`. Encabezado esperado: N1-U.22.1b.1. Para revertir, `git apply -R --check` y `git apply -R` con el mismo archivo, si no hubo cambios posteriores incompatibles.

## Modalidades

- Libre/contexto manual: una llamada, sin cargar los mapas.
- Investigar grafos de Ágora: hasta dos rondas de investigación + respuesta (máximo tres llamadas). Igual a 22.1b.
- Ágora + intérpretes (uso autorizado): agrega una llamada de planificación especializada después de la investigación primaria y antes de la respuesta (máximo cuatro llamadas). Independiente del perfil y de Maestro/Investigador. El modelo puede decidir no realizar ninguna operación secundaria. La planificación ya realizada es facturable aun si no hay operaciones. La casilla de enlaces y fragmentos de Google Docs sigue siendo independiente.

El modo de intérpretes envía al proveedor seleccionado fichas y fragmentos de las digitalizaciones locales, no el corpus completo. Usarlo solo cuando se cuente con autorización para ese tratamiento; uso interno, no publicar ni habilitar para lectores desconocidos sin revisar derechos, privacidad y controles de acceso. La selección explícita de la modalidad no sustituye la autorización de los titulares ni un sistema de consentimiento de producción. No se archivan las pruebas automáticamente en MariaDB.

## Mapas disponibles

| ID | Mapa | Nodos | Aristas |
|---|---|---:|---:|
| berti-1 | Il bene · mapa general | 27 | 28 |
| berti-2 | Il bene · propuestas superadoras | 14 | 14 |
| owens-1 | Teleology of Nature in Aristotle | 23 | 32 |
| owens-2 | Aristotle on Empedocles | 23 | 32 |
| owens-3 | Cognition a Way of Being | 23 | 32 |
| owens-4 | Aristotle’s Notion of Wisdom | 24 | 41 |
| owens-5 | Aristotle’s Definition of Soul | 27 | 56 |
| Total | | 161 | 235 |

Los archivos `public/grafos/textos/js/grafo-*.data.js` se leen con una gramática restringida de literales JS (arrays, objetos, strings, números, booleanos, null y comentarios), nunca con eval, import dinámico de su código ni VM. Se verifican IDs y extremos de aristas. El cargador usa una lista cerrada de siete archivos y los seis corpus JSON asociados, no rutas construidas a partir de instrucciones del modelo. Los mapas incompatibles aparecen en la traza como no disponibles. Si no queda ninguno, la solicitud se detiene antes de llamar al proveedor. No se importan ni ejecutan los visores HTML. La cadena de realización `berti-bien` tiene una estructura distinta y queda para su adaptador específico.

## Tercera ronda y contrato

La selección preliminar es léxica, ponderando título/etiqueta, griego y capas de ficha, sobre la pregunta actual y las anteriores. Se muestran hasta 14 candidatos y sus IDs reales, junto con un inventario de mapas y un resumen de hallazgos primarios. No se crean aristas por coincidencia léxica. La ronda acepta máximo dos operaciones; salida vacía válida, no reintento automático si el plan es incorrecto.

```json
{"consultas":[{"tipo":"ficha_interprete","grafo":"owens-2","id":"e_delta","parrafos":["12"]},{"tipo":"subgrafo_interprete","grafo":"owens-2","id":"e_formagen"}]}
```

- `buscar_interpretes` (`query`): candidatos por pertinencia léxica.
- `ficha_interprete` (`grafo`, `id`, opcional `parrafos`): ficha y capas originales. Para Owens, hasta dos párrafos remitidos; si hay 1–4 referencias válidas, selecciona por defecto los primeros dos; si el rango es mayor, hace falta seleccionar explícitamente.
- `subgrafo_interprete`: igual contrato, con hasta ocho aristas adyacentes y sus nodos, conservando dirección y ficha. No encadena relaciones como deducciones.
- `leer_interprete` (`grafo`, `ids`): hasta dos párrafos por identidad local exacta.
- `seccion_interprete` (`grafo`, `seccion`): Berti exclusivamente, devuelve los IDs de una sección y sus primeros dos párrafos. No presupone correspondencia entre los § citados en el mapa y el orden de los párrafos por sección. Esta correspondencia requiere una tabla editorial comprobada. No implementa todavía una operación específica de comparación entre grafos; el modelo puede seleccionar dos fichas distintas para confrontarlas.

El expediente secundario conserva la síntesis editorial del mapa, las capas `lectura_propia` y `contacto_con_berti`, y las remisiones; las síntesis pueden contener valoraciones mixtas, no se acreditan como palabras del comentarista. Los párrafos originales se identifican aparte con `[I1]`…`[I4]`. No se presentan como bilingües ni se mezclan con `[Tn]` (Aristóteles). Cada párrafo se limita a 3500 caracteres y se marca cuando se entrega un fragmento; máximo cuatro por solicitud, con tope adicional de 30.000 caracteres para la traza secundaria. Las etiquetas se verifican por identidad, no por literalidad. El maestro recibe materiales, no el prompt de planificación. No se exige citar un intérprete por haberlo consultado. Se conserva la traducción «virtud completa en una vida entera». Los grafos de respuesta siguen siendo propuestas, no consultas ejecutadas.

La interfaz separa las operaciones de intérpretes y los párrafos originales en un apartado propio de la traza. Exportación JSON conserva materiales y consumo de cada llamada. Se conserva el límite de dos repreguntas, revisión textual y revisión de intérpretes (hash de archivos leídos). Se sigue contando un cupo de sesión por respuesta, con control de tasa por llamada y advertencia de posibles cargos aun ante un fallo posterior.

## Nota de investigación filosófica (aportación del responsable del proyecto)

El estudio de Owens sobre Empédocles conecta con uno de los pilares de Ágora: **phúsis**. El problema es tomar en serio la lectura aristotélica que descoloca a los especialistas, en lugar de atribuirle de entrada un error elemental. La cuestión abre una vía hacia los experimentos de los enigmas y la Esfinge. Hipótesis de investigación aportada por el responsable del proyecto: para resolver el enigma de la lectura aristotélica puede ser necesario desviarse de la interpretación esperada y dar lugar al lógos propio de lo divino; explorar el contacto con Colli, en particular lo sagrado, la manía o locura y los enigmas.

El mapa existente contiene los nodos `e_cabos` (Tres cabos sueltos), `e_delta` (Sentidos de phúsis), `e_hueso` (El lógos del hueso), `e_formagen` (Generación por la forma), `e_balbuceo` (Balbuceo) y `e_energeia` (Ni nacimiento ni estructura; lectura propia). Son vías de entrada, no una demostración de la hipótesis anterior. No se atribuye a Owens, a Colli ni a Aristóteles una tesis no comprobada; no se agrega esta nota al prompt ni al grafo como afirmación aprobada. Queda para investigación posterior y para la revisión general de Esfinge y Enigmas antes del Libro II.

## Protocolo de comprobación

1. Abrir el Banco y comprobar tres modalidades. Desactivar los fragmentos de Google Docs para aislar el experimento.
2. Con Sol 6.2, modo Investigador, texto, preguntar: «¿Por qué Aristóteles entiende phúsis como naturaleza o forma en el fragmento 8 de Empédocles, frente a la lectura de nacimiento? ¿Qué problema filosófico revela esa diferencia?».
3. Comparar la respuesta sin intérpretes y con intérpretes. Verificar Ronda 3, identidad de `owens-2` y fichas elegidas. Inspeccionar las fuentes `[In]` y sus textos. La selección es del modelo, no se garantiza una ficha específica.
4. Repreguntar: «¿Cómo se articula aquí el lógos del hueso con la forma y el fin?». No atribuir la hipótesis de Colli a Owens. Después, explorar la relación con la manía y lo sagrado como propuesta propia.
5. Repetir la pregunta sobre naturaleza, adquisición de virtudes y felicidad en ambas modalidades. Comprobar qué aporta realmente Berti u Owens; no forzar menciones bibliográficas.
6. Ensayar Cytoscape, expandir subnodos y exportar el JSON. Comparar tiempos y tokens de cada llamada.
7. Comprobar disponibilidad efectiva de los siete mapas con:

```powershell
node --input-type=module -e "import {loadInterpreterBackend} from './src/llm/botInterpreters.js'; const b=await loadInterpreterBackend(); console.table(b.inventory.map(({id,nodes,edges})=>({id,nodes,edges}))); console.log('No disponibles:',b.unavailable); if(b.inventory.length!==7)process.exitCode=1"
```

## Validación y límites

54 pruebas superadas en una reconstrucción parcial con los archivos del Banco y tres dependencias cotejados con sus huellas Git: 43 regresiones y 11 nuevas. Las nuevas usan mapas/corpus de prueba y proveedores simulados. Además, en el acceso a GitHub se aplicó la misma gramática de literales a las listas reales de los siete mapas: 161 nodos, 235 aristas, IDs únicos y extremos presentes. No se ejecutó el cargador local contra las seis digitalizaciones completas ni una generación real; la comprobación anterior debe hacerse en la instalación. Pendientes Express/navegador, costes y latencia reales, cotejo exhaustivo de remisiones y autorización de uso de los textos. No hay cambios remotos. El buscador léxico no sustituye el tagueo semántico de intérpretes.

Siguiente: N1-U.22.2 — FAQ y fichas desplegables. Conservar para después la adaptación de la cadena de realización del bien, selección de bibliografía por aporte efectivo, herramientas MariaDB y Google Docs, agentes y orquestador, y revisión integral del Lab antes del Libro II.
