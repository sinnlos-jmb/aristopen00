# Ágora · M2.3b

Esta entrega lleva a tablas de MariaDB las manifestaciones, sus relaciones y la clasificación existente. Conserva la revisión lógica de M2.3a. El texto bilingüe y las decisiones de tagueo quedan intactos. La guía en GUIA.md recorre el caso de la fortuna.

## 1 · Simular sin escribir

Extraé el contenido del ZIP en la raíz de aristopen junto a m23a.mjs. Deben quedar m23b.mjs y la carpeta m23b. Conservá las carpetas de las migraciones anteriores desde m22a. Usá Node 22 o posterior y las dependencias habituales del proyecto. Con MariaDB encendida, ejecutá

```shell
node m23b.mjs --check
```

Basta con este paso para comenzar. La simulación usa una transacción de solo lectura, sin crear tablas, respaldos ni archivos. No necesita el servidor HTTP y no comprueba permisos de escritura. Si aparece «M2.3b COMPATIBLE · simulación correcta», revisemos el resultado antes de aplicar. Si se detiene, conservá la salida sin credenciales y evitá ejecutar el paso siguiente.

## 2 · Después de revisar el diagnóstico

Conservá el respaldo habitual de tu base. Detené Ágora, la recarga automática y otros procesos de escritura. Dejá MariaDB encendida. Usá la misma carpeta, perfil y configuración. Se necesitan permisos para crear tablas con claves foráneas, insertar datos y actualizar el documento editorial.

```shell
node m23b.mjs --aplicar
node m23b.mjs --check
```

Esperamos «M2.3b YA APLICADA · reconstrucción correcta». Conservá fuera de Git el respaldo privado de M23b del directorio .agora/respaldos de tu perfil. Incluye el documento previo y los dos archivos que se modifican. Repetir la aplicación con la migración íntegra deja todo igual.

## 3 · Revisar la app

Reiniciá el servidor y recargá el navegador sin caché. En otra terminal, desde la misma raíz, ejecutá

```shell
node m23b/verificar-app.mjs
```

Se comprueban las cuatro tablas, el lector, los datos del Playground y Árboles, y las 17 referencias del laboratorio. Deberían conservarse 2486 nodos y 6545 aristas. Usá el verificador de esta entrega desde la activación. El de M2.3a espera el formato anterior.

## Alcance técnico

- Se agregan familias_relacion_contextual, tipos_relacion_contextual, manifestaciones y relaciones_contextuales. Las identidades ma0001 a ma0056 y rc0001 a rc0037 se asignan durante la migración inicial. Los identificadores y el orden de la app se conservan.
- El documento de MariaDB labo.edicion.EN.I.7.27.v1 conserva la formulación editorial y las propuestas de sentidos. Los campos migrados quedan en null como marcadores de posición. El lector reconstruye las listas a partir de las tablas.
- Se agrega src/repositories/manifestaciones.repository.mjs y se actualizan src/labo/snapshot.js y public/js/lab/semanticReview.js. Se corrigen las citas del laboratorio para n15 y n16. No se modifica el HTML autónomo.
- La revisión lógica de referencia es fa5d1bb3b9e1b57feaa08b35dcb2a2a8e63c0ecc085941171de2ac7ba73cc53b. El verificador exige además la versión física M2.3b/v1 y el contenido de las tablas.
- Las pruebas unitarias opcionales se ejecutan mediante `node --test m23b/manifestaciones.test.mjs`. Usan casos ficticios en memoria.

## Interrupciones y reversión opcional

MariaDB crea las tablas antes de la transacción de datos. Los cambios de archivos también son independientes de la transacción. Ante un corte, dejá Ágora detenida y volvé a ejecutar el diagnóstico. Si informa M2.3a compatible con tablas vacías, la aplicación puede continuar desde ese estado. Si hay una discrepancia, conservá los archivos y el respaldo para revisarla.

Para volver desde M2.3b íntegra a M2.3a, con la app y otros escritores detenidos, usá el mismo perfil y la misma carpeta.

```shell
node m23b.mjs --revertir
node m23a.mjs --check
```

El programa valida el respaldo, restaura el documento y retira las filas de esta migración. Las cuatro tablas quedan vacías. Tras confirmar la transacción restaura los archivos anteriores. Si el proceso se interrumpe entre esos dos pasos, el diagnóstico indicará código de transición y se podrá repetir la reversión. No se borran ediciones posteriores que difieran de la versión esperada.
