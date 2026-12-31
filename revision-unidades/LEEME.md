# Ágora · Revisión de unidades antes de M3.1b

Este paquete es independiente y de solo lectura. No requiere M3.1a. No ejecuta migraciones, no actualiza archivos del proyecto ni hace llamadas a modelos. La inspección del Libro I funciona con el II en índice o en edición parcial. Abrí Agora-Estructura.html sin servidor para explorar el inventario del repositorio, el ejemplo del eje y la alternativa de segmentación del II.

Extraé la carpeta revision-unidades junto a src y public. Desde la raíz de aristopen ejecutá el control que necesites. El último incluye el análisis de MariaDB del segundo.

- node revision-unidades/revisar.mjs --pruebas

  Usa los dos recursos históricos locales de public/lab. Reconstruye las pertenencias y comprueba una consulta de cinco saltos con el motor de la app. No acredita el estado de tu base activa.

- node revision-unidades/revisar.mjs --check

  Requiere MariaDB. Contrasta una lectura transaccional con el modelo de arquitectura y el árbol preparado por M1. Comprueba procedencia, orden, cobertura y composición de las superunidades. La conexión ejecuta SELECT dentro de una transacción de solo lectura y la cierra con rollback.

- node revision-unidades/revisar.mjs --app

  Mantené iniciados MariaDB y el servidor habitual. Además de lo anterior, reconstruye el grafo libre y el conjunto por HTTP local, coteja Árboles, prueba que los recortes se alcancen por la ruta del libro y comprueba los enlaces al texto. No imprime el contenido de la base ni credenciales. Pasame la salida de este comando. Si se detiene, conservá la salida y el mensaje. No hace falta reinstalar ni revertir.

Referencias del inventario histórico de la rama updating en 651ec4e: seis grupos y diez libros, cuatro macrounidades de I, trece unidades, 52 momentos registrados y 14 propuestos, 175 recortes. La revisión antigua de --pruebas y la activa de --app pueden diferir. El registro de un momento en la base no certifica la aprobación de sus contenidos.
