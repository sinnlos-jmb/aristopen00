# M2.6e.1 · De obedecer a decidir

## Instalación

Extraé la carpeta m26e1 en la raíz de aristopen. Conservá m26e y los incrementos anteriores. Esta actualización parte de M2.6e aplicada y de la revisión editorial M2.6d. Solo modifica public/js/views/labPaseosView.js. Usa Cytoscape y el motor de consultas del proyecto. No requiere instalar dependencias ni modifica MariaDB.

Primero comprobá la versión desde la raíz.

```sh
node m26e1/migracion.mjs --check
```

Si aparece «M2.6e.1 simulada» y «Comprobación correcta», detené el servidor y ejecutá

```sh
node m26e1/migracion.mjs --aplicar
node m26e1/migracion.mjs --check
```

El instalador valida el respaldo en ~/.agora/respaldos y conserva los cambios locales si la vista no coincide con la esperada. Si aparece «DETENIDA», revisá el mensaje antes de continuar. La huella corresponde al archivo de la vista con saltos de línea normalizados.

Reiniciá el servidor de Ágora y ejecutá la comprobación HTTP.

```sh
node m26e1/migracion.mjs --app
```

Para regresar a M2.6e, detené el servidor, ejecutá `node m26e1/migracion.mjs --revertir` y reinicialo. Conservá el respaldo y la carpeta m26e para esa operación.

## Prueba del minigrafo

Recargá la página y entrá en Laboratorio → Recorrer y dialogar → Paseos → Cierre libro uno → De obedecer a decidir → Abrir minigrafo.

1. Pulsá **?** abajo a la izquierda. La vista inicial invita a distinguir el dominio del apetito de la concordancia con la razón. Elegí una respuesta, leé la explicación y probá otra. La pregunta de investigación queda abierta. «Volver al grafo» o Escape cierra la ficha.
2. Elegí **Grafo completo**. Mové Elogio, Disposición y Actividad. Las flechas usan el trazado normal de Cytoscape. Si superponés los extremos, separalos para ver la flecha. El trazo continuo, discontinuo o punteado sigue distinguiendo apoyo textual, interpretación e hipótesis.
3. Abrí **?** de nuevo. El grafo completo tiene su propia ficha. En la exploración parcial se usa la ficha de inicio. **Restablecer** devuelve las posiciones originales y los cinco nodos de la vista inicial.
4. En **Recorridos** y **Circuitos** avanzá con las flechas. La ficha de **?** explica el camino elegido y marca el paso actual. Cada nodo y relación conserva también su ficha individual. Los once mini-enigmas admiten nuevos intentos. En **Cypher**, **?** explica una consulta local.
5. Probá el circuito Formación. Mové un nodo, elegí una relación y cambiá el zoom. Escribí un nombre, pulsá **Guardar JSON**, cambiá de vista y usá **Abrir JSON**. Probá **Volver a la vista anterior** para recuperar lo que tenías antes de abrir el archivo.

## Qué se conserva

El JSON guarda posiciones de los 19 nodos, identificadores de las 30 relaciones, zoom, centro del encuadre, exploración desplegada, selección, modo, recorrido, circuito, paso y texto de Cypher. Si guardás una consulta ejecutada en modo Cypher, al abrir el archivo se vuelve a consultar el minigrafo local. Revisá el texto de la consulta si vas a compartir tu archivo.

El navegador administra la descarga. Guardá cada variante antes de salir del paseo. Las respuestas del mini-enigma quedan fuera del archivo. «Volver a la vista anterior» recupera una sola vista durante la sesión del visor.

La vista se abre en el minigrafo de Fedro. No es una copia independiente del catálogo. Las fichas y los textos se leen de la edición instalada. El visor comprueba el formato, los identificadores y los valores antes de cargar. Admite archivos de hasta 128 KiB.
