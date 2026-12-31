# Ágora · M3.1b · Arquitectura de II.1

Aplicar sobre M3.1a verificada en la rama updating. Conservar las carpetas anteriores, en particular m31a con su edición y su propuesta de tagueo. Extraer la carpeta m31b en la raíz de aristopen, junto a public y src. El ZIP contiene únicamente esa carpeta.

## Instalación

Con MariaDB disponible, desde la raíz del proyecto, ejecutar cada comando por separado. Si aparece DETENIDA, conservar la salida completa y detener la secuencia.

```sh
node m31b/migracion.mjs --pruebas
node m31b/migracion.mjs --check
```

Las pruebas usan el texto aprobado y fuentes simuladas. El control de solo lectura comprueba la instalación de M3.1a, el documento completo con sus notas, las firmas del código, la revisión del I, M1, la consulta conjunta y la ausencia de conflictos. Ver 0 de 8 antes de aplicar es normal.

Detener el servidor de Ágora durante el cambio de archivos. Mantener MariaDB iniciada.

```sh
node m31b/migracion.mjs --aplicar
node m31b/migracion.mjs --check
```

Volver a iniciar el servidor habitual, por ejemplo con node server.js. En otra consola ejecutar:

```sh
node m31b/migracion.mjs --app
node revision-unidades/revisar.mjs --app
```

La segunda comprobación es opcional y usa el paquete de diagnóstico anterior. Cuenta los recortes alcanzables desde el I y, por separado, todos los enlaces al texto. En el ámbito conjunto se esperan 175 alcanzables desde el I y 200 enlaces en total. La consulta II debe indicar 4 párrafos y 1 macro.

El verificador vigente es m31b --app. Incluye la comparación SQL y HTTP, los controles de revisión del lector, el 409, el manual, las consultas históricas, Árboles, el contexto sin IA y M3.0 con M2.9. Los instaladores antiguos permanecen sin cambios. M2.8c --app verifica firmas de archivos de su propia entrega y M3.1a --app lo invoca. Esos dos comandos detectarán la nueva versión como diferente. No reinstalar sus archivos por encima de M3.1b. Se puede seguir usando M3.1a --check.

## Recorrido de prueba

Recargar con Ctrl+F5. En Laboratorio, abrir Árboles y argumentos, pestaña Unidades. Elegir II.1 en el selector o ir a Toda la obra, S2 y Libro II. Los libros III, IV y V permanecen en índice. Leer el último momento y destacar S22. La lectura del II tiene sus propios límites y permite mostrar el contexto del párrafo.

En Playground libre, abrir Consulta conjunta I–II. Probar «S2 y el Libro II», «Seis momentos», «25 recortes» y «Actividades y disposiciones». Al elegir un recorte, «Leer recorte» abre el pasaje bilingüe. Los botones EN:2:p1 a EN:2:p4 abren los párrafos completos. El grafo del I se preserva por separado.

| Momento | Párrafo | Recortes |
|---|---|---|
| Naturaleza, enseñanza y hábito | §1 | S01–07 |
| Capacidades naturales y actividad previa | §2 | S08–12 |
| El testimonio de los legisladores | §2 | S13–14 |
| Generación y destrucción de las virtudes | §3 | S15–18 |
| La diversidad de la praxis y de las disposiciones adquiridas | §4 | S19–21 |
| Actividades, disposiciones y educación desde la juventud | §4 | S22–25 |

## Qué se guarda

Se instala un módulo nuevo y se actualizan siete archivos. La única alta en MariaDB es el documento biblioteca.EN.2.estructura.v1. La macrounidad II.1–4 es provisional y comprende por ahora solo la unidad EN.2.1. Cada momento conserva su orden y enumera los identificadores de sus recortes. S22 es una abreviatura local de EN.2.1.r22. Cada recorte guarda las posiciones UTF-16 de inicio y fin exclusivo en el párrafo original y en cada lengua. La revisión de la estructura queda ligada a la del texto del II. Una revisión incompatible de la estructura hace que la consulta conjunta responda 409.

La estructura se agrega en la consulta conjunta y en la proyección de Árboles. El índice básico S.MOM y las tablas históricas de unidades y subunidades siguen dedicados al I. La biblioteca general sigue ofreciendo los cuatro párrafos del II. El lector invocado desde la consulta conjunta recibe además los recortes. Se mantienen sin publicar los núcleos, los contrastes, las fichas y las etiquetas conceptuales de II.1. M3.1b no cambia las dos notas del documento ni su visibilidad en el panel lateral.

Resultados esperados con la base que se verificó en M3.1a:

- I histórico · 3198 nodos y 9191 aristas.
- Conjunta · 3235 nodos y 9777 aristas. Se suman 33 nodos y 58 aristas a la consulta anterior.
- 5 macrounidades, 14 unidades, 72 momentos y 200 subunidades en la proyección conjunta.
- 7 consultas del manual con 2/5/3/3/14/4/4 filas y ocho ejemplos anteriores con 2/4/183/4/6/87/0/0 filas.

## Árbol funcional

Sigue activo. El documento funcional contiene categorías y aristas. El almacén de la aplicación construye S.FN, S.FE y las remisiones S.REM. En Laboratorio se puede explorar en Árboles → Funcionales y en Conceptos y lenguaje → Funcional. La relación COMPARTE_ID permite comparar una entrada con su correspondiente entrada estática.

```cypher
MATCH (a:Concepto)-[:COMPARTE_ID]->(b:Concepto)
WHERE a.id = 'estatico:psuche'
RETURN a.id, b.id
```

Las anclas S.NODE_UNIT se calculan por coincidencia de conceptos para orientar recorridos. Al revisar el léxico de II.1 se tendrá que comprobar qué relaciones tienen apoyo en los pasajes. El diagnóstico imprime los recuentos de la instalación activa.

## Respaldo y reversión

Al aplicar se conservan los archivos previos y un registro del alta en la carpeta privada .agora/respaldos del usuario. No es una copia completa de la base. El instalador usa una transacción SQL y comprueba los archivos por separado. Ante un error intenta deshacer ambos cambios. Si se interrumpe el proceso o se pierde la conexión durante la confirmación, comprobar el estado con --check. Con el servidor detenido se puede repetir --aplicar para completar un cambio reconocido o usar --revertir.

Para volver a M3.1a, detener el servidor, mantener MariaDB iniciada y ejecutar:

```sh
node m31b/migracion.mjs --revertir
```

Reiniciar el servidor. Se conserva la edición bilingüe con sus notas. La reversión solo admite los archivos reconocidos, el documento propio intacto y la ausencia de remisiones posteriores. Revertir M3.1b antes de considerar la reversión de M3.1a.
