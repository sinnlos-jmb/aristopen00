# Ágora · M2.3r · Honor, elogio y encomio

La base de partida es M2.3q verificada, revisión `c2776a71d3051c43a6afde99523d52db4cc84f28695ed52145c3760fb30a17f1`. Extraé la carpeta `m23r` en la raíz de aristopen, junto a `m23q`. Conservá los incrementos anteriores y usá el mismo entorno de Node y MariaDB.

## Primera comprobación

Con MariaDB en funcionamiento, ejecutá desde la raíz del proyecto

```sh
node m23r/migracion.mjs --check
```

La simulación es de solo lectura. Anotá la revisión simulada para compararla con la activa. Si aparece «DETENIDA», conservá la salida y revisá el motivo antes de aplicar.

## Qué revisar en el lector

- **I.10 §39**. «Y entre estas mismas actividades, las más dignas de honor (τιμιώταται) son las más duraderas (μονιμώτεραι)». La nota recoge la lectura alternativa del antecedente.
- **I.12 §44**. Se distingue entre lo digno de elogio y lo digno de honor. La traducción atribuye el calificativo de ridículos a los elogios. La nota conserva la lectura alternativa. En 1101b21-25 se prolonga el recorte hasta la segunda aparición de μακαρίζομεν. En 1101b25-27 se comprueba el inicio y se restituye ὁ en ὁμοίως si falta.
- **I.12 §45**. Se atribuye a Eudoxo el argumento sobre el placer. «El elogio (ἔπαινος), en efecto, corresponde a la virtud (ἀρετῆς), pues esta nos dispone a hacer lo noble (πρακτικοὶ τῶν καλῶν)». Una nota explica el giro «nos dispone». Se conservan «encomios» y «obras». El cierre presenta la felicidad como principio y deja abierta la investigación sobre la causa.
- **I.13 §47**. La política es «más digna de honor» que la medicina.

## Qué revisar en Árboles

En **Formación humana**, abrí **Las obras como signos** y elegí «Ver detalle» para leer el paralelo de Retórica I.9, 1367b, con traducción provisional nuestra. Está registrado como referencia externa. Las evidencias de n14 pertenecen a la Ética nicomáquea.

En **La medida del elogio**, el detalle conserva la hipótesis general y una analogía nuestra con la μεσότης. El ejemplo del niño que devuelve lo ajeno permite distinguir el reconocimiento de una acción y el juicio sobre el carácter del agente. La aplicación pedagógica del término medio queda abierta para II.6.

Las once preguntas siguen pendientes. Cinco corresponden a **Caminos del argumento**, cuatro a **Formación humana** y dos a **Felicidad y tiempo**. Se reutiliza la pregunta de M2.3j sobre el honor, la verdad y la felicidad. Quedan abiertas las posibles conexiones con el πρὸς ἕν, la mejor causa y la continuidad de la contemplación.

En el léxico se registran 7 casos de τιμή, 5 de τίμιος, 5 de ἔπαινος y 2 de ἐγκώμιον. Tres de estas 19 ocurrencias ya existían. Con las voces relacionadas se añaden 39 ocurrencias, 9 lexemas y 5 sintagmas. Dos proposiciones vinculadas con n07 y n14 permiten volver a la formulación del bien humano en §27. Las cuatro evidencias anteriores de n14 conservan sus posiciones. Las nuevas se agregan al final.

## Aplicación y verificación

1. Tras una simulación correcta, detené el servidor Node, mantené MariaDB en funcionamiento y evitá ediciones simultáneas.
2. Ejecutá `node m23r/migracion.mjs --aplicar`. Se crea y valida un respaldo privado en `~/.agora/respaldos`. Conservalo.
3. Ejecutá `node m23r/migracion.mjs --check`. La revisión activa debe coincidir con la simulada.
4. Reiniciá el servidor y ejecutá `node m23r/migracion.mjs --app`. Esperá «M2.3r VERIFICADA» y recargá la página.

Se esperan 175 subunidades, 17 núcleos, 84 evidencias, 85 vínculos con núcleos, 77 manifestaciones, 2911 nodos y 8218 aristas.

La migración mantiene el esquema de tablas. Modifica documentos editoriales, anclas y descripciones de subunidades, evidencias y vínculos. Actualiza los archivos argumentTreeData.js y argumentTreeView.js de public/js/lab y edicion-m1.js de src/labo. Comprueba los archivos de partida y se detiene si difieren.

## Reversión

Con el servidor detenido y antes de nuevas modificaciones editoriales, ejecutá `node m23r/migracion.mjs --revertir`. Reiniciá el servidor y comprobá el regreso con `node m23q/migracion.mjs --app`. Ante una interrupción, conservá el respaldo y comprobá primero el estado con `node m23r/migracion.mjs --check`.

## Pruebas realizadas

Se cotejaron los tres archivos que se actualizan con la rama updating. Se usó una reconstrucción parcial de la edición para probar los 175 pasajes, el contrato semántico, las diferencias del grafo, el detalle de las preguntas y la navegación bilingüe simulada. También se ensayaron escritura y reversión con claves externas en SQLite temporal, finales de línea de Windows, respaldo y recuperación de un fallo parcial de archivos. La revisión lógica definitiva y el grafo completo se comprueban en la instalación local.
