# Ágora · M2.3j · Amistad y verdad

EN I.6 §13, 1096a11–17. Requiere M2.3i verificada, revisión lógica `5cdc306f70872edbf24e71ef712c277633fe0f863fe3a3e2bebeaf02cedb15c2`.

Extraé la carpeta `m23j` en la raíz de aristopen, junto a `m23i`. Conservá las entregas anteriores y usá la misma configuración de MariaDB y Node. La extracción solo agrega la carpeta del incremento.

## Primer paso

Con MariaDB disponible, desde la raíz del proyecto ejecutá

```sh
node m23j/migracion.mjs --check
```

La transacción es de solo lectura. El programa proyecta los cambios en memoria, valida las anclas del lector y muestra el §13 completo, las preguntas, la hipótesis y la revisión simulada. Si aparece «DETENIDA», guardá la salida y revisá la causa antes de aplicar.

| Control | M2.3i | M2.3j prevista |
|---|---:|---:|
| Subunidades bilingües | 175 | 175 |
| Núcleos | 17 | 17 |
| Evidencias | 73 | 73 |
| Vínculos de núcleos con evidencias | 74 | 74 |
| Manifestaciones | 75 | 75 |
| Nodos | 2606 | 2630 |
| Aristas | 7002 | 7074 |

## Aplicación y comprobación

1. Con la simulación correcta, detené el servidor Node de Ágora y dejá MariaDB en funcionamiento. Evitá editar los archivos y los datos durante la operación.
2. Ejecutá `node m23j/migracion.mjs --aplicar`. El programa crea y valida un respaldo privado en `~/.agora/respaldos`. Conservalo para comprobar la revisión y poder revertirla.
3. Ejecutá `node m23j/migracion.mjs --check`. La revisión activa debe coincidir exactamente con la simulada.
4. Reiniciá el servidor y ejecutá `node m23j/migracion.mjs --app`. Esperá «M2.3j VERIFICADA». Esta prueba compara la revisión, los datos del lector, el catálogo, Playground y la proyección de Árboles servidos por la app. Recargá la pestaña del navegador.

## Qué leer

El §13 conserva la glosa breve «aunque ambos nos sean queridos (ἀμφοῖν φίλοιν)». En el léxico figura el genitivo absoluto completo y en la ocurrencia se conserva la partícula γάρ. La introducción, la nota textual, la nota de traducción y la condición de la relación entre verdad y amistad distinguen los dos referentes. La prioridad de la verdad queda circunscrita al conflicto planteado en el examen filosófico.

En **Árboles → Ejes transversales → Formación humana** hay cinco preguntas nuevas. En «Escuchar y examinar las razones de los amigos», abrí «Ver detalle» para leer la hipótesis. Desde las conexiones se puede comparar I.6 §13 con I.13 §51. El botón φίλος permite ir a φίλους, φίλοιν y φίλων. La pregunta también se enlaza con la de M2.3i sobre naturaleza y educación del deseo.

| Recorrido | Pasajes |
|---|---|
| φίλος y ἀμφοῖν ὄντοιν φίλοιν | §§13 y 51 |
| ὅσιος y la pregunta por lo divino | §13 |
| τιμή, προτιμάω y τίμιος | §§10, 13, 44 y 45 |
| σῴζω y σωτηρία | §§4 y 13 |

La familia léxica permite comparar los pasajes. La relación entre las tareas política y filosófica, el alcance de ὅσιον y el vínculo educativo entre escucha y examen permanecen abiertos.

## Reversión

Con el servidor detenido ejecutá `node m23j/migracion.mjs --revertir`. Reiniciá el servidor y comprobá el regreso con `node m23i/migracion.mjs --app`. Ante una interrupción mantené el servidor detenido y ejecutá primero la comprobación de solo lectura de M2.3j. Se rechazan revisiones posteriores y archivos locales incompatibles.

La migración escribe en documentos, subunidades y subunidad_relaciones sin cambiar el esquema. Ajusta public/js/lab/argumentTreeData.js, public/js/lab/argumentTreeView.js y src/labo/edicion-m1.js. El servidor recalcula las posiciones de lectura del §13.

## Pruebas de preparación

Se comprobaron las anclas y notas del volcado histórico, el lector, la diferencia en un grafo reconstruido parcialmente, los enlaces de Árboles, la aplicación y reversión de las escrituras en SQLite temporal, la protección de cambios locales y los finales de línea de Windows. La revisión de destino y los totales integrales se calculan en la instalación local.

Tras la verificación, corresponde comprobar si la revisión de I.5 §12 ya resolvió la observación sobre ταῦτα antes de avanzar al §10.
