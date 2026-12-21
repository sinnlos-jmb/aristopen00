# Ágora · M2.2c · Normalización de evidencias en MariaDB

Preparado para la rama updating de sinnlos-jmb/aristopen00 con M2.2b verificada. Requiere Node 22 o posterior, las dependencias habituales del proyecto y las carpetas m22a y m22b. No se requiere un dump para el diagnóstico.

## 1 · Solo lectura

Extraé el contenido del ZIP en la raíz de aristopen. Deben quedar m22c.mjs y la carpeta m22c junto a m22b.mjs. La extracción únicamente agrega archivos de esta entrega. Dejá MariaDB encendida y ejecutá desde aristopen la siguiente orden.

```shell
node m22c.mjs --check
```

El diagnóstico abre una transacción de solo lectura. Comprueba el documento activo, las claves de origen y la compatibilidad de las tablas. Simula la separación y la reconstrucción, genera los doce recursos y verifica el lector, el catálogo, Playground y Árboles en memoria. No necesita el servidor HTTP. No crea archivos, respaldos ni tablas. Tampoco comprueba permisos de escritura.

Esperamos «M2.2c COMPATIBLE · simulación correcta» y «Solo lectura. Sin modificaciones.». Ante una discrepancia, detenete y compartí la salida sin datos de conexión ni archivos privados.

## 2 · Solo después de validar el paso 1

Conservá tu respaldo habitual de MariaDB. Detené Ágora, sus procesos de recarga automática y los demás escritores. Dejá encendida MariaDB. El usuario de la base debe poder crear las tres tablas con sus claves foráneas y modificar los datos que se migran.

```shell
node m22c.mjs --aplicar
```

El instalador crea una copia privada del documento editorial y del archivo de lectura original en .agora/respaldos bajo el perfil del usuario. Conservá esa copia fuera de Git. El programa crea las tablas que falten y activa los datos en una transacción independiente. Relee el catálogo antes de confirmar. Al terminar, comprobá el nuevo estado.

```shell
node m22c.mjs --check
```

Buscá «Lectura desde tablas» y «M2.2c YA APLICADA · reconstrucción correcta». La revisión lógica sigue siendo 7b420f818c9afb99b72bf53185060d67a9e749e633752d450fc9d24122df89f0. El cambio afecta el almacenamiento y conserva exactamente lo que consumen los lectores.

## 3 · Verificación integral

Reiniciá el servidor, recargá sin caché y ejecutá en otra terminal desde aristopen.

```shell
node m22c/verificar-app.mjs
```

Este verificador comprueba que MariaDB tiene activas las tres tablas y consulta el servidor local mediante GET. El verificador de M2.2b por sí solo no distingue las dos formas de almacenamiento. Asegurate de que la app y la terminal usan la misma configuración.

Resultados previstos en M2.2c

- 16 núcleos, 49 evidencias, 49 relaciones núcleo–evidencia.
- 49 de 49 anclas localizadas en 32 subunidades de 15 párrafos.
- 56 manifestaciones, 34 asignaciones de sentido. Se conservan las cinco manifestaciones implícitas.
- 175 de 175 subunidades bilingües sin avisos, 2486 nodos y 6545 aristas.

## Cambios que deben quedar en el repo

Al aplicar, el programa instala src/repositories/evidencias.repository.mjs y ajusta src/labo/snapshot.js. Conservá ambos junto con m22c.mjs y m22c. La copia privada contiene datos editoriales y queda fuera del repositorio. Los cambios de MariaDB se hacen localmente en cada instalación.

El archivo m22c/esquema.sql es una plantilla del instalador. No lo ejecutes por separado. El programa toma el tipo y cotejo de las dos claves externas desde tu propio esquema. No sobrescribe tablas homónimas ajenas ni versiones locales de los dos archivos que no reconoce.

## Reanudación y reversión

MariaDB puede confirmar el DDL de forma independiente. Si el proceso se corta, pueden quedar tablas vacías o código compatible con ambas versiones. Mantené el servidor detenido y ejecutá --check. Si confirma la edición anterior y todo es compatible, el instalador puede reanudar --aplicar. Una confirmación incierta requiere comprobar el estado antes de volver a escribir. No elimines tablas ni respaldos a mano.

Para volver a M2.2b desde esta edición sin cambios posteriores, detené el servidor y usá el respaldo privado desde el mismo perfil y la misma carpeta de instalación.

```shell
node m22c.mjs --revertir
node m22b.mjs --check
```

El programa restaura el documento original, retira las filas verificadas y recupera el código anterior. Conserva las tres tablas vacías para una reinstalación. Se detiene si encuentra modificaciones posteriores o referencias externas a las nuevas tablas. Una vez iniciada la app se puede usar m22b/verificar-app.mjs.

## Pruebas incluidas

```shell
node --test m22c/evidencias.test.mjs
```

Las siete pruebas unitarias se ejecutan sin conexión a la base. El ensayo de integración de esta entrega utilizó una copia de M2.2b, un adaptador SQLite y un servidor HTTP local de prueba. Los tipos, permisos y operaciones específicos de tu instancia MariaDB se verifican durante la instalación.
