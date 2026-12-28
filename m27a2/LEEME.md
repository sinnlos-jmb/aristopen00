# Ágora · M2.7a.2
## Guía de entidades y relaciones del Playground libre

Descomprimí el paquete en la raíz de aristopen. Debe quedar allí la carpeta m27a2 junto a src. Usá la misma versión de Node que para M2.7a.

```sh
node m27a2/migracion.mjs --check
node m27a2/migracion.mjs --aplicar
node m27a2/migracion.mjs --check
node m27a2/migracion.mjs --app
```

La primera comprobación simula los cambios sobre archivos y prueba el motor Cypher local con un grafo pequeño. La aplicación debe estar en marcha para el último comando. La verificación lee el catálogo por HTTP local, arma el grafo de la sesión y compara sus totales con las consultas de cada tipo y de cada combinación de origen, relación y destino. También prueba la selección de un caso por tipo y el recorrido del érgon. No requiere llamar a un modelo de IA ni escribir en MariaDB.

Recargá la página con Ctrl + F5. Abrí **Laboratorio → Playground libre → Explorar la base de conocimiento por tipo de entidad**. El panel está entre los grafos iniciales y el editor.

## Primera exploración con colegas

1. Elegí **Macrounidad**. ¿Por qué se reúnen I.6 e I.7 en un mismo tramo? Seguí CONTIENE_UNIDAD y examiná la propuesta de lectura.
2. Pasá a **Núcleo**. ¿Qué sostiene el núcleo n02 y qué permite afirmarlo? Usá «Buscar un caso» o elegí FUNDAMENTADO_EN para llegar a las evidencias. Una evidencia puede intervenir en más de una lectura.
3. Elegí **Ficha**. Mirá la diferencia entre SUBFICHA, que indica composición, y ADAPTA, que señala una reelaboración. La condición de subficha depende de su relación con otra ficha.
4. Ejecutá **Del érgon al Libro I**. Compará las filas «Función propia» y «Bien humano». La última flecha se recorre desde la unidad hacia la macrounidad que la contiene. ¿Qué otros núcleos aloja esa unidad? Probá esta consulta en el editor.

```cypher
MATCH (n:Nucleo)-[:LOCALIZADO_EN]->(u:Unidad)
WHERE u.id = 'ergon'
RETURN n.id, n.titulo, u.titulo LIMIT 50
```

5. Buscá «interrogante». Abrí un registro de Formación humana y examiná qué se propone, qué está documentado y qué sigue abierto. Los campos eje_candidato e hipotesis pueden faltar.
6. Para comunicar un hallazgo, copiá la consulta y el identificador. Indicá la revisión de lectura que figura en «Cómo se organiza la obra», el resultado observado y qué esperabas encontrar.

## Cómo interpretar los resultados

- Los selectores muestran las familias y etiquetas presentes en el grafo de la sesión. Los textos explicativos se mantienen en el módulo de la guía. Los recuentos, vínculos y ejemplos se obtienen de los datos cargados.
- La búsqueda superior filtra por tipo o relación dentro de la familia elegida. «Buscar un caso» recorre todos los registros del tipo, incluso más allá del límite de 50 filas de una consulta. Una selección individual se identifica por uid.
- La cantidad junto a una relación cuenta aristas de esa combinación, incluidas las paralelas. Una relación entre dos fichas figura una sola vez en el menú de Ficha.
- «Ejecutar consulta» reemplaza el contenido del editor y muestra el resultado. «Llevar al editor» lo reemplaza y deja la consulta lista para editar. Guardá previamente cualquier consulta propia que quieras conservar. El grafo inicial, la ayuda con ? y los ejemplos siguen disponibles.
- El inventario refleja la red cargada. Los ejes candidatos, las hipótesis y la autoría pueden estar registrados como propiedades. El catálogo editorial de paseos tiene su propia pantalla. Las familias son una ayuda de navegación y no añaden relaciones filosóficas al corpus.
- Si una edición incorpora un tipo o vínculo sin descripción, la guía lo señala y conserva la posibilidad de inspeccionarlo cuando el motor admita su identificador.

## Archivos y reversión

El instalador comprueba la vista de la rama updating, hace una copia privada en ~/.agora/respaldos y agrega la llamada a la guía en public/js/views/labFreePlaygroundView.js. Instala public/js/lab/entityGuide.js y public/css/entity-guide.css. Si la vista o los archivos de destino difieren de la versión prevista, se detiene antes de sobrescribirlos.

Para deshacer este incremento antes de editar esos archivos, ejecutá desde la misma carpeta

```sh
node m27a2/migracion.mjs --revertir
```

La reversión valida el respaldo y recupera la vista anterior. Conservá el paquete y el respaldo mientras quieras disponer de esta opción.
