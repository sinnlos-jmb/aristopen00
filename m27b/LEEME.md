# Ágora · M2.7b · Notas laterales

Una nota se escribe una vez. Cada lugar donde se la lee tiene un motivo propio. El lector puede pasar de un contexto a otro dentro del panel y volver a la lectura por donde entró.

## Instalación

Sobre M2.7a.5.1 y Paseos M2.7, descomprimí la carpeta m27b junto a src, public y las migraciones anteriores. Usá la raíz del proyecto y la versión habitual de Node (probado con 24). La conexión de la aplicación a MariaDB debe estar disponible. Conservá m22b/proyeccion.mjs. Las pruebas opcionales también usan m27/edicion.json y m27a51/caso.mjs.

1. Ejecutá `node m27b/migracion.mjs --check`. Es de solo lectura. Verifica versiones de archivos, sintaxis, fuentes, destinos, proyección aislada y consultas. El resultado inicial esperado es 15 notas, 47 usos y 22 destinos.
2. Con el servidor de la aplicación detenido, ejecutá `node m27b/migracion.mjs --aplicar`. Dejá MariaDB en funcionamiento. En la primera aplicación se necesitan permisos para crear las dos tablas, leer e insertar. Se comprueban los respaldos de archivos en ~/.agora/respaldos. Si encuentra ediciones locales incompatibles se detiene.
3. Repetí `node m27b/migracion.mjs --check`. Debe informar M2.7b activa. La huella corresponde al registro de notas. La revisión del corpus y el texto bilingüe permanecen intactos.
4. Iniciá de nuevo la aplicación y ejecutá `node m27b/migracion.mjs --app`. Compara el índice con la edición y el resultado de la API local con la lectura de MariaDB. Comprueba también los archivos web servidos. Recargá la pestaña sin caché.
5. Opcionalmente ejecutá `node --test m27b/pruebas.mjs`. Estas pruebas usan la edición de ejemplo incluida y funcionan sin conexión a MariaDB.

## Para recorrer la primera edición

- En Lectura, abrí todas las notas desde la barra de controles o una selección junto al párrafo. En el §51 hay cuatro. Abrí «¿Qué empieza a ver quien aprende a desear de otro modo?». Probá «Todas las notas», buscá δεινοτης sin diacríticos y elegí un contexto. «Aquí» vuelve a la selección de origen. Escape o «Cerrar» devuelve el foco al botón de lectura. Los botones de contexto cambian la lista dentro del panel y preservan la página de partida.
- En la ficha textual del érgon, junto al tribunal, compará la lectura de Fedro, la pregunta sobre la habilidad y la interpretación de «maximizar». En Formación del deseo, compará la nota léxica con la hipótesis de la reciprocidad.
- En «De obedecer a decidir» hay notas en la presentación y las cuatro paradas. En Educación se incluyen los cinco pasos. En el chat del trayecto piloto se preservan los botones de las notas originales y se ofrecen «Otras notas» donde hay aportes adicionales. Si la API falla se mantienen los desplegables anteriores de Educación y Fedro.
- En la guía de entidades del Playground hay cinco consultas. En el grafo libre se conservan los nodos del piloto y sus aristas. Las notas laterales se distinguen de las demás por la colección. El alcance de estos ejemplos es el grafo del catálogo.

```cypher
MATCH (n:Nota)
WHERE n.coleccion = 'laterales'
RETURN n.id, n.titulo, n.tipo, n.estado LIMIT 50
```

```cypher
MATCH (x)-[r:TIENE_NOTA]->(n:Nota)
WHERE n.id = 'fedro.deinotes'
RETURN r.contexto, x.id, r.motivo
```

Para explorar el grafo cambiá la última línea por `RETURN x, r, n`. TIENE_NOTA se lee «se amplía con». La propiedad motivo explica el vínculo particular. RECORRE vincula un Paseo con cada Parada anotada y registra su orden. Solo se proyectan los paseos y paradas que participan en esta edición.

