# Ágora · M2.3q · Disposición y habituación

El punto de partida es M2.3p verificada, revisión `30b79fb2f4c347af3fa56af8bcf50e0f2eda088d1423cd63034ad429c7a11537`. Extraé la carpeta `m23q` en la raíz de aristopen, junto a `m23p`. Conservá los incrementos anteriores y usá el mismo entorno de Node y MariaDB.

## Primero, solo lectura

Desde la raíz del proyecto, con MariaDB en funcionamiento, ejecutá

```sh
node m23q/migracion.mjs --check
```

La simulación proyecta el texto, los datos y los cambios de la aplicación en memoria. Conservá la revisión simulada para compararla con la activa. Si aparece «DETENIDA», revisá la causa antes de aplicar.

## Decisiones de lectura

| Pasaje | Qué revisar |
|---|---|
| I.3 §7 | Se conserva «inmaduro de carácter». ἦθος remite a la participación del deseo en la razón en §51 y al carácter en §52. |
| I.4 §9 | «Debe haber sido bien formado (ἦχθαι καλῶς) en sus hábitos (τοῖς ἔθεσιν)». La lectura en diálogo con Jaeger es nuestra. |
| I.7 §29 | «Cierta habituación (ἐθισμῷ τινί)». Sigue abierta la conexión con los principios del oyente de §9. |
| I.8 §32 | La opción B introduce «es decir». Una nota explicita esta lectura de καί. La posesión se vincula a κτήσει y las dos formas de ἕξις remiten a disposición. |
| I.9 §35 | «Se adquiere por habituación (ἐθιστὸν)». Se mantiene la pregunta sobre cómo llega la felicidad. |
| I.13 §52 | Se distinguen ἤθους, de ἦθος, y ἔθεσιν, de ἔθος. También se elogia al sabio por su disposición. |

En Árboles, abrí **Formación humana**. En «La tierra y la semilla» elegí «Ver detalle» para leer la nota sobre la paideía y la traducción provisional de EN X.9, 1179b23–26. La pregunta enlaza con la remisión ya existente en I.4. En «Llegar a obrar virtuosamente» se desarrolla la hipótesis abierta sobre el ejercicio guiado y el ejercicio excelente decidido por uno mismo.

Los nueve interrogantes permanecen abiertos. Tres pertenecen a **Caminos del argumento**, cinco a **Formación humana** y uno a **Felicidad y tiempo**. Las preguntas destacadas llevan una estrella.

El inventario léxico incluye 11 lexemas nuevos y 5 sintagmas. Se registran 19 ocurrencias, incluidas dos de ἐνέργεια que reutilizan su entrada. Se añaden cinco evidencias a los núcleos n05, n07, n10 y n13. Las de n13 permiten comparar la formación del oyente con el acceso a los principios. El cotejo de esos pasajes es una propuesta de lectura.

## Aplicación y comprobación

1. Tras una simulación correcta, detené el servidor Node. Dejá MariaDB en funcionamiento y evitá ediciones simultáneas.
2. Ejecutá `node m23q/migracion.mjs --aplicar`. El programa crea y comprueba un respaldo privado en `~/.agora/respaldos`. Conservalo.
3. Ejecutá `node m23q/migracion.mjs --check`. La revisión activa debe coincidir con la simulada.
4. Reiniciá el servidor, ejecutá `node m23q/migracion.mjs --app` y comprobá que indique «M2.3q VERIFICADA». Recargá el navegador.

La proyección espera 175 subunidades, 17 núcleos, 80 evidencias, 81 vínculos con núcleos, 77 manifestaciones y 2833 nodos. Las aristas se comprueban a partir de las 7710 de M2.3p y las etiquetas de §52.

Se conservan el texto griego y el esquema de tablas. La migración modifica los documentos editoriales, los campos de las subunidades afectadas, una etiqueta de subunidad, la definición de ἕξις y las tablas de evidencias y vínculos. Ajusta `argumentTreeData.js`, `argumentTreeView.js`, `semanticContract.js` y `semanticNuclei.js` en `public/js/lab`, además de `src/labo/edicion-m1.js`. Los dos controles semánticos admiten la referencia precisa de n13 a 1098b3-7 en la unidad esbozo_metodo.

## Reversión

Con el servidor detenido y antes de nuevos cambios editoriales, ejecutá `node m23q/migracion.mjs --revertir`. Reiniciá el servidor y comprobá el regreso con `node m23p/migracion.mjs --app`. Ante una interrupción, mantené detenido el servidor y ejecutá primero la comprobación de solo lectura de M2.3q. Conservá el respaldo.

## Alcance de las pruebas de preparación

Se trabajó con una reconstrucción parcial de la edición y los archivos de la rama updating. Se probaron los 175 pasajes bilingües, el contrato semántico, los vínculos del grafo parcial, la navegación simulada, la escritura y reversión en SQLite temporal y la recuperación de archivos con finales de línea de Windows. La comprobación de MariaDB y de la aplicación completa se realiza en tu instalación.
