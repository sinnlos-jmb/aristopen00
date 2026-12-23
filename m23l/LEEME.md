# Ágora · M2.3l · Por otro camino

EN I.7 §22, 1097a15–30. Requiere M2.3k verificada, revisión lógica `267fa2d0fe7b7cd2760ccaa0a66314f66515ea393897e46a300e9bd92b893481`.

Extraé la carpeta `m23l` en la raíz de aristopen, junto a `m23k`. Conservá las entregas anteriores y usá la misma configuración de MariaDB y Node. La extracción solo agrega la carpeta del incremento.

## Primer paso

Con MariaDB disponible, desde la raíz del proyecto ejecutá

```sh
node m23l/migracion.mjs --check
```

La transacción es de solo lectura. El programa proyecta los cambios en memoria, valida las anclas del lector y muestra el §22 completo, las cuatro preguntas, la hipótesis sobre πρὸς ἕν y la revisión simulada. Si aparece «DETENIDA», guardá la salida y revisá la causa antes de aplicar.

| Control | M2.3k | M2.3l prevista |
|---|---:|---:|
| Subunidades bilingües | 175 | 175 |
| Núcleos | 17 | 17 |
| Evidencias | 73 | 73 |
| Vínculos de núcleos con evidencias | 74 | 74 |
| Manifestaciones | 75 | 75 |
| Nodos | 2663 | 2678 |
| Aristas | 7181 | 7240 |

## Aplicación y comprobación

1. Con la simulación correcta, detené el servidor Node de Ágora y dejá MariaDB en funcionamiento. Evitá editar los archivos y los datos durante la operación.
2. Ejecutá `node m23l/migracion.mjs --aplicar`. El programa crea y valida un respaldo privado en `~/.agora/respaldos`. Conservalo para comprobar la revisión y poder revertirla.
3. Ejecutá `node m23l/migracion.mjs --check`. La revisión activa debe coincidir exactamente con la simulada.
4. Reiniciá el servidor y ejecutá `node m23l/migracion.mjs --app`. Esperá «M2.3l VERIFICADA». Esta prueba compara la revisión, los datos del lector, el catálogo, Playground y la proyección de Árboles servidos por la app. Recargá la pestaña del navegador.

## Qué revisar

El lector cambia dos fragmentos de I.7 §22. En 1097a18–22 aparecen «en el arte de construir (οἰκοδομικῇ), la casa (οἰκία)» y en 1097a24–30, «El argumento (ὁ λόγος) ha llegado, pues, por otro camino (μεταβαίνων), al mismo punto (εἰς ταὐτὸν ἀφῖκται). Pero intentemos aclarar esto aún más». Se conservan el griego y la traducción del condicional de 1097a22–24.

En **Árboles → Ejes transversales → Caminos del argumento** hay cuatro preguntas vinculadas a n13. Seleccioná una pregunta y abrí sus pasajes. «Ver detalle» muestra las referencias y el alcance de la comparación. El botón griego lleva al léxico.

1. **El mismo punto por otro camino** permite comparar I.2 con I.7 mediante el vínculo ya registrado en el mapa.
2. **El criterio de lo completo** remite al orden de los fines y al núcleo n06.
3. **Muchos bienes y un bien humano** permite contrastar I.6 §19, I.7 §22 e I.12. La clave general «Hacia uno» y su uso en 1097a22–24 conservan como hipótesis que πρὸς ἕν llegue a funcionar como criterio. La etiqueta del §22 permanece como paralelo implícito.
4. **Desde los principios o hacia ellos** enlaza con I.4. Queda abierta la correspondencia entre las dos direcciones del razonamiento y los recorridos de I.2 e I.7.

Se agregan tres lexemas, un sintagma y cinco ocurrencias. La ocurrencia de λόγος reutiliza el lema y el sentido «argumento». En Playground, el punto de partida para las cuatro preguntas es el núcleo n13. La tercera también se conecta con la clave pros_hen.

## Reversión

Con el servidor detenido ejecutá `node m23l/migracion.mjs --revertir`. Reiniciá el servidor y comprobá el regreso con `node m23k/migracion.mjs --app`. Ante una interrupción mantené el servidor detenido y ejecutá primero la comprobación de solo lectura de M2.3l. Se rechazan revisiones posteriores y archivos locales incompatibles.

La migración escribe en documentos y subunidades sin cambiar el esquema. Ajusta public/js/lab/argumentTreeData.js, public/js/lab/argumentTreeView.js y src/labo/edicion-m1.js. El servidor recalcula las posiciones de lectura del §22.

## Pruebas de preparación

Se comprobó la proyección sobre datos históricos, con las revisiones anteriores reconstruidas para los pasajes afectados. Las pruebas incluyeron las 175 anclas bilingües, los cambios del grafo parcial, los enlaces de las cuatro preguntas, las selecciones del lector en una interfaz simulada, los finales de línea de Windows y la escritura y reversión en SQLite temporal. La comprobación integral de MariaDB y los totales de la instalación se hacen con los comandos anteriores.
