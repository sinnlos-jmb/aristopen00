# Ágora · M2.2a · Anclajes bilingües de EN I

Preparado para la rama updating, rev04_m1, commit a4d6f5bbc0942c6d416d3fec317b4e8caf347c2c, con M2.1 activa. Requiere la instalación habitual de Ágora con sus dependencias y Node 22 o posterior. No actualiza el HTML autónomo.

## Paso 1 · Diagnóstico de solo lectura

Extraé el ZIP en la raíz de aristopen. El archivo m22a.mjs y la carpeta m22a se colocan junto a m21.mjs. Si mantenés el paquete en otra carpeta, usá la ruta absoluta del archivo desde la raíz de aristopen. El programa localiza la app por la carpeta de la terminal y sus recursos por la ruta del instalador.

Con MariaDB encendida ejecutá únicamente esta orden para el primer paso.

```shell
node m22a.mjs --check
```

Es también la opción predeterminada. Abre una transacción de solo lectura. Simula la edición en memoria con el lector, el índice de tagueo, los doce recursos, el Playground y Árboles. No necesita que el servidor web esté iniciado. No contacta a ningún proveedor de IA. No crea tablas, respaldos ni otros archivos. La salida esperada incluye «M2.2a COMPATIBLE · simulación correcta». Esto no comprueba permisos de escritura.

Ante cualquier discrepancia, conservá el mensaje de la terminal y detenete. No compartas credenciales, .env ni respaldos privados.

## Alcance

El inicio castellano «Y si esto es así» aparece en los §§27, 40, 41 y 47. El lector puede empezar la búsqueda en un capítulo anterior. El índice de tagueo ya restringe la búsqueda a una unidad, pero podía extender 1101a19-21 desde el §40 hasta el §41. Cada inicio de la tabla se localiza una sola vez en la lengua correspondiente tras normalizar el Libro I.

| Subunidad | Párrafo | Nuevo inicio castellano | Inicio griego |
|---|---|---|---|
| 1101a6-8 | I.10 §40 | Y si esto es así, jamás será desgraciado | εἰ δ᾽ οὕτως, ἄθλιος μὲν οὐδέποτε |
| 1101a19-21 | I.10 §41 | Y si esto es así, llamaremos bienaventurados | εἰ δ᾽ οὕτω, μακαρίους ἐροῦμεν |
| 1102a18-23 | I.13 §47 | Y si esto es así, es evidente que el político | εἰ δὲ ταῦθ᾽ οὕτως (se conserva) |

Se modifican cinco inicios en tres filas de subunidades. Los finales, las referencias Bekker, la traducción y el texto griego permanecen intactos. En la misma transacción, el campo baseEditada del documento labo.edicion.EN.I.7.27.v1 registra la nueva huella para que el servidor reconozca el corpus corregido. El contenido de los núcleos, los sentidos y el resto de ese documento se conservan. No se sustituyen archivos de la aplicación.

## Paso 2 · Aplicación posterior al diagnóstico

Conservá tu respaldo habitual. Detené la aplicación y los procesos que puedan escribir en esta base, incluida la recarga automática. Dejá MariaDB encendida.

```shell
node m22a.mjs --aplicar
node m22a.mjs --check
```

El programa guarda las anclas originales y el documento afectado en .agora/respaldos dentro del perfil del usuario. La copia es privada y debe quedar fuera de Git. Revalida la edición y comprueba la lectura de las filas antes de confirmar la transacción. Si se repite sobre la versión final, no duplica registros. El segundo comando debe indicar «M2.2a YA APLICADA · comprobación correcta». Ante una confirmación incierta, mantené la app detenida y comprobá el estado con --check.

## Paso 3 · Verificación de la app

Reiniciá el servidor y recargá el navegador sin caché. En otra terminal, desde aristopen, ejecutá el verificador de esta edición.

```shell
node m22a/verificar-app.mjs
```

Usa GET al servidor local, con el puerto configurado. Comprueba la lectura en ambos idiomas, las tres ubicaciones en el grafo y en Árboles, el catálogo, los enigmas y los sentidos de M1. Los verificadores históricos de M1 y M2.1 esperan la huella anterior y pueden rechazar esta nueva edición. Para la revisión actual usá m22a.mjs --check y m22a/verificar-app.mjs.

Resultado previsto en el lector y el Playground

- 175 de 175 subunidades con rangos en ambos idiomas, sin los tres avisos de lectura. Se conservaron los rangos de las otras 172.
- 2.486 nodos y 6.545 aristas. Se recuperan dos enlaces EN_PARRAFO hacia los §§40 y 41. El §47 ya tenía vínculo gracias al griego.
- Para revisar visualmente los pasajes, buscá «El límite de Príamo», «Bienaventurados en cuanto hombres» y «La analogía con la medicina».

## Reversión

Con la app detenida, desde el mismo usuario, ruta y configuración de MariaDB, ejecutá lo siguiente solo si necesitás volver a M2.1.

```shell
node m22a.mjs --revertir
node m22a.mjs --check
```

Se exige la copia original y una coincidencia exacta con la edición esperada. Vuelven las anclas y la huella anteriores, con sus tres avisos conocidos. Las marcas automáticas de actualización de MariaDB pueden cambiar. Para deshacer otros incrementos, respetá el orden inverso de instalación.

## Pruebas y referencias

| Control | Huella SHA-256 |
|---|---|
| Corpus M2.1 | 3b3e9d8acb97ae6f14996f19b2e252cac6797231629663885d1c8f264a059c86 |
| Corpus M2.2a | c8ec0c66289db5574c2e0de3e1d0f5ff5dadce30ddd92b0b89b45238e0cf248b |
| Texto en ambas ediciones | aed308d1396fcf6ab75ae7c82d5ca82b8e4a9f3ed6dd669bc17d5c42166f0e93 |

Ensayos con los datos reconstruidos de M2.1, SQLite con adaptador y servidor HTTP de prueba. Se verificaron simulación, aplicación, relectura, segunda ejecución, reversión, fallo simulado antes de la cuarta escritura y comparación de nodos y enlaces. La ejecución en el motor MariaDB del usuario está pendiente.

## Para revisar en M2.2b

Localizar las dos versiones de una subunidad no garantiza que todas las evidencias estén asignadas a la subunidad adecuada. Cuatro anclas griegas de las 49 evidencias aparecen en un pasaje vecino. Se preservan los registros hasta revisar su función argumentativa.

| Núcleo | Evidencia | Referencia actual | Pasaje que contiene el ancla |
|---|---|---|---|
| n03 | τὸ δ᾽ αὐτό φαμεν ἔργον εἶναι τῷ γένει | 1098a8-12 | 1098a7-8 |
| n15 | κάλλιον δὲ καὶ θειότερον ἔθνει καὶ πόλεσιν | 1094b10-11 | 1094b7-10 |
| n16 | πείθεταί πως ὑπὸ λόγου τὸ ἄλογον | 1102b31-33 | 1102b33-1103a1 |
| n16 | ἡ νουθέτησις καὶ πᾶσα ἐπιτίμησίς τε καὶ παράκλησις | 1102b31-33 | 1102b33-1103a1 |
