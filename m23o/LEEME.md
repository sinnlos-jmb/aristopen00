# Ágora · M2.3o · Decisión, felicidad y formación del carácter

Partí de M2.3n verificada, con revisión `0be6cb8f37bd823477ef40173076e1cacf36286c79a3d8c1a2b63418c436223f`. Extraé la carpeta `m23o` en la raíz de aristopen, junto a `m23n`. Conservá las carpetas anteriores y usá el mismo entorno Node y MariaDB.

## Primero, solo lectura

Desde la raíz de aristopen, con MariaDB en funcionamiento, ejecutá

```sh
node m23o/migracion.mjs --check
```

Guardá la revisión simulada. La comprobación proyecta los cambios en memoria y verifica el lector, el catálogo, el grafo y los árboles. Si aparece «DETENIDA», guardá la salida para revisar la causa antes de aplicar.

## Controles de lectura

| Pasaje | Forma | Castellano |
|---|---|---|
| I.1 §1 | προαίρεσις | toda acción y decisión |
| I.4 §8 | προαίρεσις | todo conocimiento y toda decisión |
| I.5 §10 | προαιρούμενοι | al decidirse por una vida de bestias |
| I.7 §22 | προαιρέσει | en toda acción y decisión |
| I.13 §46 | προαίρεσιν | nuestro propósito inicial |
| I.13 §50 | προαιρουμένων | cuando decidimos moverlos |

Se conservan el texto griego, la traducción de §§22 y 46 y «elegimos» para αἱρούμεθα en §23. En §1 la glosa entre paréntesis recupera τε. En §10 se mantienen los identificadores del verbo, la ocurrencia y la proposición. Las tres lecturas siguen abiertas. La segunda propone que los muchos se deciden por esa vida en vista del placer que identifican con la felicidad.

En Árboles, buscá «Decisión». El sentido «Propósito de la investigación» lleva a §46. La nueva manifestación de n16 remite al ejemplo corporal de §50 mediante la sexta evidencia ya registrada. Queda en estudio el alcance de la analogía con el alma.

En Ejes transversales hay tres interrogantes nuevos en Caminos del argumento y tres en Formación humana. La estrella identifica las dos entradas al tema «Decidir, elegir la felicidad y obrar por las acciones mismas». El tema queda pendiente para FAQ y paseos a partir del Libro VI. Las seis preguntas siguen abiertas.

Los controles esperan 175 subunidades, 17 núcleos, 75 evidencias, 76 vínculos de núcleos con evidencias, 77 manifestaciones y 2740 nodos. El recuento de aristas se calcula según las etiquetas ya presentes.

## Aplicación y verificación

1. Si la simulación fue correcta, detené el servidor Node y mantené MariaDB en funcionamiento. Evitá ediciones simultáneas.
2. Ejecutá `node m23o/migracion.mjs --aplicar`. La migración crea y valida un respaldo privado en `~/.agora/respaldos`. Conservalo para verificar o revertir.
3. Ejecutá `node m23o/migracion.mjs --check`. La revisión activa debe coincidir con la simulada.
4. Reiniciá el servidor y ejecutá `node m23o/migracion.mjs --app`. Esperá «M2.3o VERIFICADA» y recargá el navegador.

La migración actualiza los documentos, el concepto, la introducción de §10, las etiquetas, los sentidos y las manifestaciones en las tablas existentes. Ajusta `public/js/lab/argumentTreeData.js`, `public/js/lab/argumentTreeView.js` y `src/labo/edicion-m1.js`. No modifica el esquema.

## Reversión

Con el servidor detenido, ejecutá `node m23o/migracion.mjs --revertir`. Reiniciá el servidor y verificá el regreso con `node m23n/migracion.mjs --app`. Si se interrumpe una operación, mantené el servidor detenido y empezá por `node m23o/migracion.mjs --check`. Conservá el respaldo y la salida del comando.

## Alcance de las pruebas de preparación

Se reconstruyeron los pasajes a partir de datos históricos y se probaron las anclas bilingües, el grafo parcial, la navegación simulada por los dos ejes y la escritura y reversión en SQLite temporal. También se probaron los archivos con finales de línea de Windows. La verificación con la base MariaDB y el grafo completo se realiza en tu instalación.
