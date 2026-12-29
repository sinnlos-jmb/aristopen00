# Ágora · M2.7a.3 · Cómo leer las flechas

Este incremento añade un diccionario de relaciones al Playground libre de M2.7a.2. Las dos lecturas se calculan al mostrar cada arista. Se conservan los identificadores de Cypher, la dirección registrada, los nodos y las consultas anteriores. No requiere migrar MariaDB.

## Instalación

Descomprimí el paquete en la raíz del proyecto, de modo que la carpeta m27a3 quede al lado de public y src. Ejecutá desde esa raíz, en orden y comprobando cada resultado.

```sh
node m27a3/migracion.mjs --check
node m27a3/migracion.mjs --aplicar
node m27a3/migracion.mjs --check
node m27a3/migracion.mjs --app
```

El primer control inspecciona la versión de los archivos, revisa la sintaxis y prueba los roles con un caso mínimo local. El segundo control debe decir «activa». Para --app, dejá el servidor de Ágora en marcha en el puerto configurado. Se consultan los archivos servidos y el contenido local y se ejecutan los dos casos con el grafo disponible. Las combinaciones de tipos pendientes de revisión se informan por separado.

El instalador modifica public/js/lab/entityGuide.js y public/js/lab/graphResult.js. Agrega public/js/lab/relationGuide.js y public/css/relation-guide.css. Conservá la carpeta m27a3. Los respaldos de los dos archivos anteriores quedan en ~/.agora/respaldos. Si se detectan cambios locales incompatibles, la instalación se detiene. Para deshacer este incremento, antes de revertir M2.7a.2, ejecutá desde la misma raíz y con el mismo usuario

```sh
node m27a3/migracion.mjs --revertir
```

## Comprobación visual

Recargá el Playground libre con Ctrl + F5. En «Explorar la base de conocimiento por tipo de entidad», abrí «Leer las flechas · Dos casos del Libro I». Podés ejecutar cada ejemplo o llevarlo al editor.

### 1. Formación del deseo

```cypher
MATCH (a:Ficha)-[:SUBFICHA]->(f:Ficha)-[r]->(x)
WHERE f.id = 'ficha:piloto.educacion-ciudad.deseo'
RETURN a, f, r, x LIMIT 50
```

Buscá seis nodos y cinco flechas. La ficha sobre la educación y la ciudad incorpora «Formación del deseo». Esta a su vez incorpora «Formación del oyente», recurre a «Palabra y deseo» y «Virtudes» y se desarrolla en «Educar el deseo». El paso organiza la exposición. La subficha aporta una explicación que puede reutilizarse. Los núcleos indican dónde profundizar el análisis.

Elegí la flecha que termina en «Educar el deseo». Leela desde ambos extremos y abrí «Rol, voz y procedencia». La dirección de Ficha a Paso queda registrada una sola vez. Para recuperar solamente los vínculos salientes de esta ficha podés usar

```cypher
MATCH (f:Ficha)-[r]->(x)
WHERE f.id = 'ficha:piloto.educacion-ciudad.deseo'
RETURN f, r, x LIMIT 50
```

### 2. De la función al bien humano

```cypher
MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion)
      -[r:CONTIENE_PROPOSICION]->(p:Proposicion)
WHERE f.id = 'ficha.ergon.texto'
RETURN a.titulo, r.rol, p.formulacion LIMIT 50
```

Buscá cinco usos de cuatro proposiciones. Seguí las dos flechas que llegan a la proposición sobre la función humana. La primera articulación busca explicarla. La siguiente parte de ella. Seleccioná «recoge como resultado» y revisá «Por reconstruir». ¿Qué premisas permiten pasar de la función humana a su ejercicio excelente y de este al bien humano?

### 3. Para la revisión en equipo

Buscá «parte de» o CONTIENE_PROPOSICION en la guía. Cambiá la lectura del ejemplo y compará los roles. El selector elige un ejemplo por lectura. La consulta general del tipo conserva todos sus roles.

Para sugerir una corrección, anotá el origen, el código, el destino, el rol si existe y el motivo por el que cambiarías una o ambas lecturas. El archivo DICCIONARIO.md incluye las reglas y el inventario. Queda abierta la revisión editorial de las formulaciones.
