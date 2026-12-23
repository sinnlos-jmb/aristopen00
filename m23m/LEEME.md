# Ágora · M2.3m · Lo elegible y lo elegido

EN I.7 §23, 1097a30–1097b6. Requiere M2.3l verificada, revisión lógica `16f90b738b072c7feb3fa40f1f05715e9a8830d0bb49bbf00fbf1c9180024a25`.

Extraé la carpeta `m23m` en la raíz de aristopen, junto a `m23l`. Conservá las entregas anteriores y usá la misma configuración de MariaDB y Node. La extracción solo agrega la carpeta del incremento.

## Primer paso

Con MariaDB disponible, desde la raíz del proyecto ejecutá

```sh
node m23m/migracion.mjs --check
```

La transacción es de solo lectura. El programa proyecta los cambios en memoria, valida las anclas del lector y muestra el §23 completo, las cuatro preguntas, la hipótesis sobre πρὸς ἕν y la revisión simulada. Si aparece «DETENIDA», guardá la salida y revisá la causa antes de aplicar.

| Control | M2.3l | M2.3m prevista |
|---|---:|---:|
| Subunidades bilingües | 175 | 175 |
| Núcleos | 17 | 17 |
| Evidencias | 73 | 74 |
| Vínculos de núcleos con evidencias | 74 | 75 |
| Manifestaciones | 75 | 75 |
| Nodos | 2678 | 2701 |
| Aristas | 7240 | 7338 |

## Aplicación y comprobación

1. Con la simulación correcta, detené el servidor Node de Ágora y dejá MariaDB en funcionamiento. Evitá editar los archivos y los datos durante la operación.
2. Ejecutá `node m23m/migracion.mjs --aplicar`. El programa crea y valida un respaldo privado en `~/.agora/respaldos`. Conservalo para comprobar la revisión y poder revertirla.
3. Ejecutá `node m23m/migracion.mjs --check`. La revisión activa debe coincidir exactamente con la simulada.
4. Reiniciá el servidor y ejecutá `node m23m/migracion.mjs --app`. Esperá «M2.3m VERIFICADA». Esta prueba compara la revisión, los datos del lector, el catálogo, Playground y la proyección de Árboles servidos por la app. Recargá la pestaña del navegador.

## Qué revisar

En el lector, I.7 §23 distingue «merece ser buscado» y «merece ser elegido» de «elegimos». La opción B, «en vista de ese fin (δι᾽ αὐτό)», remite a lo que nunca merece ser elegido por otra cosa. En el pasaje siguiente, Aristóteles examina si la felicidad cumple ese criterio.

El léxico incorpora dos lexemas (διωκτός y αἱρετός), tres sintagmas (καθ᾽ αὑτό, δι᾽ ἄλλο y δι᾽ αὐτό) y doce ocurrencias. En Playground, seguí RETOMA desde oc.fines.ese_fin hasta oc.fines.fin. La definición de «completo sin más» se añade como sexta evidencia de n06 (ev0074). Desde evidencia:n06:5, SE_APLICA_A lleva a las evidencias 0, 1 y 2. Se mantienen las referencias de las cinco anteriores.

En **Árboles → Ejes transversales → Caminos del argumento**, las cuatro preguntas del §22 y las cuatro nuevas del §23 se distribuyen en dos páginas. Abrí los pasajes de cada pregunta y revisá los enlaces al léxico. Las preguntas nuevas dejan abiertos cuatro problemas.

1. ¿Qué relación existe entre aquello que merece ser elegido y aquello que efectivamente elegimos?
2. ¿En qué sentido un bien puede merecer ser elegido por sí mismo y, simultáneamente, en vista de un fin más completo?
3. ¿Supone la referencia de los distintos bienes a la felicidad una realización de la estructura πρὸς ἕν planteada en I.6?
4. ¿Elegimos las virtudes en vista de la felicidad porque son medios para alcanzarla o porque su ejercicio constituye, al menos en parte, la felicidad misma?

La conexión con πρὸς ἕν permanece como hipótesis de lectura en 1097a34–b6. Se conserva el tratamiento del §22.

## Reversión

Con el servidor detenido ejecutá `node m23m/migracion.mjs --revertir`. Reiniciá el servidor y comprobá el regreso con `node m23l/migracion.mjs --app`. Ante una interrupción mantené el servidor detenido y ejecutá primero la comprobación de solo lectura de M2.3m. Se rechazan revisiones posteriores y archivos locales incompatibles.

La migración escribe en documentos, subunidades, evidencias y nucleo_evidencia sin cambiar el esquema. Ajusta public/js/lab/argumentTreeData.js, public/js/lab/argumentTreeView.js y src/labo/edicion-m1.js. El servidor recalcula las posiciones de lectura del §23.

## Pruebas de preparación

Se comprobó la proyección sobre datos históricos, con las revisiones anteriores reconstruidas para los pasajes afectados. Las pruebas incluyeron las 175 anclas bilingües, los cambios del grafo parcial, los enlaces de las ocho preguntas de Caminos del argumento, las selecciones del lector en una interfaz simulada, los finales de línea de Windows y la escritura y reversión en SQLite temporal. La comprobación integral de MariaDB y los totales de la instalación se hacen con los comandos anteriores.
