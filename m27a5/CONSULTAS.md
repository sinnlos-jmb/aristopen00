# Playground libre · El argumento del érgon

## 1 · El texto y sus momentos

La secuencia documental permite volver a cada recorte.

Filas de referencia · 11

```cypher
MATCH (u:Unidad)-[:CONTIENE_MOMENTO]->(m:Momento)
      -[:CONTIENE_SUBUNIDAD]->(s:Subunidad)
WHERE u.id = 'ergon'
RETURN m.titulo, s.id LIMIT 20
```

## 2 · Tres lecturas

La lectura textual incluye la reconstrucción abierta y las lecturas A y B junto con la determinación de la función.

Filas de referencia · 7

```cypher
MATCH (f:Ficha)-[:SUBFICHA]->(s:Ficha)
      -[:USA_ARTICULACION]->(a:Articulacion)
WHERE f.id = 'ficha.ergon.comparativa'
RETURN s.titulo, a.titulo LIMIT 20
```

## 3 · Remisiones directas

Compará los roles de n02, n12, n03 y n04 en las flechas.

Filas de referencia · 4

```cypher
MATCH (f:Ficha)-[:REMITE_A_NUCLEO]->(n:Nucleo)
WHERE f.id = 'ficha.ergon.texto'
RETURN n.id, n.titulo
```

## 4 · Núcleos de la unidad

Localizar un núcleo es distinto de incorporarlo a la ficha.

Filas de referencia · 4

```cypher
MATCH (n:Nucleo)-[:LOCALIZADO_EN]->(u:Unidad)
WHERE u.id = 'ergon'
RETURN n.id, n.titulo, n.funcion_argumentativa
```

## 5 · Cómo cambia el papel de p03

Buscá los diferentes usos de p03. La identidad del enunciado se conserva.

Filas de referencia · 18

```cypher
MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion)
      -[r:CONTIENE_PROPOSICION]->(p:Proposicion)
WHERE f.id = 'ficha.ergon.texto'
RETURN a.titulo, r.rol, p.formulacion LIMIT 30
```

## 6 · Qué nexos están formulados

Una articulación sin nexos queda fuera de este resultado.

Filas de referencia · 10

```cypher
MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion)
      -[:CONTIENE_NEXO]->(x:Nexo)
WHERE f.id = 'ficha.ergon.texto'
RETURN a.titulo, x.tipo, x.justificacion
```

## 7 · La contribución de n03

La identidad comienza en 1098a7–8, antes del ejemplo.

Filas de referencia · 2

```cypher
MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia)
      -[:LOCALIZADO_EN]->(s:Subunidad)
WHERE n.id = 'n03'
RETURN n.titulo, e.ancla, s.id
```

## 8 · Paso al estudio del deseo

Seguí la distinción sobre la razón hasta la educación del deseo.

Filas de referencia · 1

```cypher
MATCH (a:Nucleo)-[r:CONTINUA_CON]->(b:Nucleo)
      -[t:CONTINUA_CON]->(c:Nucleo)
WHERE a.id = 'n02' AND c.id = 'n16'
RETURN a.titulo, r.pregunta, b.titulo, t.pregunta, c.titulo
```

## 9 · Doce preguntas abiertas

Dos proceden de la ficha comparativa y diez del catálogo de núcleos.

Filas de referencia · 12

```cypher
MATCH (f:Ficha)-[r:ABRE_PREGUNTA]->(h:Interrogante)
WHERE f.id = 'ficha.ergon.texto'
RETURN r.orden, h.pregunta, h.estado LIMIT 20
```

## 10 · Las tres determinaciones de p04

Examiná las condiciones de la conclusión.

Filas de referencia · 3

```cypher
MATCH (p:Proposicion)-[:SE_PRECISA_EN]->(d:Determinacion)
      -[:SE_APOYA_EN]->(s:Subunidad)
WHERE p.id = 'prop.ergon.p04'
RETURN d.titulo, d.gr, s.id
```

## 11 · El aporte del pasaje entre corchetes

Revisá qué añade la reformulación al texto anterior.

Filas de referencia · 3

```cypher
MATCH (a:Articulacion)-[r:CONTIENE_PROPOSICION]->(p:Proposicion)
WHERE a.id = 'art.ergon.lectura_b' AND p.corchetes = 'sí'
RETURN p.id, r.rol, p.formulacion
```
