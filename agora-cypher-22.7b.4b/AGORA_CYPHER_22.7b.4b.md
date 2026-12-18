# Ágora · Cypher Playground 22.7b.4b

Incremento para `sinnlos-jmb/aristopen00`, rama `updating`, sobre `66401f71f8dd56a60df1bf6d33fcc8bd0962b42e` (22.7b.4a). Cambia doce archivos del frontend, incluidos cinco nuevos. Mantiene el catálogo y las reglas editoriales existentes.

## Instalación con Node

Descomprimí el ZIP junto a la carpeta del proyecto. Desde la raíz del proyecto, donde se encuentra `public`, ejecutá estos comandos. Ajustá la ruta si elegiste otra ubicación.

```sh
node ../agora-cypher-22.7b.4b/instalar-22.7b.4b.mjs --check
node ../agora-cypher-22.7b.4b/instalar-22.7b.4b.mjs --apply
node --test public/scripts/check-ergon-cypher.mjs public/scripts/check-graph-playground.mjs
```

El instalador compara los archivos por SHA-256, admite LF y CRLF y se detiene antes de escribir si hay diferencias locales incompatibles. Sin argumentos solo comprueba. Conservá las carpetas `anterior` y `actual` del ZIP. Para volver a 4a, usá el mismo comando con `--revert`. Recargá la aplicación con Ctrl+F5.

Como alternativa, el parche incluido se aplica desde la raíz con Git. Elegí un único método de instalación.

```sh
git apply --check ../agora-cypher-22.7b.4b.patch
git apply ../agora-cypher-22.7b.4b.patch
```

Para revertir el parche con Git, usá `git apply -R ../agora-cypher-22.7b.4b.patch`. Si usaste el parche del ZIP, incluí en la ruta el nombre de su carpeta.

## Dónde probarlo

| Visor | Acceso | Alcance |
| --- | --- | --- |
| Érgon | Solapa Cypher | Conserva los ocho ejemplos. El botón de la red abre el ámbito visible. |
| Educación | Solapa Cypher o botón de Red de fichas | Ficha completa o proyección visible con sus ramas y aristas semánticas activas. |
| Paseos | Grafo de cierre → Investigar con Cypher | Grafo visible de la perspectiva actual y, si se cargó, catálogo semántico. |
| Trayectos de investigación | Investigar con Cypher | Grafo visible con los filtros actuales y catálogo semántico con las acciones de ampliación existentes. |

### Una prueba en Educación

Entrá en **Cypher → Ficha completa de Educación**. Cargá el segundo ejemplo y ejecutalo.

```cypher
MATCH (p:Paso)-[r:REMITE_A_NUCLEO]->(n:Nucleo)
WHERE n.id = 'n15'
RETURN p.id, p.titulo, r.rol, n.id
```

Las dos filas corresponden a un mismo núcleo. El paso p1 lo emplea como referencia y el paso p5 como antecedente. Abrí **Identidades recuperadas** y elegí **Ver en red** para localizar el núcleo. El visor expande la rama necesaria. Los pasos y las evidencias solo están disponibles en la ficha completa.

Para examinar la evidencia directa del núcleo, incluidos los fundamentos que ninguna manifestación cita por separado, probá esta consulta. Debe devolver cuatro filas.

```cypher
MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia)
WHERE n.id = 'n15'
RETURN e.subunidad, e.parrafo, e.ancla
```

El primer ejemplo muestra las dos subfichas que contienen **Formación del oyente**. Compará el resultado con la red visible tras abrir únicamente **Formación del deseo**. Después abrí **Naturaleza y realización** y volvé a consultar. La identidad del oyente se conserva.

### Una prueba en Paseos e Investigación

Seleccioná una arista, abrí **Grafo visible** y pulsá **Consultar selección**. Revisá la consulta y ejecutala. Para reconocer las clases de relaciones disponibles, probá lo siguiente.

```cypher
MATCH (a)-[r]->(b)
RETURN a.titulo, r.clase, r.titulo, b.titulo, r.procedencia
LIMIT 20
```

El campo `id` conserva la identidad del visor. En Paseos, `p.paso` distingue preguntas sobre el mismo `p.nucleo`. En Investigación, `n.nucleo` identifica el núcleo semántico. Las conexiones visuales de las FAQ y las articulaciones visuales conservan su clase. Las coincidencias documentales no establecen por sí mismas una inferencia.

El botón **Catálogo semántico** conserva el editor especializado anterior. Cada editor mantiene su propio texto. En Investigación, incorporar resultados al grafo sigue siendo una acción explícita de ese catálogo.

## Límites y comprobaciones

El Playground interpreta localmente un patrón MATCH de hasta seis relaciones dirigidas, incluidas inversas. Admite igualdad con texto o enteros, AND, RETURN, DISTINCT y LIMIT entre 1 y 50. El límite por defecto es 20. Las palabras clave distinguen mayúsculas. El historial mantiene las últimas diez consultas distintas en memoria mientras permanece montado el visor. Al editar o cambiar la red visible, el panel descarta los resultados anteriores. El dibujo se genera a pedido en una instancia separada de Cytoscape.

La consulta local no envía datos a modelos, no escribe en MariaDB y no requiere Neo4j. El cambio se limita a los cuatro visores indicados. No modifica el repositorio remoto.

Pasaron 114 pruebas de Node en nueve archivos de prueba, incluidas 14 nuevas. Se usaron los pasos y núcleos reales del piloto de Educación con índices de lectura simulados y grafos de prueba de Paseos e Investigación. Se verificaron los 15 ejemplos nuevos con Cytoscape 3.34.4 en modo sin interfaz, además de la instalación, la repetición, la reversión y el rechazo de conflictos. La comprobación visual de la SPA contra el servidor y la base activa queda pendiente porque el navegador disponible no pudo acceder al entorno local.
