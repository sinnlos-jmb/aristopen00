# Ágora · M2.3p · ἔργον, función y obra

El punto de partida es M2.3o verificada, revisión `5fd3813c72ed0644b8ba30f40af9c2564be90836661812afa64234b493a8d007`. Extraé la carpeta `m23p` en la raíz de aristopen, junto a `m23o`. Conservá los incrementos anteriores y usá el mismo entorno de Node y MariaDB.

## Primero, solo lectura

Desde la raíz de aristopen, con MariaDB en funcionamiento, ejecutá

```sh
node m23p/migracion.mjs --check
```

La simulación combina la edición local y los cambios propuestos en memoria. Guardá la revisión simulada. Si aparece «DETENIDA», conservá la salida y revisá la causa antes de aplicar.

## Qué revisar

| Pasaje | Criterio editorial |
|---|---|
| §1 | Se conservan las dos menciones de las obras distintas de las actividades. |
| §25 | «Función propia» abre la investigación y reaparece donde se sitúan lo bueno y el hacer bien. |
| §26 | «Por naturaleza inactivo, sin función alguna» expresa el juego entre ἀργός y ἔργον. La pregunta sigue abierta. |
| §27 | Se conserva el texto y se enlaza la función del hombre con el análisis proposicional existente. |
| §28 | Se distinguen el trabajo del carpintero y las tareas principales de la investigación. |
| §39 | «Las tareas que emprende el hombre» permite considerar actividades que se prolongan en el tiempo. |
| §§44–45 | Se conserva «obras» en los pasajes del elogio y el encomio. |

En Árboles buscá ἔργον. Las 18 ocurrencias griegas se vinculan con el lema del piloto. También se incorporan dos lexemas, ἀργός y πάρεργον, y tres sintagmas. Las notas de traducción y las hipótesis se mantienen separadas del texto. Los siete interrogantes quedan abiertos.

- **Caminos del argumento** reúne tres preguntas nuevas sobre la obra y el ejercicio, los artífices y el bien en la función.
- **Formación humana** incorpora tres preguntas. La estrella distingue la pregunta por la inactividad natural y la que compara el ejercicio con el ejercicio excelente. Abrí «Decidir y aprender a vivir bien» y elegí «Ver detalle» para leer las tres etapas propuestas y el papel de la decisión. El itinerario queda registrado como hipótesis de nuestro proyecto.
- **Felicidad y tiempo** incorpora la pregunta por la firmeza de las actividades virtuosas.

## Aplicación y comprobación

1. Tras una simulación correcta, detené el servidor Node, dejá MariaDB en funcionamiento y evitá ediciones simultáneas.
2. Ejecutá `node m23p/migracion.mjs --aplicar`. El programa crea y comprueba un respaldo privado en `~/.agora/respaldos`. Conservalo.
3. Ejecutá `node m23p/migracion.mjs --check`. La revisión activa debe coincidir con la simulada.
4. Reiniciá el servidor y ejecutá `node m23p/migracion.mjs --app`. Esperá «M2.3p VERIFICADA» y recargá el navegador.

El control espera 175 subunidades, 17 núcleos, 75 evidencias, 76 vínculos de núcleos con evidencias, 77 manifestaciones y 2778 nodos. El recuento de aristas depende de las etiquetas de partida.

Se actualizan los documentos de la edición, el texto bilingüe, las notas y etiquetas de párrafo, las introducciones y anclas afectadas y las etiquetas de subunidad. La migración ajusta `public/js/lab/argumentTreeData.js`, `public/js/lab/argumentTreeView.js` y `src/labo/edicion-m1.js`. Conserva el griego y el esquema de tablas.

## Reversión

Con el servidor detenido, ejecutá `node m23p/migracion.mjs --revertir`. Reiniciá el servidor y comprobá el regreso con `node m23o/migracion.mjs --app`. Si se interrumpe una operación, mantené el servidor detenido y ejecutá primero la comprobación de solo lectura de M2.3p. Conservá el respaldo.

## Pruebas de preparación

Se usó una reconstrucción parcial con datos históricos y las migraciones anteriores. Se probaron los límites bilingües, los vínculos en un grafo parcial, la navegación en una interfaz simulada, la escritura y reversión en SQLite temporal y los archivos con finales de línea de Windows. La comprobación en MariaDB y en la aplicación completa corresponde a la instalación local.
