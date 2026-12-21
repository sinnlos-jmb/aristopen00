# Ágora · M2.2b · Evidencias del Libro I

Base de partida M2.2a verificada, rama updating de sinnlos-jmb/aristopen00. Usá Node 22 o posterior y la configuración habitual de Ágora. Esta entrega requiere la carpeta m22a del proyecto.

## 1 · Comprobación inicial

Extraé el contenido del ZIP en la raíz de aristopen. Los dos elementos nuevos, m22b.mjs y m22b, deben quedar junto a m22a.mjs y m22a. Para este primer paso dejá MariaDB encendida. No hace falta iniciar el servidor.

```shell
node m22b.mjs --check
```

Es una transacción de solo lectura. Simula la migración y el cambio del servidor en memoria. No crea respaldos ni modifica archivos o tablas. El resultado esperado es «M2.2b COMPATIBLE · simulación correcta». Si hay una discrepancia, detenete y compartí el mensaje de la terminal sin credenciales ni respaldos.

## Alcance exacto

| Núcleo | Índice de evidencia desde cero | Antes | Después |
|---|---|---|---|
| n03 | 0 | 1098a8-12 | 1098a7-8 |
| n15 | 1 | 1094b10-11 | 1094b7-10 |
| n16 | 1 | 1102b31-33 | 1102b33-1103a1 |
| n16 | 2 | 1102b31-33 | 1102b33-1103a1 |

La primera cita de n16 (índice 0) conserva 1102b28-31 y se amplía hasta «ᾗ κατήκοόν ἐστιν αὐτοῦ καὶ πειθαρχικόν». Las cinco citas intervenidas se comprueban literalmente. Para el conjunto de 49 se usa la normalización del lector, que contempla acentos, puntuación y marcas de línea.

En MariaDB solo se actualiza la columna contenido de la fila labo.edicion.EN.I.7.27.v1 de documentos. Se mantienen el esquema, las 175 subunidades, el texto bilingüe, los 160 sentidos, sus 160 vínculos y las 56 manifestaciones. La normalización en tablas de las evidencias queda para otra etapa.

Al aplicar se actualiza también src/labo/edicion-m1.js para que Árboles reconstruya las referencias de evidencias y manifestaciones desde el catálogo activo. Se reconoce la versión original con finales de línea LF o CRLF. Si hay ediciones locales desconocidas, el programa se detiene. No se toca el HTML autónomo ni los JSON de partida. Conservá el cambio del servidor en el repo junto con el instalador. La base de datos se migra por separado en cada instalación.

## 2 · Aplicación después de confirmar el diagnóstico

Conservá tu respaldo habitual. Detené Ágora, la recarga automática y los procesos de escritura. Dejá MariaDB encendida. Desde la misma carpeta ejecutá por separado las dos órdenes.

```shell
node m22b.mjs --aplicar
node m22b.mjs --check
```

El respaldo privado del documento y del módulo original se guarda en .agora/respaldos dentro de tu perfil. Conservá esa copia fuera del repo. El programa relee la fila en la transacción, verifica la proyección y confirma. El archivo del servidor se instala por separado y admite ambas revisiones. Si se interrumpe la operación, mantené Ágora detenida y volvé a comprobar el estado con --check. La repetición de --aplicar no duplica datos.

El control posterior debe indicar «M2.2b YA APLICADA · comprobación correcta».

## 3 · Verificación con el servidor iniciado

Reiniciá Ágora y recargá sin caché. En otra terminal, desde aristopen, ejecutá el verificador de la edición actual.

```shell
node m22b/verificar-app.mjs
```

Usa GET locales contra el puerto configurado. Comprueba las 49 evidencias, las 56 manifestaciones, las 175 subunidades bilingües sin avisos y la proyección de 2486 nodos y 6545 aristas. Los verificadores de etapas anteriores esperan sus revisiones respectivas.

En Árboles, abrí las manifestaciones «Razón» y «Palabra» de n16. Ambas deben remitir a «Persuasión y exhortación». La analogía del padre y los amigos sigue siendo una subunidad independiente.

## Reversión opcional

Solo desde M2.2b, con la aplicación detenida y el respaldo privado disponible.

```shell
node m22b.mjs --revertir
node m22a.mjs --check
```

La reversión restaura el documento y el módulo anterior. Con la app reiniciada se puede volver a usar el verificador de M2.2a. Una edición posterior o cambios locales desconocidos impiden sobrescribirlos.

## Revisiones

- M2.2a · c8ec0c66289db5574c2e0de3e1d0f5ff5dadce30ddd92b0b89b45238e0cf248b
- M2.2b · 7b420f818c9afb99b72bf53185060d67a9e749e633752d450fc9d24122df89f0

Las pruebas de preparación utilizaron una copia con la huella inicial indicada, SQLite con un adaptador de ensayo y un servidor HTTP local de prueba. El diagnóstico en MariaDB es el primer paso de la instalación.
