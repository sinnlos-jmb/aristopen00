# Ágora · M2.3n · Prudencia y formación del carácter

Requiere M2.3m verificada en la revisión lógica `32fd882cebc42c12b569f01f7a74972866420740bbf46b6eeb4adf9906fe7329`. Extraé la carpeta `m23n` en la raíz de aristopen, junto a `m23m`. Conservá los incrementos anteriores. Usá la misma versión de Node y configuración de MariaDB que en M2.3m.

## Primero, solo lectura

Desde la raíz del proyecto, con MariaDB en funcionamiento, ejecutá

```sh
node m23n/migracion.mjs --check
```

La simulación reconstruye los datos y comprueba el lector, el catálogo, el grafo y los árboles en memoria. Guardá la revisión simulada. Si aparece «DETENIDA», conservá la salida y revisá la causa antes de aplicar.

| Control | M2.3m | M2.3n prevista |
|---|---:|---:|
| Subunidades bilingües | 175 | 175 |
| Núcleos | 17 | 17 |
| Evidencias | 74 | 75 |
| Vínculos de núcleos con evidencias | 75 | 76 |
| Manifestaciones | 75 | 76 |
| Nodos | 2701 | 2720 |
| Aristas | 7338 | 7432 si se incorpora la etiqueta de subunidad en §52, 7431 si ya estaba |

## Aplicación y comprobación

1. Si la simulación es correcta, detené el servidor Node de Ágora y dejá MariaDB en funcionamiento. Evitá editar archivos y datos durante la operación.
2. Ejecutá `node m23n/migracion.mjs --aplicar`. El programa crea y valida un respaldo privado en `~/.agora/respaldos`. Conservalo para verificar y revertir.
3. Ejecutá `node m23n/migracion.mjs --check`. La revisión activa debe coincidir con la simulada.
4. Reiniciá el servidor y ejecutá `node m23n/migracion.mjs --app`. Esperá «M2.3n VERIFICADA» y recargá el navegador.

## Qué revisar en la aplicación

El texto bilingüe permanece intacto. La opción A mantiene «el pensar» y «del pensamiento» en I.6 §18. En el léxico se encuentran cinco formas de φρονέω, φρόνησις y φρόνιμος, más una de ἔμφρων como lexema independiente.

| Pasaje | Forma | Lectura |
|---|---|---|
| I.5 §10 | φρονίμων | Quién concede el honor |
| I.6 §18 | φρονεῖν | El pensar y el ver |
| I.6 §18 | φρονήσεως | «Del pensamiento», con «de la prudencia» como alternativa abierta |
| I.8 §31 | φρόνησις | Opinión sobre la felicidad |
| I.10 §40 | ἔμφρονα | Sensato. Su relación con la prudencia queda abierta |
| I.13 §52 | φρόνησιν | La prudencia entre las virtudes dianoéticas |

En Árboles, buscá «Prudencia». El sentido práctico conduce a la manifestación de n07 y a la tercera evidencia, ev0075. Se mantienen los sentidos anteriores. En §18 el paralelo con Metafísica Θ.6 deja abierto el alcance de la comparación. La relación con lo elegible se atribuye a nuestra lectura. El destino de I.7 pasa de «confirma» a «anticipa».

En Ejes transversales se suman dos interrogantes a Caminos del argumento y tres a Formación humana. En la última página de Formación humana abrí «La adquisición de la prudencia y la formación del carácter». Los seis pasajes del Libro I se distribuyen en la columna derecha, con paginación. «Ver detalle» indica dónde retomar la cuestión en II y VI. Estas referencias a otros libros son orientaciones de lectura. Los cinco interrogantes quedan pendientes.

## Reversión

Con el servidor detenido ejecutá `node m23n/migracion.mjs --revertir`. Reiniciá el servidor y comprobá el regreso con `node m23m/migracion.mjs --app`. Si se corta una operación, mantené el servidor detenido y ejecutá primero la comprobación de solo lectura de M2.3n. El programa protege los cambios posteriores y los archivos locales incompatibles.

La migración utiliza las tablas existentes de documentos, subunidades, relaciones y destinos, sentidos, etiquetas, evidencias y manifestaciones. Actualiza public/js/lab/argumentTreeData.js, public/js/lab/argumentTreeView.js y src/labo/edicion-m1.js. No escribe en el documento bilingüe ni cambia el esquema.

## Alcance de las pruebas

La preparación incluyó la reconstrucción de los pasajes a partir de datos históricos, 175 anclas bilingües, el grafo parcial, la navegación de los dos ejes en una interfaz simulada, la escritura y reversión en SQLite temporal y las pruebas de archivos con finales de línea de Windows. Los totales del grafo completo y la integración en MariaDB se comprueban en la instalación local.
