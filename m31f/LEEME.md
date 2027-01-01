# Ágora · M3.1f · Conceptos y sentidos de EN II.1

Partí de M3.1e.2 verificada. Descomprimí el ZIP en la raíz de aristopen, conservando las carpetas de los incrementos previos. La carpeta m31f debe quedar junto a m31e2. Podés abrir Agora-M31f.html directamente en el navegador para revisar la propuesta con el catálogo de referencia. El HTML funciona sin servidor y no guarda cambios.

## Instalación

Desde la raíz, con MariaDB activa, ejecutá cada comando por separado. Si un paso se detiene, conservá la salida y revisá el motivo antes de continuar.

```sh
node m31f/migracion.mjs --pruebas
node m31f/migracion.mjs --check
```

El primer comando usa datos de II.1 del proyecto y simula el servidor, el grafo de I y la base. El segundo coteja en modo de lectura los documentos de la instalación y los destinos reales del Libro I. La primera vez debe indicar 0 de 6 archivos y «M3.1f lista para instalar». Si hay cambios locales o diferencias de catálogo, evitá forzar la instalación.

Detené el servidor de Ágora y cualquier reinicio automático. Dejá MariaDB en marcha.

```sh
node m31f/migracion.mjs --aplicar
node m31f/migracion.mjs --check
```

Tras ver 6 de 6 archivos y «M3.1f activa», iniciá de nuevo el servidor y hacé el control HTTP.

```sh
node m31f/migracion.mjs --app
```

Este control integra el inventario anterior, el grafo conjunto, HTTP, revisión obsoleta (409), lector y contexto sin llamar a IA. La salida esperada termina en «M3.1f VERIFICADA». Recargá la página para renovar los módulos del navegador.

## Una primera lectura

En Árboles y argumentos, abrí «II.1 · Explorar los seis núcleos» y elegí «Conceptos». El acceso inicial reúne actividad y disposición. «Todas» muestra las 148 marcas. Buscá por forma, lema, traducción, recorte, concepto o sentido. Al seleccionar una marca se resaltan sus dos anclas y se explica la decisión editorial. Al pulsar un destino se reúnen las marcas relacionadas. El aspa quita esa restricción. El Playground ofrece ocho consultas nuevas en el ámbito conjunto.

1. Compará S08, S10 y S22. En S08 las capacidades naturales preceden al ejercicio. En S10 la actividad precede a la adquisición. Sigue abierta hasta II.4 la cuestión de cómo se actúa antes de poseer la virtud.
2. En S22 abrí ἕξεις y desplegá las relaciones del árbol. II.1 explica la formación de las disposiciones por actividades semejantes. En I §32 interesa la diferencia entre poseer y ejercer. El enlace local FORMA_DISPOSICION deja intactas las 80 aristas de la fuente funcional. Las dos lecturas de ὁμοίων siguen en el análisis argumentativo.
3. Compará ἔθους en S03 y S07. Luego buscá λόγῳ en S22. «En una palabra» conserva su función discursiva. La orientación por la felicidad se mantiene como hipótesis de Ágora en la capa argumentativa.
4. «Comparar sin asignar» permite consultar una alternativa. Su presencia en la lista no atribuye ese sentido al pasaje.

## Qué se guarda

La unidad de decisión es cada ocurrencia o sintagma. Los 74 lemas, sus 138 ocurrencias y 10 sintagmas se conservan. Las 148 decisiones de Ágora se distribuyen en 45 directas, 39 contextuales, 13 abiertas y 51 exclusivamente léxicas. Una lectura abierta puede ofrecer un concepto en estudio o una ruta funcional. No fija un sentido. Las rutas permiten investigar relaciones sin identificar automáticamente los dos árboles.

| Vínculos del grafo conjunto | Cantidad |
| --- | ---: |
| Conceptos estáticos, incluidos 8 en estudio | 92 |
| Sentidos directos y contextuales | 33 + 5 |
| Comparaciones sin asignación | 25 |
| Rutas funcionales | 92 |
| Formación de la disposición en S22 | 1 |

Son 248 aristas nuevas sobre nodos existentes. Se utilizan 34 conceptos estáticos, 14 sentidos distintos asignados de manera directa o contextual y 21 entradas funcionales. Se esperan 3537 nodos y 10658 aristas en I–II, con 3198 y 9191 en el histórico de I.

El alta en documentos usa la clave biblioteca.EN.2.1.lecturas.v1. Las lecturas se adjuntan a la consulta conjunta. El catálogo de referencia incluido sirve para las pruebas. La aplicación utiliza los registros del propio Libro I. Se actualizan cinco archivos y se crea public/js/lab/lecturasII.js. Las copias auxiliares del léxico, los argumentos y la estructura permiten las pruebas previas. El instalador conserva las versiones ya instaladas de esos tres módulos.

## Reversión a M3.1e.2

Conservá el respaldo privado que indica la consola bajo .agora/respaldos y mantené la misma ruta del proyecto. Detené el servidor, mantené MariaDB activa y ejecutá los dos comandos desde la raíz.

```sh
node m31f/migracion.mjs --revertir
node m31e2/migracion.mjs --check
```

La reversión verifica los archivos y el contenido del alta antes de retirar las lecturas de M3.1f. Reiniciá el servidor y ejecutá `node m31e2/migracion.mjs --app`. Si hay modificaciones posteriores, revisá las diferencias antes de continuar.
