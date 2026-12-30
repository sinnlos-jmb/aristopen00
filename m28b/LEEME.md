# Ágora · M2.8b · Biblioteca y lector bilingüe

Base de instalación: rama updating, cf81011a. La revisión del Libro I y su texto deben coincidir con el ensayo M2.8a del 30 de diciembre de 2026. El incremento cambia once archivos de la aplicación, incluido un servicio nuevo. MariaDB se usa en modo de solo lectura. No se carga texto del II.

## Instalar

Descomprimí el ZIP en la raíz de aristopen. Deberían quedar m28b, public y src al mismo nivel. Usá tu versión habitual de Node (ensayado con Node 24). Mantené MariaDB iniciada.

1. Desde la raíz, ejecutá las pruebas sin conexión y el control de solo lectura.

    node m28b/migracion.mjs --pruebas
    node m28b/migracion.mjs --check

2. Si el control informa que está lista para instalar, detené el servidor de Ágora y cualquier recarga automática. Ejecutá las dos órdenes siguientes.

    node m28b/migracion.mjs --aplicar
    node m28b/migracion.mjs --check

3. Reiniciá el servidor habitual. Con la aplicación en marcha, ejecutá el control HTTP y luego la comparación completa de M2.8a que ya tenés instalada.

    node m28b/migracion.mjs --app
    node m28a/migracion.mjs --app

4. Recargá el navegador con Ctrl+F5. Conservá la salida de ambas comprobaciones. No hay que ejecutar otras migraciones.

Se esperan 13 capítulos, 52 párrafos, 175 recortes bilingües, cero avisos del lector y el Libro II en estado indice. En M2.8a deben mantenerse 3198 nodos, 9191 aristas, 0 avisos del grafo y los siete resultados 2/5/3/3/14/4/4. M2.8b compara las huellas del texto y de la instantánea activa. Si se detiene por una diferencia, conservá el mensaje. No fuerces la actualización.

## Qué mirar en la aplicación

- En la portada, los recuentos siguen referidos al I. En Lectura, el Libro II figura en preparación. Aparecerá como seleccionable cuando exista al menos un párrafo publicado.
- En Lectura, elegí el capítulo XIII, §51 en el selector y pulsá Ir al párrafo. Comprobá las cuatro notas y el acceso al estudio. Abrí el pasaje y verificá el resaltado bilingüe y el cambio de capítulo.
- Probá el enlace al párrafo. La ruta #/reading?ref=EN:1:p51 debe llevar al mismo texto que #/reading?ref=parrafo:51. La ruta #/reading?ref=EN:2:p1 debe informar que el párrafo aún no está disponible.
- En una ventana ancha se mantienen castellano a la izquierda (60 %) y griego a la derecha (40 %). En una ventana angosta se apilan. Probá A− y A+, una cita del diálogo y el botón para incorporar el párrafo al manual personal.
- El selector del modal para cambiar de libro aparece cuando hay dos libros con texto. El modo --pruebas simula esa disponibilidad en memoria. No introduce contenido de ensayo en la aplicación.

## Alcance técnico

El índice GET /api/biblioteca distingue la cobertura de lectura y el estado de cada libro. Se conserva /api/texto/EN_libro1_v8.txt. GET /api/biblioteca/EN/1 devuelve el mismo texto. GET /api/biblioteca/EN/2 devuelve 404 mientras no haya publicación, 503 ante una edición inválida y 409 si se pide una revisión anterior de un libro disponible. Las revisiones de lectura identifican el contenido servido por libro. La revisión del corpus M1 sigue separada.

Se reserva la clave biblioteca.EN.2.v1 en documentos. El instalador no la crea. El servicio admite en el futuro un documento con obra EN, libro 2, estado publicado, título opcional en titulo y parrafos bilingües sucesivos desde el §1. Cada párrafo lleva numero, capitulo, es, gr, inicio y fin Bekker explícitos. La publicación y la validación editorial corresponden a incrementos futuros. Los recortes históricos y las notas siguen ligados al I. El grafo conjunto queda para M2.8c.

## Respaldo y reversión

El instalador compara el contenido esperado admitiendo LF y CRLF, conserva los originales en la carpeta privada .agora/respaldos del usuario y se detiene si detecta archivos ajenos a las versiones previstas. La escritura se realiza archivo por archivo con restauración ante errores controlados. Si el proceso se interrumpe, con el servidor detenido puede repetirse --aplicar o --revertir una vez comprobados los mensajes.

Para volver a la versión previa, detené el servidor y ejecutá:

    node m28b/migracion.mjs --revertir

Reiniciá el servidor y recargá con Ctrl+F5. No subas el respaldo privado. Al actualizar el repositorio incluí m28b y los destinos enumerados en m28b/archivos.json, en particular src/services/biblioteca.js.

## Pruebas anteriores a la entrega

Se ensayaron los módulos con fuentes ficticias, el HTML generado y el cambio de libro del modal con un DOM simulado. La instalación, la repetición, el rechazo de cambios locales y la reversión se probaron en una copia con una base simulada y huellas de ensayo. El control del servidor real, la base de Ágora y la inspección visual corresponden a tu instalación.
