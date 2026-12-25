# Ágora · M2.6a · De obedecer a decidir

Extraé el ZIP en la raíz de aristopen. Solo se agrega la carpeta m26a. Conservá las carpetas anteriores, incluida m26. Este incremento presupone el cierre M2.4, el catálogo M2.5 y la vista de Paseos M2.6 ya instalados en la rama updating. La revisión de partida de los datos es 201c92d38c11884255dc53e0783bc7117acf27cfe2397e4219fd9b40db2606e3.

## Simular

Con MariaDB disponible, desde la raíz y con el mismo Node que en M2.4, ejecutá

```sh
node m26a/migracion.mjs --check
```

El control es de solo lectura. Verifica la revisión, las vistas de Paseos y Árboles, las anclas bilingües, la proyección del grafo y el piloto con interacciones simuladas. Se esperan 88 interrogantes pendientes, 37 en Formación humana, 2950 nodos y 8403 aristas. Ante un aviso DETENIDA, conservá la salida para revisarla antes de aplicar.

## Aplicar y verificar

Si la simulación termina con «Comprobación correcta», detené el servidor Node y mantené MariaDB en marcha.

```sh
node m26a/migracion.mjs --aplicar
node m26a/migracion.mjs --check
```

La revisión activa debe coincidir con la simulada. Reiniciá la aplicación como de costumbre y ejecutá

```sh
node m26a/migracion.mjs --app
```

Este último control compara las vistas servidas por HTTP y comprueba la lectura, el catálogo, el Playground y Árboles. La prueba de clics es una simulación en Node. Para ver la presentación, recargá el navegador y entrá en Laboratorio → Recorrer y dialogar → Paseos → Cierre libro uno.

## Lectura

- La presentación y la primera parada son el objeto de la revisión. La historia sigue a Filón en las cuatro paradas para conservar la continuidad narrativa. Las paradas 2 a 4 quedan sujetas a la revisión paso a paso.
- En §45 probá las tres intervenciones y abrí «Comparar con lo que exploraste». Las elecciones se conservan al volver atrás dentro del paseo. Salir del piloto termina la sesión del recorrido. No se registran elecciones personales.
- La escena de la palestra es nuestra. La relación entre templanza, resistencia a las molestias y coraje queda abierta. Los paralelos con EN II y III son anticipaciones. El §13 trata de los amigos y la verdad. El caso del discípulo que disiente de su maestro es una hipótesis nuestra.
- En el minigrafo podés seguir Obra → Elogio → Honrar la verdad y desplegar §13. Se mantiene el explorador por nodos vecinos de M2.6 y el esquema estático se presenta con HTML y CSS. No se incorporan dependencias.
- En Formación humana se registran dos interrogantes destacados, con estado pendiente e hipótesis abiertas. El incremento conserva el texto bilingüe y los contenidos de los demás paseos.

## Respaldo y vuelta atrás

Se respaldan las dos vistas y el documento editorial en ~/.agora/respaldos antes de escribir. Solo se modifican js/views/labPaseosView.js y js/lab/argumentTreeView.js dentro de public, y el documento labo.edicion.EN.I.7.27.v1 de MariaDB. Si la revisión posterior sigue intacta, podés volver al piloto M2.6 con los datos de M2.4. Con Node detenido y MariaDB disponible, ejecutá

```sh
node m26a/migracion.mjs --revertir
node m26a/migracion.mjs --check
```

Al revertir vuelve a aparecer «M2.6a simulada». Reiniciá el servidor. Si la conexión se interrumpe durante la confirmación, mantené la aplicación detenida, preservá el respaldo y revisá --check antes de continuar. La confirmación SQL y la sustitución de archivos son operaciones separadas.

## Pruebas del paquete

Se ensayaron la proyección editorial con una reconstrucción parcial de M2.4, la proyección de los interrogantes en Árboles, los 15 nodos del minigrafo y los clics con un DOM simulado, la escritura con una conexión simulada y la recuperación de los archivos en LF y CRLF. La verificación integral requiere la base y el servidor de la instalación de destino.
