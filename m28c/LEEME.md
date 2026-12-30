# Ágora · M2.8c · Consultas y referencias entre libros

Preparado para la rama updating de sinnlos-jmb/aristopen00, revisión d288723, con M2.8b aplicada. Usá tu versión habitual de Node. Ensayado con Node 24.

## Instalación

Extraé la carpeta m28c junto a public y src. Conservá m28c para poder verificar y revertir. Desde la raíz de aristopen, ejecutá de a un comando. Si alguno se detiene, conservá la salida y no sigas con el siguiente.

Con el servidor de Ágora detenido y MariaDB activa, ejecutá

```sh
node m28c/migracion.mjs --pruebas
node m28c/migracion.mjs --check
node m28c/migracion.mjs --aplicar
node m28c/migracion.mjs --check
```

Iniciá de nuevo el servidor, recargá la SPA con Ctrl+F5 y ejecutá

```sh
node m28c/migracion.mjs --app
```

- `--pruebas` ensaya los dos §1 ficticios y las consultas sin servidor ni MariaDB. Con los nueve archivos activos también prueba los módulos de contexto y navegación.
- `--check` reconstruye el grafo desde una transacción de lectura y los recursos locales. El primer control debería indicar 0 de 9 archivos y el segundo, 9 de 9. La variante conjunta tiene sus propios recuentos.
- `--aplicar` repite el control, actualiza seis archivos y agrega tres. Guarda las copias originales en la carpeta privada .agora/respaldos del usuario. Respeta los cambios locales y se puede repetir. No escribe en MariaDB.
- `--app` coteja el servidor local, el rechazo HTTP 409 de una revisión obsoleta, el mapa de párrafos, las consultas, Árboles, p04 y el contexto. No envía preguntas a un modelo. Para un control adicional podés ejecutar `node m28a/migracion.mjs --app`.
- Para volver a M2.8b, detené el servidor, ejecutá `node m28c/migracion.mjs --revertir` y reinicialo. Si modificaste algún archivo instalado, el reversor se detendrá para preservarlo.

## Qué mirar en la aplicación

1. Entrá al **Playground libre**. Se abre en **Libro I**. Las siete consultas del manual deben dar 2, 5, 3, 3, 14, 4 y 4 filas. La revisión histórica conserva 3198 nodos y 9191 aristas.
2. Elegí **Consulta conjunta I–II → Comparar §1**. Hoy corresponde una sola fila, EN:1:p1. Usá el botón de lectura para abrirla en el modal. Cuando esté publicado el primer párrafo del II aparecerá una segunda fila, con la opción de cotejar ambos párrafos completos en castellano y griego.
3. **Leer el II** debe avisar que hay solo índice y **Contraste del deseo** debe dar cero filas. El contraste y el texto de prueba viven únicamente en memoria durante los ensayos. No hay una tercera fundamentación de prop.deseo.09.
4. Probá **FAQ y pasajes**, **Paradas**, **Notas del §51** y **Evidencias**. En el último ejemplo cada fila es un uso. Para obtener las identidades únicas usá `MATCH (e:Evidencia) WHERE e.fuenteIdentidad = 'SQL' RETURN DISTINCT e.evidenciaId LIMIT 50`. Para el contexto, desplegá el diálogo y su vista previa sin enviar nada.
5. En **Árboles y argumentos**, abrí **Referencias entre libros**. Elegí un párrafo, revisá las referencias inversas y abrilo en el lector. El árbol histórico permanece en su edición del I.
6. Para volver al ámbito anterior elegí **Libro I**. Cambiar de ámbito inicia otro diálogo. Si cambia una edición mientras trabajás, recargá la página para reconstruir el grafo.

El motor muestra 20 filas por defecto y admite LIMIT hasta 50. El total de filas antes del recorte permite comprobar las 86 identidades SQL. El verificador comprueba también los 87 usos.

## Consultas para adaptar

```cypher
MATCH (p:Parrafo) WHERE p.numero = 1 RETURN p.ref, p.libro, p.capitulo, p.uid
```

```cypher
MATCH (p:Parrafo) WHERE p.ref = 'EN:2:p1' RETURN p.gr, p.es
```

```cypher
MATCH (f:Ficha)-[r:REMITE_A]->(e:Evidencia)-[:ANCLADA_EN]->(p:Parrafo)
WHERE f.id = 'ficha:piloto.educacion-ciudad.deseo' AND p.libro = 2
RETURN f.id, r.rol, r.justificacion, e.id, p.ref
```

```cypher
MATCH (p:Parrafo)<-[:REFERENCIA_EN]-(x) WHERE p.ref = 'EN:1:p51'
RETURN x.uid, x.titulo, p.ref
```

## Límites de la edición

La instantánea M1 sigue usando exclusivamente el I. La API GET /api/consulta/EN separa el documento del II de las tablas históricas. Si encuentra evidencias SQL ajenas al I, interrumpe la composición. No instala tablas, editores, traducciones ni contenido. La aplicación sigue usando las FAQ y los paseos del I en sus vistas históricas. Sus referencias se consultan también en la proyección conjunta.

El índice de M2.8b y el mapa de lectura son la autoridad para resolver párrafos. El identificador numérico antiguo y parrafo:1 siguen apuntando al I. En el II se usa parrafo:EN:2:p1. Un número común no crea una relación. Los conceptos y lexemas previos se reutilizan sin deducir nuevas ocurrencias. Las aristas de referencia indican ubicación o contraste, nunca una inferencia automática.

La revisión conjunta incluye las revisiones del I y su texto, del II (null mientras es índice), de las notas, paseos, correspondencia SQL y remisiones. Se comprueba al abrir y antes de enviar una pregunta. Las consultas Cypher se ejecutan localmente sobre esa vista fija. Si el II no se puede validar, se conserva el acceso histórico.

Queda preparado un contrato opcional de solo lectura para biblioteca.EN.vinculos.v1. La ausencia del documento y el estado borrador equivalen a cero remisiones. Un documento publicado debe declarar I, II, notas y paseos de la edición en cuestión, y una lista vinculos. Cada elemento tiene id, desde (UID de origen), ref canónica, rol contraste, voz nuestra, estado propuesto y justificacion. Una evidencia opcional del II incluye id propio, gr_ancla literal y, si corresponde, es_ancla. Las anclas deben aparecer una sola vez en el párrafo de destino. El documento no se crea en este incremento. La publicación de vínculos reales queda para la revisión editorial.
