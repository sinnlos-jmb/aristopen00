# Ágora · M2.1 · Sentidos y conceptos

Preparado sobre updating, revision03, commit fad7bda92d0a5886183c4aa3c5098206299c56dd. Requiere M1 aplicada, el servidor de MariaDB y las dependencias de la aplicación. Usá la versión de Node que utilizaste para M1 (22 o posterior).

## Paso 1 · Diagnóstico

Copiá m21.mjs y la carpeta m21 completa junto a m1.mjs, en la raíz de aristopen. Se puede mantener el paquete en otra carpeta si ejecutás el archivo mediante su ruta absoluta desde la raíz del proyecto. El instalador resuelve la app desde la terminal y sus recursos desde la ubicación de m21.mjs.

Ejecutá sólo esta orden en el primer paso.

```shell
node m21.mjs --check
```

Sin argumentos hace la misma comprobación de solo lectura. No crea tablas, no escribe respaldos, no cambia el código ni llama a un LLM. Verifica la revisión M1, las fuentes, las claves, las remisiones, las asignaciones de los núcleos y la reconstrucción exacta de la proyección. También comprueba que Árboles conserve los cuatro sentidos propuestos y las nueve manifestaciones de ψυχή. Al finalizar debe decir «M2.1 COMPATIBLE · simulación correcta». No prueba permisos de escritura. Si hay una discrepancia, detenete y compartí sólo el diagnóstico, sin claves ni respaldos.

## Paso 2 · Aplicación posterior

Después de revisar el diagnóstico, conservá un dump reciente y detené todos los procesos de la app, incluidos los que se reinician automáticamente. Mantené MariaDB encendida. Usá la misma configuración local de M1. La cuenta necesita poder crear tablas InnoDB, definir las claves foráneas y modificar los datos afectados. No ejecutes el esquema SQL por separado.

```shell
node m21.mjs --aplicar
node m21.mjs --check
```

El instalador registra la ruta de la copia puntual en .agora/respaldos dentro del perfil del usuario. Conservá el archivo privado fuera de Git. Guarda las 56 listas originales y el código anterior. Los únicos archivos de la app afectados son src/repositories/conceptos.repository.js y el nuevo src/repositories/sentidos.repository.mjs.

Las dos tablas se crean antes de la transacción de datos. Durante la transacción se insertan los registros y se comprueba su reconstrucción. Solo entonces se ponen en NULL las listas migradas de conceptos.sentidos y se activa la marca agora.modelo.sentidos.v1 en documentos. Se relee la edición antes de confirmar. Las lecturas públicas recuperan el formato JSON habitual a partir de las tablas. Se bloquean las antiguas operaciones de importación y borrado global del árbol estático mientras esté activa M2.1.

El resultado esperado de la segunda orden es «M2.1 YA APLICADA · reconstrucción correcta». Repetir la aplicación en ese estado no duplica datos. Conservar la misma revisión de corpus que M1 es intencional. M2.1 cambia el almacenamiento y mantiene intactas las decisiones editoriales.

## Paso 3 · Comprobar la app

Reiniciá la app y reutilizá el verificador de M1.

```shell
node m1/verificar-app.mjs
```

La verificación de M1 controla la compatibilidad de la app y conserva ese nombre. La activación relacional se comprueba con m21.mjs --check. En la referencia probada aparecen 2.486 nodos y 6.543 aristas. Continúan los avisos conocidos de 1101a6-8, 1101a19-21 y 1102a18-23. Comprobá en Árboles las propuestas de ψυχή y los sentidos de τέλειος. En el Playground verificá Duración y bondad.

## Reversión y fallos

Detené la app antes de revertir. Usá el mismo usuario, equipo, ruta y configuración. Primero se revierte M2.1 si es necesario volver a M1. No uses el comando de reversión de M1 con M2.1 activa.

```shell
node m21.mjs --revertir
node m21.mjs --check
```

La reversión solo procede si la edición y las dos tablas coinciden con las huellas previstas. Recupera las listas JSON, retira la marca, vacía las dos tablas de M2.1 y restaura el código. Las tablas permanecen vacías para evitar borrar estructuras. El contador de identificadores puede avanzar. El DDL y los archivos están fuera de la transacción SQL. Una interrupción puede dejar una o dos tablas vacías o el código de transición. En ese caso mantené la app detenida y repetí --check. El instalador reconoce las tablas propias mediante sus comentarios y comprueba las claves foráneas. Nunca fuerces una versión distinta ni borres datos para que pase una comprobación.

## Qué se normaliza

| Tabla | Función |
|---|---|
| conceptos | Identidades existentes del árbol estático. Se conservan los 221 nodos. |
| sentidos | Identificador independiente, etiqueta y definición cuando existe. |
| concepto_sentido | Concepto, clave pública local, sentido, orden, referencia, voz, ancla y remisiones ver y en. |

Se preservan los 160 registros independientes de 56 conceptos, con 160 vínculos y 139 claves locales distintas. Se pueden compartir sentidos mediante vínculos explícitos. Los números internos no son identificadores editoriales. El par concepto y clave local conserva las URL y referencias previas. Las cuatro claves completa de arete, bios, praxis y hedone siguen separadas.

Las referencias ver y en siguen siendo selectores editoriales de concepto o concepto#sentido. Se validan en la proyección. Las manifestaciones y sus interpretaciones quedan para M2.3. La propuesta logos#lenguaje se conserva como candidata. El archivo de edición M1 y su catálogo de núcleos siguen vigentes. No se actualizan la interfaz ni el HTML autónomo.

## Pruebas

```shell
node --test m21/sentidos.test.mjs
```

Se incluyen seis pruebas sin base de datos. Para preparar la entrega se ensayaron también diagnóstico, aplicación, repetición, interrupción al crear tablas, fallo durante las escrituras, negativa a sobrescribir una edición posterior y reversión con los datos reconstruidos de M1. Se usó SQLite con un adaptador para las pruebas de SQL y un servidor local de prueba para el verificador. El control del motor MariaDB real corresponde a la instalación local.
