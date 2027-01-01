# Ágora · M3.1e.1

Revisión léxica de solo lectura sobre la edición verificada en M3.1d. Conservá las carpetas m31a, m31b, m31c y m31d. Extraé m31e1 junto a ellas, en la raíz de aristopen. Usá la misma instalación de Node y la misma configuración local de Ágora.

## Comandos

Desde la raíz, ejecutá en orden

```
node m31e1/migracion.mjs --pruebas
node m31e1/migracion.mjs --check
node m31e1/migracion.mjs --app
```

1. Las pruebas usan las fuentes incluidas y un grafo de ensayo para los casos de conflicto y la red de M2.3q.
2. El control local usa MariaDB y los archivos del proyecto. La conexión se toma en una transacción de lectura. Se comprueban la edición conjunta y el inventario histórico de M3.1c.
3. Para --app mantené el servidor de M3.1d en marcha. Se cotejan MariaDB, las respuestas HTTP locales, el grafo histórico y el conjunto. Si el servidor está apagado, inicialo de la manera habitual y repetí este paso.

El diagnóstico carece de --aplicar. Podés retirar la carpeta al terminar. Si querés conservar la propuesta del navegante dentro del proyecto, guardá juntos analogia.json y navegante.png. El cuaderno también incluye la ilustración descargable.

## Informes opcionales

Con el servidor en marcha, el HTML y el JSON muestran los datos locales. El último comando genera la versión de referencia sin consultar el servidor ni MariaDB. Usá nombres nuevos si ya tenés archivos que deseás conservar. La redirección crea o reemplaza el archivo de salida.

```
node m31e1/migracion.mjs --html > informe-m31e1.html
node m31e1/migracion.mjs --json > revision-m31e1.json
node m31e1/migracion.mjs --cuaderno > cuaderno-m31e1.html
```

En Windows podés usar CMD para estas redirecciones. Si usás Windows PowerShell clásico y querés leer el JSON con Node, usá `node m31e1/migracion.mjs --json | Set-Content -Encoding ascii revision-m31e1.json`. Los informes locales contienen materiales editoriales del proyecto.

La salida 0 indica que se completó el modo solicitado. La salida 1 detiene la comprobación ante una falla de entorno o de versión. La salida 2 indica diferencias para revisión, detalladas en los informes. En caso de diferencias, conservá la salida para analizarla antes de intervenir en los datos. La lista de nodos adicionales del ámbito es informativa.

## Qué se cuenta

M3.1c reconocía la localización textual o el enlace directo con una proposición. El diagnóstico conserva ese criterio como primera pasada. Para cada pendiente recorre en sentido inverso los papeles gramaticales hasta sujeto, predicado o segundo miembro. Comprueba la existencia de un único camino, un lexema y una fuente. Después coteja cada resultado con su posición en el análisis gramatical de origen. Se señalan los ciclos, las rutas múltiples, la falta de procedencia y las divergencias. Una alineación, una comparación o una evidencia de la proposición quedan fuera del cálculo de pertenencia.

El patrón de referencia contiene 223 ocurrencias castellanas, 143 sintagmas y 19 proposiciones del argumento del érgon. La posición corresponde a la secuencia de componentes antes de las contracciones. Se distinguen las formulaciones sobre EN I.7 (125), Gómez-Lobo (47) y Achtenberg (51). Las 32 alineaciones hacia lexemas se contrastan por separado. El enlace adicional entre el ἔργον de I §27 y «función» de p03 enlaza dos ocurrencias. Si el control local coincide, las 164 con localización y las 223 de formulación explican las 387.

## Recuperación editorial

Los 44 identificadores originales con ámbito incluyen 11 lexemas, 5 sintagmas, 19 ocurrencias y 9 interrogantes. Las dos ocurrencias de ἐνέργεια reutilizan el lexema existente. Las 5 evidencias y 6 notas se verifican aparte, por pasaje y ancla o por texto y remisión. El control revisa 96 relaciones de la red original, 9 aperturas de pregunta y 68 vínculos de los interrogantes. Los demás nodos que lleven el mismo ámbito se enumeran individualmente. La cifra 94 procede del informe local previo y se vuelve a medir sin presuponer la identidad de la diferencia.

Las nueve comparaciones con II.1 son propuestas de lectura. La ficha del navegante pertenece a Ágora y remite a la hipótesis abierta H06 de M3.1d. La estrella orienta y el puerto representa el fin logrado. El esquema se retomará al estudiar el término medio. Se conservan las traducciones, las notas y los argumentos instalados, así como el estado de los contrastes entre libros. La marca de πολιτείας en S14 sigue pendiente del trabajo léxico de II.1.

## Fuentes de la reconstrucción

Se usaron archivos del repositorio sinnlos-jmb/aristopen00, rama updating. El cotejo con los datos instalados tiene prioridad frente a esta referencia.

- fuentes.json reúne los componentes y el orden de lectura derivados de public/lab/proposiciones-ergon-piloto.json, public/lab/articulaciones-ergon-piloto.json y m27a5/sintaxis.mjs mediante public/js/lab/propositionGrammar.js. Los papeles de las aristas siguen public/js/lab/ergonQueryGraph.js.
- formacion.json recupera el repertorio de m23q/editorial.json sin reeditar el texto. conexiones.json reúne las relaciones de m23q/plan.mjs.
- Los recortes bilingües y la hipótesis se leen de m31a/tagueo.json y m31d/argumentos.json. La capa de lectura adapta el diagnóstico M3.1c a la edición M3.1d.
