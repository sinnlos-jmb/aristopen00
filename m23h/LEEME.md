# Ágora · M2.3h · EN I.10 §§38 y 41

El punto de partida es M2.3g verificada, revisión lógica `3b878e1e3f25e35dd2e272b862e254f56080a590b848100d03d7e20fccdbb8aa`. Descomprimí la carpeta `m23h` en la raíz de aristopen y conservá las entregas anteriores.

## Primer paso

Desde la raíz del proyecto, con MariaDB disponible, ejecutá

```sh
node m23h/migracion.mjs --check
```

La simulación abre una transacción de solo lectura y proyecta los cambios en memoria. Revisá las dos frases y conservá la revisión simulada. Se esperan 175 subunidades, 70 evidencias, 71 vínculos con núcleos, 75 manifestaciones, 2584 nodos y 6911 aristas. Si hay un error, guardá la salida y detenete antes de aplicar.

## Aplicación y verificación

1. Detené el servidor Node de Ágora y mantené MariaDB en funcionamiento. Evitá editar el proyecto durante la migración.
2. Ejecutá `node m23h/migracion.mjs --aplicar`. Se crea y valida un respaldo en `~/.agora/respaldos`, dentro de tu perfil. Conservalo para verificar y revertir.
3. Repetí `node m23h/migracion.mjs --check`. La revisión activa debe coincidir con la simulada.
4. Reiniciá el servidor y ejecutá `node m23h/migracion.mjs --app`. Compara los datos activos, el lector, los módulos públicos, el catálogo y las proyecciones del grafo y de Árboles que entrega la app.

## Recorrido de lectura

En Árboles, elegí «Felicidad y tiempo» dentro de Ejes transversales. Las tres preguntas quedan abiertas. Desde ellas o desde n09, el botón «κατὰ λόγον» abre el sintagma en Conceptos y lenguaje. También se puede buscar «kata logon». Elegí una ocurrencia para abrir el pasaje.

| Lugar | Lectura | Enlace |
| --- | --- | --- |
| I.3 §7, 1095a6–11 | Según la razón | Deseos y acciones |
| I.7 §27, 1098a7–8 | Según la razón | Manifestación ya registrada en n02 |
| I.10 §38, 1100a21–27 | Ha tenido un final acorde con esa vida | n09, evidencia 5 |
| I.10 §41, 1101a16–19 | Tener un final acorde con esa vida | n09, evidencia 6 |

Los índices de las evidencias empiezan en cero. Las cinco anteriores conservan sus posiciones. En ambos pasajes de I.10, «con esa vida» explicita la lectura editorial. Las notas distinguen la perspectiva retrospectiva de la prospectiva. En §41 «Pues el porvenir nos está oculto» inicia la explicación independiente.

En Playground, las dos evidencias remiten a los pasajes de Príamo (1100a5–8 y 1100a8–9) para contrastar los desenlaces. Se conserva la transición n08 → n09. «Correspondencia o congruencia» queda como candidato en λόγος. El posible vínculo con la razón que orienta la actividad queda en la red de preguntas.

## Reversión

Con Node detenido, ejecutá `node m23h/migracion.mjs --revertir`. Reiniciá el servidor y comprobá la vuelta a M2.3g mediante `node m23g/migracion.mjs --app`. Ante una interrupción, mantené el servidor detenido y ejecutá primero la comprobación de solo lectura de M2.3h. Se conservan los cambios locales que impidan reconocer la versión de partida.

La migración actualiza documentos, subunidades, evidencias y nucleo_evidencia sin cambiar el esquema. Ajusta public/js/lab/argumentTreeData.js, public/js/lab/argumentTreeView.js y src/labo/edicion-m1.js. Este último vuelve a calcular las posiciones de lectura de los §§38 y 41, incluidos los pasajes posteriores a las frases modificadas.

Tras verificar la instalación, retomar I.7 §26 e I.13 §51 para examinar las dos maneras de tener λόγος.
