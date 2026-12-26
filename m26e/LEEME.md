# M2.6e · El minigrafo de Fedro

Extraé el ZIP en la raíz de aristopen, junto a m26d. Conservá los incrementos anteriores. Se parte de M2.6d verificada y de su vista de Paseos en la rama updating. El instalador solo modifica public/js/views/labPaseosView.js. Usa el motor Cypher del proyecto y la biblioteca local public/vendor/cytoscape.min.js. No agrega dependencias, llamadas a IA ni cambios en MariaDB.

## Instalar

Desde la raíz, con el Node que usaste en M2.6d, ejecutá primero la comprobación de solo lectura.

```sh
node m26e/migracion.mjs --check
```

Si aparece «DETENIDA», conservá la salida y revisá la causa antes de continuar. Después de «Comprobación correcta», detené el servidor de Ágora y ejecutá

```sh
node m26e/migracion.mjs --aplicar
node m26e/migracion.mjs --check
```

Reiniciá el servidor con MariaDB disponible y ejecutá

```sh
node m26e/migracion.mjs --app
```

La huella que imprime --check corresponde a la vista proyectada, con saltos de línea normalizados. La revisión editorial se mantiene en d3fadf51c3d6911492fce383baa19ee6fea0fc709fcf51354a8a189fc365cfe2. La verificación HTTP comprueba la vista, las dependencias y los enlaces de las 49 fichas a preguntas pendientes del catálogo. Los 19 nodos y las 30 relaciones pertenecen al paseo. El grafo general conserva 2976 nodos y 8548 aristas.

## Recorrer

Recargá la página y entrá en Laboratorio → Recorrer y dialogar → Paseos → Cierre libro uno → De obedecer a decidir. Elegí «Abrir minigrafo» en la cabecera o el acceso en «Explorar las conexiones». El explorador por enlaces se conserva.

- **Explorar.** La vista parte del deseo. Un clic sobre el nodo o la flecha abre la ficha. Doble clic sobre un nodo para expandir o contraer. En el grafo completo el doble clic aísla la vecindad elegida. Un vecino sigue visible si otro nodo abierto también lo alcanza. Se puede elegir un concepto desde la lista y una relación desde la ficha. «Leer en paralelo» abre abajo el texto de referencia.
- **Posición.** Arrastrá los nodos o el fondo y usá la rueda o los botones de zoom. «Encuadrar» ajusta la vista. «Restablecer» devuelve las posiciones iniciales. El visor conserva el estado al cerrarlo con Escape o Cerrar y entre paradas del mismo paseo. Al salir del paseo se descarta.
- **Recorridos.** Elegí uno de los cinco caminos. Avanzá con las flechas. Cada paso abre la relación que lleva al concepto elegido. El resto queda atenuado.
- **Circuitos.** Probá Formación, Educación del deseo, Investigación y Educación intergeneracional. En el último, volver al mismo nodo implica que otra persona ocupa ahora el lugar de quien escucha. Los recorridos son propuestas editoriales. Las líneas continuas indican apoyo textual, las discontinuas indican interpretación y las punteadas indican hipótesis.
- **Cypher.** Seleccioná uno de cinco ejemplos para ejecutarlo o escribí una consulta y pulsá Ejecutar o Ctrl + Enter. El motor consulta todo el minigrafo, inclusive los conceptos ocultos en la vista libre. Debajo del lienzo aparecen las filas con botones para abrir las fichas del camino encontrado.

## Consultas para probar

Ver las dos direcciones de la formación

```cypher
MATCH (a)-[r]->(b)-[s]->(a)
WHERE a.id = 'ejercicio'
RETURN a.nombre, r.nombre, b.nombre, s.nombre
```

Consultar las siete hipótesis

```cypher
MATCH (a)-[r]->(b)
WHERE r.estado = 'Hipótesis'
RETURN a.nombre, r.nombre, b.nombre
```

Ver las 30 relaciones con su fundamento

```cypher
MATCH (a)-[r]->(b)
RETURN a.nombre, r.tipo, b.nombre, r.estado, r.referencia LIMIT 30
```

## Volver a M2.6d

Con el servidor detenido y sin cambios posteriores en la vista, ejecutá

```sh
node m26e/migracion.mjs --revertir
node m26d/migracion.mjs --check
```

El respaldo privado de la vista se guarda en ~/.agora/respaldos. Reiniciá el servidor y ejecutá `node m26d/migracion.mjs --app`.

## Alcance de las pruebas

Se probó el piloto aislado en Chromium con Cytoscape local, el motor Cypher de updating, los textos y preguntas reconstruidos para M2.6d y una prueba HTTP local. La verificación del servidor de destino y de los estilos completos de Ágora corresponde a la instalación local.
