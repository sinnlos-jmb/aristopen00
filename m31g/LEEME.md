# Ágora · M3.1g · Manifestaciones y relaciones de EN II.1

Requiere M3.1f instalada y verificada. Conservá las carpetas de los incrementos anteriores. Extraé el ZIP en la raíz de aristopen. La carpeta m31g queda al lado de m31f. El visor Agora-M31g.html también se puede abrir sin instalar, sin conexión y sin escrituras.

## Instalación

Con MariaDB activa, desde la raíz, ejecutá los comandos de a uno. Si alguno se detiene, revisá su salida antes de continuar.

```sh
node m31g/migracion.mjs --pruebas
node m31g/migracion.mjs --check
```

El primer comando usa la edición y las marcas de II.1 con una base y un servidor simulados. El segundo coteja los documentos y el inventario local, las familias de los tipos usados, las revisiones y los destinos históricos. Proyecta el resultado en memoria, incluso antes de instalar. Debe terminar en «M3.1g lista para instalar · solo lectura» la primera vez.

Detené el servidor de Ágora y la recarga automática, manteniendo MariaDB activa. Conservá el respaldo habitual de tu base y la copia privada cuya ruta indica el instalador.

```sh
node m31g/migracion.mjs --aplicar
node m31g/migracion.mjs --check
```

Con 7 de 7 archivos y «M3.1g activa», reiniciá el servidor, recargá la página y verificá la aplicación.

```sh
node m31g/migracion.mjs --app
```

Se espera «M3.1g VERIFICADA». La comprobación HTTP contrasta el contenido de los módulos, SQL y la API, verifica el rechazo de revisiones viejas, el lector y el contexto sin invocar la IA.

## Cómo leer el incremento

En Árboles y argumentos abrí «II.1 · Explorar los seis núcleos» y elegí «Manifestaciones». El visor autónomo abre directamente N05. Para cada selección se ven el papel local, la forma griega y su traducción, la lectura de M3.1f y las relaciones del núcleo. Los botones P / S abren el texto que permite revisar la justificación. El menú superior conserva el acceso al argumento, H06, el léxico y los conceptos.

| Núcleo | Manifestaciones | Relaciones | Primera comparación |
| --- | ---: | ---: | --- |
| N01 | 10 | 8 | Origen por naturaleza y aptitud natural |
| N02 | 8 | 5 | Ejercicio de los sentidos y actividad previa |
| N03 | 4 | 3 | Propósito del legislador y acierto en la ejecución |
| N04 | 13 | 9 | Resultados diferentes en el mismo ámbito de acción |
| N05 | 6 | 4 | Formación y correspondencia de las disposiciones |
| N06 | 6 | 4 | De la explicación a la exigencia práctica |

En S22, abrí «Las dos lecturas de ὁμοίων». Se conserva la prioridad de L5B y la alternativa L5A. El botón de N06 cambia el papel de la misma marca conservando el pasaje. P32 sirve de punto de partida para el paso práctico. Para revisar la premisa reconstruida PR04 abrí «Ver argumento» y buscá N06.1. H06 conserva el carácter de hipótesis de Ágora. La felicidad como orientación vertical, la imagen del navegante y la doctrina posterior del término medio quedan fuera del inventario de evidencias de II.1.

En N03, «Propósito del legislador» está anclado en la segunda mención del legislador. «Leer βούλημα» abre el término de la nota. Los botones de S14 permiten revisar el error y la diferencia entre regímenes. En N04 se conservan los ejemplos artesanales y los contrastes éticos incipientes.

## Decisiones editoriales y datos

Esta primera selección responde a los seis argumentos. Se mantienen las 148 lecturas léxicas de M3.1f. Las 47 manifestaciones se distribuyen en 27 directas, 16 contextuales y 4 con sentido abierto. Cada registro remite a una marca, un concepto, un recorte, una proposición y un núcleo. Las 33 relaciones tienen voz «nuestra» y estado «propuesto». Cada una se limita al ámbito de su núcleo e incluye su justificación. Se usan 10 tipos de 5 familias existentes. Las cuatro manifestaciones abiertas enlazan mediante CONCEPTO_EN_ESTUDIO y conservan vacío el campo de sentido. Las contextualizaciones explicitan su mediación.

Hay 22 recortes citados como evidencias y 27 vínculos de núcleo a evidencia. S06, S11 y S18 permanecen en el texto y el análisis argumentativo sin una evidencia independiente en esta selección. El índice de evidencias se deduplica por recorte. Las aristas FUNDAMENTADO_EN salen de núcleos y manifestaciones de II.1. Ninguna de estas aristas se añade a las paráfrasis, las hipótesis o los nexos. Las relaciones contextuales se distinguen de la inferencia entre proposiciones.

Las nueve consultas nuevas del Playground deben devolver 47 / 33 / 2 / 2 / 3 / 4 / 4 / 9 / 4 filas. La consulta conjunta de evidencias ancladas pasa de 87 a 109 filas. En el Libro I son 87 usos de 86 evidencias SQL. En II.1 son 22 nodos de evidencia con un enlace al párrafo por nodo. La cifra conjunta no cuenta fuentes independientes. Los ocho ejemplos conjuntos quedan en 2 / 4 / 183 / 4 / 6 / 109 / 0 / 0. Se esperan 3606 nodos y 11019 aristas en I–II y 3198 / 9191 en el histórico de I.

La migración añade un documento en MariaDB bajo la clave biblioteca.EN.2.1.manifestaciones.v1. El estado de publicación del documento habilita la consulta y mantiene las propuestas en revisión editorial. La estructura SQL normalizada del Libro I permanece intacta. Se crea manifestacionesII.js y se actualizan seis módulos para el servicio, la proyección, las consultas, el contexto y el visor. Las demás copias de módulos se usan para comprobar compatibilidad.

## Reversión

Antes de instalar cualquier incremento posterior, si necesitás volver a M3.1f, detené el servidor y ejecutá desde la misma ruta y con el mismo perfil.

```sh
node m31g/migracion.mjs --revertir
node m31f/migracion.mjs --check
```

Reiniciá Ágora y ejecutá `node m31f/migracion.mjs --app`. La reversión exige que el documento y los archivos correspondan a las versiones previstas. Si hay cambios posteriores o un respaldo distinto, conservá los archivos y revisá el conflicto.
