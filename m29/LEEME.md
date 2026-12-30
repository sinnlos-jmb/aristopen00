# Ágora · M2.9 · Del Libro I al II

**¿Cómo adquirimos las virtudes cuyo ejercicio constituye la felicidad?**

Lectura editorial en cinco pasos. Se abre en **Laboratorio → Recorrer y dialogar → Del Libro I al II · La adquisición de la virtud**. La ruta directa dentro de la SPA es `#/lab/puente-i-ii`.

## Instalación sobre M2.8c verificada

Extraé la carpeta m29 junto a public y src. Ejecutá desde la raíz de aristopen con la versión habitual de Node. Si un control se detiene, conservá la salida y no sigas con el siguiente.

Con MariaDB activa y el servidor de la aplicación detenido, ejecutá de a uno los siguientes comandos.

```sh
node m29/migracion.mjs --pruebas
node m29/migracion.mjs --check
node m29/migracion.mjs --aplicar
node m29/migracion.mjs --check
```

Iniciá la aplicación, recargá con Ctrl+F5 y ejecutá las verificaciones.

```sh
node m29/migracion.mjs --app
node m28c/migracion.mjs --app
```

- El ensayo sin conexión verifica el orden de los libros, las diez referencias, las anclas, el acceso del catálogo y la hoja de lectura. También comprueba con un grafo ficticio las dos consultas y el rechazo de un tercer apoyo.
- El control local comprueba la revisión del I y de M1 mediante una transacción de solo lectura. Busca cada ancla en el texto griego de su propio párrafo e informa una huella de los diez pasajes. Antes de aplicar se esperan 0 de 5 archivos y después 5 de 5.
- Aplicar modifica el registro y la agrupación del Laboratorio. Agrega la vista, los datos editoriales y el estilo. Conserva los originales en la carpeta privada .agora/respaldos del usuario. No modifica MariaDB ni agrega filas al grafo. Puede repetirse.
- La prueba HTTP comprueba los archivos servidos, el lector, la correspondencia entre la edición local y la del servidor, las preguntas del §51 y las referencias de la red. No abre un navegador ni consulta a un modelo. El segundo comando verifica por separado la compatibilidad de M2.8c y el manual.
- Para volver al estado anterior, detené el servidor, ejecutá `node m29/migracion.mjs --revertir` y volvé a iniciarlo. El instalador y el reversor se detienen ante cambios locales en los archivos afectados. Conservá la carpeta m29 y el respaldo.

## Recorrido

| Paso | Textos | Pregunta de lectura |
| --- | --- | --- |
| Ejercer | I.7 §27 e I.8 §32 | ¿Qué le falta al buen citarista cuando duerme? |
| Aprender | I.4 §9 e I.7 §29 | ¿Qué debe haber aprendido quien empieza a escuchar? |
| Escuchar | I.7 §26 e I.13 §51 | ¿Qué cambia cuando el deseo escucha a la razón? |
| Alegrarse | I.8 §33 e I.12 §45 | ¿Qué aprende a disfrutar quien aprende a obrar bien? |
| Adquirir | I.9 §35 e I.13 §52 | ¿Se aprende del mismo modo a ser prudente y a ser templado? |

En cada paso, usá **Leer** para ver el capítulo con el párrafo resaltado o **Cotejar** para leer ambos textos completos con las expresiones griegas marcadas. Las citas se extraen de la biblioteca activa. Los títulos, las guías y las relaciones entre pasajes son propuestas de Ágora.

Probá las dos respuestas a cada caso. Las devoluciones sirven para revisar una distinción. No hay calificación. En **Seguir las referencias en la red** se carga la consulta conjunta de M2.8c a pedido. En el primer paso podés ver p04 en ambas articulaciones del érgon. En el tercero, los dos apoyos de la hipótesis de Formación del deseo. También quedan accesibles el estudio del §51 y sus preguntas originales.

La **Síntesis** reúne tres líneas de investigación y el caso ficticio de Fedro, que queda abierto. Marcá preguntas y descargá tu hoja en Markdown desde **Mi cuaderno**. El archivo incluye las cinco preguntas abiertas, las marcas, las referencias, la revisión del texto y tus apuntes. La selección y las anotaciones viven en la vista. Descargalas antes de cambiar de sección o recargar. No se usa almacenamiento persistente ni se envían apuntes a un servidor.

El puente conserva la distinción entre la pregunta por la felicidad del §35 y la división de las virtudes del §52. El problema de la adquisición es el hilo de lectura que proponemos para el II. La edición, las fuentes y el primer pasaje del II quedan para M3.0 y M3.1.
