# Ágora · M2.6b · ¿Qué queda cuando nadie actúa?

El ZIP agrega únicamente la carpeta m26b. Extraelo en la raíz de aristopen, junto a m26a. Conservá los incrementos anteriores. El punto de partida es M2.6a aplicada, revisión a78c832789ade7ed0e3ee789daadff53d7c6857177f39cac1ba1fb72a691ae22, con la vista de Paseos y la de Árboles de la rama updating.

## Simulación

Desde la raíz del proyecto, con MariaDB disponible y el mismo Node utilizado en M2.6a, ejecutá

```sh
node m26b/migracion.mjs --check
```

Este paso es de solo lectura. Debe indicar «Comprobación correcta». Si aparece «DETENIDA», conservá la salida y revisá la causa antes de aplicar. Se esperan 94 interrogantes pendientes, 40 en Formación humana, 2956 nodos y 8439 aristas. De los ocho interrogantes del §32, seis son nuevos y dos conservan su identidad de M2.3q. El agregado previsto es de 30 relaciones editoriales y seis enlaces de apertura desde núcleos.

## Instalación

Con el servidor Node detenido y MariaDB activa, ejecutá

```sh
node m26b/migracion.mjs --aplicar
node m26b/migracion.mjs --check
```

La revisión activa debe coincidir con la simulada. Reiniciá la aplicación y ejecutá

```sh
node m26b/migracion.mjs --app
```

El último comando verifica por HTTP las dos vistas, la lectura, el catálogo y las proyecciones de Playground y Árboles. Las pruebas de interacción del piloto usan un DOM simulado.

## Recorrido en el navegador

1. Recargá la aplicación y entrá en Laboratorio → Recorrer y dialogar → Paseos → Cierre libro uno → De obedecer a decidir. Avanzá al §32.
2. Explorá las tres alternativas de «Filón duerme» y las tres de «Filón en Olimpia». Compará respuestas. Pasá al §51 y volvé al §32. El paseo conserva las elecciones por separado hasta salir.
3. Desplegá el texto de §32. La traducción ocupa tres quintos del espacio útil a la izquierda y el texto griego, dos quintos a la derecha. El griego es un punto tipográfico menor. Usá los controles A− y A+ compartidos con el lector. Al reducir el ancho disponible, las columnas se apilan con el castellano primero. La misma convención rige en las cuatro paradas y en las fichas del explorador.
4. Compará los dos momentos de la formación en la tabla. En el diagrama abrí «Hace posible» y «Puede consolidar». El trazo continuo desciende desde la disposición hasta la actividad. El retorno discontinuo expresa la hipótesis de consolidación. El esquema general también señala el ciclo.
5. Abrí el paralelo con De anima y las decisiones filológicas. La interpretación histórica de Blair queda pendiente de cotejo. La relación entre ἕξις, ἐνέργεια y ἐντελέχεια sigue abierta.
6. Explorá los ocho interrogantes. En Árboles se distribuyen entre Caminos del argumento, Formación humana y Felicidad y tiempo. Se reutilizan h_posesion_uso y h_hexis_capacidad. Esta última conserva la referencia a De anima II.5 y añade II.1.
7. En el explorador seguí Obra → Actividad → Disposición → Actividad. El conjunto local de 16 nodos es cerrado. La visualización Cytoscape y el diagrama SVG con arrastre se reservan para M2.6e y M2.6f. Este incremento utiliza HTML y CSS, sin dependencias nuevas.

## Alcance y reversión

Se preservan el texto bilingüe y los 175 recortes. La escritura utiliza el documento labo.edicion.EN.I.7.27.v1 y dos vistas de public, js/views/labPaseosView.js y js/lab/argumentTreeView.js. El respaldo privado se valida en ~/.agora/respaldos antes de aplicar.

Para volver a M2.6a mientras la revisión siga intacta, detené Node y mantené MariaDB disponible.

```sh
node m26b/migracion.mjs --revertir
node m26a/migracion.mjs --check
```

Reiniciá el servidor y ejecutá `node m26a/migracion.mjs --app`. La confirmación SQL y la actualización de archivos son operaciones separadas. Si la confirmación se interrumpe, mantené la aplicación detenida, preservá el respaldo y usá --check para determinar el estado.

El paquete se probó con una reconstrucción parcial del catálogo y los textos de M2.6a, la preparación de Árboles, interacción simulada y escritura SQL simulada. También se ensayaron respaldo y restauración de las vistas con LF y CRLF. El control integral de MariaDB y la inspección visual corresponden a la instalación de destino.
