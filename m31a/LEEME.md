# Ágora · M3.1a · EN II.1

Este incremento se aplica sobre M3.0 con Irwin, en la rama updating. Abrí Agora-II-1.html para revisar el capítulo sin instalar nada. Incluye la traducción aprobada, el griego recibido, las dos notas y nuestra primera propuesta argumentativa. Los cortes Bekker siguen los cuatro párrafos acordados. Las marcas internas de línea se conservan.

## Qué se guarda

Únicamente al ejecutar --aplicar se da de alta una fila en documentos, clave biblioteca.EN.2.v1. Se publica el capítulo completo como edición parcial del libro II. El lector existente muestra los cuatro párrafos bilingües, cada uno con su identidad EN:2:p1 a EN:2:p4. Las dos notas aprobadas se conservan en el campo notas del documento. El lector de M2.8b proyecta únicamente el texto. Consultá las notas en Agora-II-1.html. Su integración en el panel lateral de la aplicación queda pendiente. La revisión que entrega la biblioteca cubre el texto proyectado, mientras que el instalador compara el documento entero, incluidas las notas.

El archivo tagueo.json es una propuesta de trabajo local. No modifica el grafo activo ni escribe en biblioteca.EN.vinculos.v1 ni en las tablas de M1. Las identidades de los recortes, núcleos y conceptos son provisionales. El instalador valida la cobertura bilingüe y las anclas de los contrastes. Las posiciones de manifestaciones son índices de inicio en el griego de cada recorte, desde cero. El análisis distingue las entradas conjuntas de un nexo, su salida, la justificación editorial y su límite. Las 16 remisiones de contraste parten de 15 párrafos del I. No hay un tercer fundamento para prop.deseo.09.

## Instalación

Extraé m31a en la raíz junto a m30, m29, m28c, public y src. Usá la misma configuración local que en M3.0. Mantené MariaDB y el servidor de Ágora iniciados. Ejecutá desde la raíz, de a un comando. Si aparece DETENIDA, conservá la salida y detené la secuencia.

```sh
node m31a/migracion.mjs --pruebas
node m31a/migracion.mjs --check
node m31a/migracion.mjs --aplicar
node m31a/migracion.mjs --check
node m31a/migracion.mjs --app
```

- El ensayo valida los archivos con los módulos de la app sin abrir MariaDB. El control de solo lectura incluye M3.0 y la verificación de los anclajes del I en tu texto local. Se espera «II solo índice» la primera vez.
- Aplicar comprueba M3.0 por HTTP antes de insertar. Usa una transacción en InnoDB con bloqueo y relectura. Solo admite ausencia del II o coincidencia exacta. Conserva sin tocar cualquier borrador, versión distinta o documento de vínculos preexistente. El registro privado en .agora/respaldos documenta la ausencia inicial y la copia de la nueva fila. No es una copia completa de MariaDB.
- Una segunda aplicación sobre el mismo documento no escribe. Tras el alta se espera «II parcial · 1 capítulo · 4 párrafos». Si falla una comprobación posterior al alta, --check indica si la fila ya está guardada.
- La verificación HTTP compara el texto y su revisión, el 409 para revisión obsoleta y la revisión conjunta. Ejecuta también las comprobaciones anteriores de M3.0, M2.9 y M2.8c. No llama a la IA.
- Recargá con Ctrl+F5. En el lector seleccioná II. En el Playground libre elegí Consulta conjunta, luego Comparar §1 (2 filas) y Leer el II (4 filas). Contraste del deseo sigue con 0 filas hasta aprobar y publicar las remisiones. El grafo histórico conserva los 3198 nodos y 9191 aristas.
- Solo si querés volver al índice, node m31a/migracion.mjs --revertir elimina exclusivamente el documento idéntico al de este paquete, en ausencia de remisiones. También retira sus dos notas de MariaDB. Recargá la aplicación. El paquete y los archivos de revisión permanecen en disco.

## Revisiones pendientes

El primer paso editorial es discutir si aceptamos seis núcleos y sus límites. Al aprobar el análisis podremos publicar las relaciones admitidas por la consulta conjunta y preparar la integración de notas y etiquetas de II en la app sin atribuirlas a I. La primera edición queda disponible mientras dura esa discusión.
