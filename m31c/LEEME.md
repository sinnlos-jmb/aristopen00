# Ágora · M3.1c · Diagnóstico de II.1

Descomprimí el ZIP en la raíz de aristopen. Agrega únicamente la carpeta m31c. Conservá las carpetas m31a y m31b y la instalación verificada de M3.1b. Podés abrir Agora-M31c.html directamente para revisar el texto, las marcas y la hoja de ruta sin conexión.

## Ejecución

Desde la raíz, con la misma versión de Node y configuración de Ágora que usaste en M3.1b, ejecutá cada comando por separado.

```sh
node m31c/migracion.mjs --pruebas
node m31c/migracion.mjs --check
node m31c/migracion.mjs --app
```

- Las pruebas usan la edición y el borrador de M3.1a, la estructura de M3.1b y un grafo pequeño de ensayo. Funcionan sin servidor ni base.
- Para --check iniciá MariaDB. Se reconstruye el grafo del Libro I desde una instantánea de lectura y los recursos de la instalación.
- Para --app dejá también en marcha el servidor local de Ágora. Se cotejan la consulta conjunta, los catálogos, los 25 recortes en ambos idiomas y la conservación de los nodos semánticos y léxicos. La huella de inventario debería coincidir con la de --check si las fuentes son las mismas.
- Si hay una detención, guardá la salida de ese comando. Si termina bien, alcanza con la salida de --app para la próxima sesión.

No hay paso de aplicación ni hace falta reiniciar el servidor. La consulta utiliza una transacción de solo lectura con rollback y solicitudes GET locales. No se llama a la IA ni se editan los documentos. Las revisiones se fijan a M3.1b para impedir que una fuente posterior pase por la misma edición.

## Cuaderno ampliado opcional

Con el servidor y MariaDB activos, después de --app, podés guardar todas las tablas en un archivo local. Usá un nombre libre, ya que la redirección reemplaza el archivo de destino.

```sh
node m31c/migracion.mjs --html > informe-m31c.html
```

Abrilo en el navegador. Filtrá, por ejemplo, por S14, ἕξις, phusis o un identificador del grafo. Contiene textos y datos editoriales locales. El cuaderno incluido en el ZIP trae solamente la revisión previa de II.1 y la hoja de ruta.

## Cómo interpretar las cifras

- COMPARTE_ID identifica entradas con la misma clave en dos árboles. Una remisión editorial puede apuntar a un concepto o a uno de sus sentidos. Un ancla calculada sirve para navegar. Ante un empate el motor elige la primera subunidad del índice y el informe muestra las otras opciones.
- Las 80 aristas pertenecen a la fuente funcional. Se distinguen de las relaciones contextuales entre manifestaciones de un núcleo. No se convierte una ruta del árbol en un fundamento textual.
- La clasificación léxica distingue las ocurrencias con localización explícita de las que solo tienen una proposición asociada. La tabla conserva las referencias disponibles. Una forma castellana de una formulación puede no tener correlato literal en el pasaje griego.
- Las 29 búsquedas usan una lista acotada de formas y alias. Las coincidencias orientan la lectura. Una búsqueda vacía no descarta el concepto. Las 9 expresiones son propuestas editoriales.
- El aviso de S14 es esperado. En πολιτεία πολιτείας el borrador marca solo el prefijo de la segunda palabra. El griego publicado está completo. Se mantiene la marca para que sea revisable.
- En S22, ἑνὶ δὴ λόγῳ introduce una síntesis. Antes de vincular λόγῳ con la razón en I.13 hay que justificar el sentido. En S22 y S24 conviene comparar los dos usos de ἕξεις.
