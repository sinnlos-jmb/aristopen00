# Formación del deseo · Cypher

## 1. Composición editorial

Compará la función de «Formación del oyente» en las dos fichas que la incorporan.

Se esperan 2 filas.

```cypher
MATCH (f:Ficha)-[r:SUBFICHA]->(s:Ficha)
WHERE s.id = 'ficha:piloto.educacion-ciudad.oyente'
RETURN f.titulo, r.rol, s.titulo
```

## 2. Apoyos de Educar el deseo

Volvé al conflicto del §50, la escucha del §51 y la disposición del §52. El §33 aporta el contraste del placer.

Se esperan 12 filas.

```cypher
MATCH (f:Ficha)-[:CONTIENE_PASO]->(p:Paso)-[:SE_APOYA_EN]->(s:Subunidad)
WHERE f.id = 'ficha:piloto.educacion-ciudad.deseo'
RETURN p.titulo, s.id LIMIT 20
```

## 3. Tres articulaciones

Leé el papel que cumple cada afirmación. Las hipótesis quedan abiertas.

Se esperan 13 filas.

```cypher
MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion)-[r:CONTIENE_PROPOSICION]->(p:Proposicion)
WHERE f.id = 'ficha:piloto.educacion-ciudad.deseo'
RETURN a.titulo, r.rol, p.formulacion, p.clase LIMIT 20
```

## 4. Del enunciado al texto

Examiná qué pasajes motivan la hipótesis de transformación. Probá también prop.deseo.06 y prop.deseo.07.

Se esperan 2 filas.

```cypher
MATCH (p:Proposicion)-[:FUNDAMENTADO_EN]->(e:Evidencia)-[:LOCALIZADO_EN]->(s:Subunidad)
WHERE p.id = 'prop.deseo.09'
RETURN p.formulacion, e.ancla, s.id
```

## 5. Deseo y razón

Compará las cuatro lecturas con la participación ya registrada. Elegí cada flecha para revisar su justificación.

Se esperan 5 filas.

```cypher
MATCH (d:Manifestacion)-[r:RELACION_CONTEXTUAL]->(l:Manifestacion)
WHERE d.nucleo = 'n16' AND d.concepto = 'estatico:orektikon' AND l.concepto = 'estatico:logos'
RETURN d.titulo, r.tipo, r.justificacion, l.titulo
```

## 6. Once interrogantes

Seguí la pregunta sobre la formación previa y compará las dos direcciones de la reciprocidad.

Se esperan 11 filas.

```cypher
MATCH (f:Ficha)-[:ABRE_PREGUNTA]->(h:Interrogante)
WHERE f.id = 'ficha:piloto.educacion-ciudad.deseo'
RETURN h.titulo_breve, h.pregunta, h.estado LIMIT 20
```
