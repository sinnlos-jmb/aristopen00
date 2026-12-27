# Ágora · M2.7a · Estado del Libro I en la portada

Propuesta opcional para la rama updating. Extraé m27a en la raíz junto a los incrementos anteriores. Se usa el reemplazo de archivos de M2.2b. Se modifican public/js/content/repository.js y public/js/views/landing.js. No se escribe en MariaDB ni se alteran las FAQ o los paseos.

## Comprobación

Desde la raíz, ejecutá primero `node m27a/migracion.mjs --check`. Esta simulación valida los archivos de partida y la sintaxis de la proyección sin conectarse al servidor. Si se detiene, conservá la salida y los cambios locales.

Para instalar, ejecutá

```sh
node m27a/migracion.mjs --aplicar
node m27a/migracion.mjs --check
```

Con Ágora en ejecución, verificá desde la misma carpeta.

```sh
node m27a/migracion.mjs --app
```

La prueba lee los archivos servidos y los datos de la API. Reconstruye el índice con buildStore, contrasta el total con el recorrido recursivo del árbol y muestra las cifras de las demás tarjetas. Si falta el servicio de Paseos, revisá que M2.7 esté instalada y el servidor reiniciado. Recargá la página con Ctrl+F5. Para restaurar la versión anterior, ejecutá `node m27a/migracion.mjs --revertir` en el mismo equipo. El respaldo se guarda en ~/.agora/respaldos.

## Qué cuenta cada tarjeta

- Lectura bilingüe. Se cuentan las unidades, los párrafos distintos que abarcan y las subunidades. La referencia final se ordena por página, columna y línea Bekker. Indica alcance del material, sin certificar la revisión de cada ancla.
- Red conceptual. S.N indexa las raíces y descendientes por ID. Las divisiones explícitas del árbol se informan aparte. Los sentidos son registros asociados a los conceptos del árbol. No se suma el árbol funcional, que puede reutilizar IDs.
- Diálogo. Se cuentan las FAQ con pregunta y los trayectos publicados por FAQ. El piloto local de educación podría estar disponible aun cuando no exista un trayecto publicado en MariaDB.
- Argumentos. Cada referencia de un núcleo a una evidencia cuenta como un vínculo. Una misma evidencia puede contribuir a varios núcleos.
- Investigación. Se cuentan los interrogantes pendientes y el subconjunto del eje Formación humana.
- Cierre libro uno. Solo se incluyen los paseos de esta colección que devuelve la edición activa. Una segunda aparición del mismo episodio no vuelve a sumarlo. La cuenta incluye la presentación.

Los datos adicionales proceden del catálogo semántico servido por Ágora y de la edición de Paseos. No se guarda otra copia. Una fuente ausente se marca con «Sin datos». La navegación cancela las cargas pendientes.

La preparación incluyó el ensayo de aplicación repetida, reversión y nueva instalación. Se comprobó el panel aislado en Chromium a 390, 680 y 1080 píxeles, con datos de prueba, una división anidada y una caída simulada del servicio de Paseos. Las cifras de la instalación personal se comprueban con --app.
