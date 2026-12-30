# Ágora M2.8a · Diagnóstico de solo lectura

Preparado para updating en cf81011a, con M2.7c instalada. Usá la versión de Node de la aplicación, preferentemente Node 24. Ejecutá desde la raíz de aristopen.

1. node m28a/migracion.mjs --pruebas
   Pruebas sin base ni servidor. Dos libros ficticios con el mismo número de párrafo, anclas similares y revisiones independientes. Se prueba la compatibilidad de los alias y una remisión de contraste desde Formación del deseo. La compatibilidad vive solo en el ensayo.
2. node m28a/migracion.mjs --check
   Repite las pruebas y usa la configuración habitual de MariaDB. Toma una lectura transaccional, la cierra con rollback y reconstruye la edición en memoria. El servidor puede estar detenido.
3. node m28a/migracion.mjs --app
   Con el servidor local iniciado, vuelve a leer MariaDB y compara las respuestas HTTP locales con el contenido de referencia. Comprueba los datos y las proyecciones, sin manejar el navegador.

No hay --aplicar. No se cambia el esquema, la edición, la configuración ni los archivos de la aplicación. El diagnóstico solo escribe en la consola. No requiere ejecutar migraciones anteriores ni usar proveedores de IA.

Conservá la salida de --check y --app como referencia antes de M2.8b. Compará huella del texto, base M1, revisión del I, revisión de notas y paseos, correspondencia de evidencias, recuentos y consultas. Los resultados del manual se esperan en este orden: 2, 5, 3, 3, 14, 4, 4.

Una divergencia de 141 pendientes, 15 notas o 48 usos genera un aviso. El total informado es el de la edición consultada. Los avisos del grafo pueden incluir referencias abiertas. Un error detiene la comprobación con código 1. Ante un error conservá el mensaje, sin compartir claves ni el archivo .env.
