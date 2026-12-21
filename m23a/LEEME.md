# Ágora · M2.3a · Anclajes de manifestaciones

Entrega incremental para la rama updating de aristopen00 con M2.2c verificada. Requiere Node 22 o posterior, las dependencias y configuración habituales del proyecto y las carpetas m22a, m22b y m22c. No instala dependencias ni requiere un nuevo dump.

## Paso 1 · Comprobar sin escribir

Extraé el contenido del ZIP directamente en la raíz de aristopen. Deben quedar m23a.mjs y la carpeta m23a junto a m22c.mjs. Con MariaDB encendida, ejecutá en esa raíz

```shell
node m23a.mjs --check
```

El comando abre una transacción de solo lectura. Comprueba el esquema, los sentidos, el documento, los identificadores de las evidencias y la revisión completa. Simula en memoria las correcciones, el cambio del servidor y los doce recursos que proyecta. No necesita la app en ejecución. No crea respaldos ni prueba permisos de escritura.

El estado inicial esperado es «M2.3a COMPATIBLE · simulación correcta» y «Solo lectura. Sin modificaciones.». Si algo difiere, detenete y revisemos la salida. Evitá compartir credenciales y respaldos.

## Paso 2 · Aplicar después de comprobar el diagnóstico

Conservá tu copia habitual de MariaDB. Detené la app, la recarga automática y cualquier otro proceso que escriba en la base. Dejá MariaDB encendida. Con la misma cuenta de usuario y desde la misma carpeta, ejecutá

```shell
node m23a.mjs --aplicar
node m23a.mjs --check
```

El segundo comando debe indicar «M2.3a YA APLICADA · comprobación correcta». A partir de entonces usá el verificador de esta entrega. Los verificadores anteriores esperan sus respectivas revisiones históricas.

El respaldo privado M23a se guarda bajo .agora/respaldos en tu perfil de usuario. Contiene el documento editorial previo, las seis filas originales y el código anterior de src/labo/edicion-m1.js. Guardalo fuera del repositorio. El instalador relee el estado bajo bloqueo y verifica el resultado antes de confirmar la transacción. Repetir la aplicación sobre M2.3a íntegra deja los datos y el código intactos.

## Paso 3 · Verificar la app

Reiniciá la app con la misma configuración y recargá el navegador sin caché. Con el servidor local en ejecución, usá otra terminal en la raíz.

```shell
node m23a/verificar-app.mjs
```

El verificador revisa la base y, por HTTP local, el lector, el catálogo y los datos que usan Playground y Árboles. Esperamos 49/49 evidencias, 56/56 manifestaciones, 175/175 subunidades bilingües, 0 avisos, 2486 nodos y 6545 aristas. Como control visual, abrí la manifestación de fortuna de n08 en Árboles. El título debe ser «ταῖς τύχαις» y su evidencia debe conducir a I.10 §39, 1100b7-11.

## Alcance y recuperación

Seis filas de evidencias cambian solo en gr_ancla. Cuatro usos cambian solo en ancla dentro de la clave labo.edicion.EN.I.7.27.v1 de documentos. M2.3a mantiene el esquema, los IDs, las 37 relaciones y el texto bilingüe. Las manifestaciones siguen en el documento de MariaDB hasta la normalización prevista para M2.3b. Árboles pasa a leer también los títulos de las manifestaciones desde el catálogo. No se actualizan el HTML autónomo ni los JSON de partida.

El cambio del archivo del servidor y la transacción de MariaDB son operaciones distintas. El nuevo lector admite ambas ediciones. Ante una interrupción, mantené detenida la app y ejecutá el diagnóstico. Si aparece «Ajuste de Árboles presente» con M2.2c íntegra y el respaldo disponible, se puede repetir la aplicación o restaurar el archivo con la reversión. Si el diagnóstico se detiene, conservá el respaldo y revisemos la salida antes de escribir.

Para volver a M2.2c desde M2.3a íntegra, detené la app y los otros escritores y usá el mismo perfil, carpeta y configuración. Esta operación es opcional.

```shell
node m23a.mjs --revertir
node m22c.mjs --check
```

La reversión comprueba el respaldo y la revisión completa antes de escribir. Confirma los datos y después restaura el archivo anterior. Si se interrumpe entre ambas operaciones, repetí la reversión con el respaldo intacto. Reiniciá la app tras verificar M2.2c.

## Identificación

- Revisión de entrada M2.2c · 7b420f818c9afb99b72bf53185060d67a9e749e633752d450fc9d24122df89f0
- Revisión de salida M2.3a · fa5d1bb3b9e1b57feaa08b35dcb2a2a8e63c0ecc085941171de2ac7ba73cc53b
- Texto bilingüe · aed308d1396fcf6ab75ae7c82d5ca82b8e4a9f3ed6dd669bc17d5c42166f0e93
