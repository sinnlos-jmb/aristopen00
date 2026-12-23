# Ágora · M2.3i · Dos maneras de tener λόγος

EN I.7 §26 e I.13 §51. Partida verificada M2.3h, revisión lógica `0921d93129bbc66312715c8e62549828356140500a5c38a8cc720e295f20f450`.

Extraé la carpeta `m23i` en la raíz del proyecto. Conservá las entregas anteriores. Usá la misma versión de Node y la configuración de MariaDB con las que verificaste M2.3h.

## Primero, solo lectura

Desde la raíz, ejecutá

```sh
node m23i/migracion.mjs --check
```

La comprobación abre una transacción de solo lectura. Proyecta el texto, la edición, el catálogo y los módulos de la app en memoria. Muestra el tramo revisado del §26 y el §51, las preguntas y la hipótesis. Conservá la revisión simulada para compararla con la activa. Si aparece «DETENIDA», guardá la salida y revisá el motivo antes de continuar.

| Control | M2.3h | M2.3i esperada |
|---|---:|---:|
| Subunidades bilingües | 175 | 175 |
| Evidencias | 70 | 73 |
| Vínculos entre núcleos y evidencias | 71 | 74 |
| Manifestaciones | 75 | 75 |
| Nodos | 2584 | 2606 |
| Aristas | 6911 | 7002 |

## Aplicación y verificación

1. Con la simulación correcta, detené el servidor de Ágora. Dejá MariaDB en funcionamiento y evitá editar el proyecto hasta completar la operación.
2. Ejecutá `node m23i/migracion.mjs --aplicar`. Se guarda y valida un respaldo privado en `~/.agora/respaldos`. Conservalo en tu perfil. La migración comprueba la revisión y relee los datos antes de confirmar la transacción.
3. Repetí `node m23i/migracion.mjs --check`. La revisión activa debe coincidir con la simulada.
4. Reiniciá el servidor y ejecutá `node m23i/migracion.mjs --app`. Debe indicar «M2.3i VERIFICADA». Comprueba la app local, el texto, el catálogo, las relaciones del Playground y la proyección de Árboles. Recargá la pestaña para usar los módulos actualizados.

## Recorrido editorial

En **Árboles → Ejes transversales → Formación humana**, después de los cinco pasos, se pueden abrir cuatro interrogantes. Elegí «Naturaleza y educación del deseo» y «Ver detalle» para leer la hipótesis y su límite. El botón «λόγον ἔχειν» también se encuentra en los núcleos n12 y n16. Seguí las ocurrencias hasta el texto bilingüe.

| Modalidad | I.7 §26 | I.13 §51 |
|---|---|---|
| Participación | 1 · ἐπιπειθὲς λόγῳ | 2 · ὥσπερ τοῦ πατρὸς ἀκουστικόν τι |
| Posesión en sentido propio | 2 · ἔχον καὶ διανοούμενον | 1 · κυρίως καὶ ἐν αὑτῷ |

Las dos manifestaciones de n12 mantienen el sentido razón. Se conserva la condición «si es preciso decir» en I.13. La distinción de los modos de tener razón queda separada de la consideración de la vida en ejercicio. La lectura sobre la receptividad natural del deseo queda como hipótesis nuestra para II.1. El contraste con las matemáticas sigue abierto.

La edición agrega tres sintagmas, dos lexemas y ocho ocurrencias. Las tres evidencias nuevas de n16 se añaden en las posiciones 7 a 9, con índices desde cero. Cubren 1102b25–28, 1102b31–33 y 1103a1–3. Se preservan las evidencias anteriores, incluida la de 1102b28–31.

## Reversión

Con el servidor detenido, ejecutá `node m23i/migracion.mjs --revertir`. Reiniciá el servidor y verificá la vuelta mediante `node m23h/migracion.mjs --app`. Si la operación se interrumpe, mantené el servidor detenido y ejecutá primero la comprobación de solo lectura de M2.3i. La migración rechaza revisiones posteriores y modificaciones locales incompatibles.

La aplicación modifica documentos, subunidades, evidencias, nucleo_evidencia y manifestaciones sin cambiar el esquema. Ajusta los módulos public/js/lab/argumentTreeData.js, public/js/lab/argumentTreeView.js y src/labo/edicion-m1.js. La extracción del ZIP solo agrega m23i.

## Alcance de las pruebas

Se ensayaron la lectura bilingüe, las diferencias en el grafo, los enlaces de Árboles y los rangos de ambos párrafos con una reconstrucción parcial de los datos. Se probaron las escrituras y su reversión en SQLite temporal, el respaldo, los finales de línea de Windows y la protección de archivos. La revisión de destino y la verificación integral corresponden a la instalación local de MariaDB.

Después de la verificación, la siguiente observación prevista es I.6 §13, ἀμφοῖν φίλοιν.