## Criterio editorial

Las diez notas de Educación conservan su fuente en educationPilotData.js y son preliminares. La lectura de Fedro proviene del documento de M2.7a.5.1 en MariaDB. Estos once registros se enlazan por origen. Los cambios en sus textos se realizan en las fuentes originales. Las cuatro notas nuevas y todos los usos se editan en la colección de notas. La conexión con la δεινότης permanece como interrogante. «Estado ético», «maximizar», la metáfora del llamado y el desocultamiento son formulaciones del proyecto. Los interrogantes de las notas se alojan en la propia nota. Esta migración preserva la red anterior de interrogantes.

## Publicar una edición

Exportá a un archivo nuevo fuera de public. Conservá revision y editá solo edicion. Usá UTF-8. La interfaz de lectura muestra texto plano. Los párrafos se separan con una línea en blanco.

```sh
node m27b/migracion.mjs --exportar borrador-notas.json
node m27b/migracion.mjs --validar borrador-notas.json
node m27b/migracion.mjs --publicar borrador-notas.json
node m27b/migracion.mjs --historial
```

Editá entre exportar y validar. El servidor entrega la última edición en GET /api/labo/notas-laterales. Recargá la página para ver una publicación. Los cambios editoriales se hacen desde la consola local. Si cambió la revisión, exportá de nuevo y conciliá las diferencias. Una edición idéntica conserva la revisión. El instalador respeta una edición ya existente.

Ejemplo de elemento nuevo en edicion.notas

```json
{
  "id": "ensayo.escucha",
  "tipo": "Interrogante",
  "temas": ["escucha", "λόγος"],
  "titulo": "¿Qué escucha Fedro?",
  "texto": "Fedro recuerda las palabras del maestro y empieza a examinar las razones que las sostienen.",
  "voz": "Nuestra",
  "estado": "abierta",
  "ref": "EN I.13 §51. Escena nuestra.",
  "pregunta": "¿Qué cambia cuando Fedro puede explicar la indicación que recibió?"
}
```

Añadí al menos un elemento a edicion.usos

```json
{
  "nota": "ensayo.escucha",
  "destino": "parrafo:51",
  "motivo": "La disposición a escuchar admite distintos grados."
}
```

Tipos admitidos · Léxico, Diálogo, Comentario, Interrogante, Hipótesis, Interpretación, Filología y Contexto. Estados · abierta, propuesta y preliminar. Hipótesis e interrogantes nuevos requieren estado abierta y pregunta. Se comprueban la identidad, los destinos, los duplicados y los usos originales. El orden de los usos de cada destino determina el orden de lectura.

Destinos disponibles · parrafo:1 hasta parrafo:52 del Libro I, paso:p1 hasta paso:p5 de Educación, ficha.ergon.texto, ficha:piloto.educacion-ciudad.deseo, paseo:ID y parada:ID_PASEO:ID_PARADA. Para retirar o renombrar una parada o un paseo, reasigná primero sus notas. Los nuevos tipos de destino necesitan su punto de entrada en la vista y la proyección. 

## Historial y reversión

MariaDB conserva el documento y un índice de sus usos en agora_notas_ediciones y agora_notas_usos. La creación de tablas se ejecuta por separado de la publicación transaccional. Si se interrumpe el alta, verificá con --check y repetí --aplicar. La publicación y el reemplazo de archivos son operaciones separadas. Los archivos preexistentes se respaldan antes de aplicar cambios. 

Para recuperar una edición anterior como una nueva publicación, consultá --historial y ejecutá por ejemplo `node m27b/migracion.mjs --restaurar 1`. Se validan de nuevo los destinos contra las fuentes vigentes. Los textos enlazados por origen siguen a sus fuentes.

Para volver al código anterior, detené la aplicación y ejecutá `node m27b/migracion.mjs --revertir`. Se preservan las tablas y su historial. La reversión solo acepta archivos reconocidos. Reiniciá la aplicación. Para reinstalar usá --aplicar.

