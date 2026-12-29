# Ágora · M2.7c · Manual editorial y protocolo de tagueo

Sobre M2.7b.1 activa, extraé m27c junto a public y src. Usá la versión habitual de Node (pruebas con Node 24). Ejecutá desde la raíz del proyecto, de a un comando por vez.

```sh
node m27c/migracion.mjs --check
node m27c/migracion.mjs --aplicar
node m27c/migracion.mjs --check
node m27c/migracion.mjs --app
```

El primer ensayo comprueba archivos, índice, enlaces internos y compilación de las siete consultas. Aplicar publica un HTML y agrega dos enlaces sobre los grupos del Laboratorio. La copia privada del catálogo queda en ~/.agora/respaldos. Se conservan los experimentos y sus rutas. No se cambia la base de datos. Si se detecta otra edición del catálogo o del manual, el instalador se detiene para conservarla.

Para --app, iniciá el servidor habitual si estaba detenido. Este comando coteja los dos archivos servidos por HTTP y comprueba los catorce interrogantes del §51 en la API local. Se accede por 127.0.0.1 y el puerto de la aplicación. Las consultas del manual se ejecutan en el Playground libre.

## Revisión rápida

1. Recargá con Ctrl+F5. Entrá a Laboratorio y elegí «Manual editorial y protocolo de tagueo». Se abre en otra pestaña. «Descargar HTML» guarda la versión portátil. También podés abrir directamente el archivo del paquete en tu navegador sin servidor. En modo local se ocultan los enlaces a la app.
2. Buscá ομοφωνει y luego p09. Limpiá la búsqueda. En el caso I copiá la consulta de evidencias y ejecutala en el Playground. Esperá dos recortes. En el caso II consultá las tres proposiciones del tramo entre corchetes.
3. En «Revisión y Cypher» marcá controles y elegí «Preparar un aporte». Completá la referencia, dificultad, propuesta y fundamento. Descargá el Markdown antes de salir. El formulario no envía nada y no guarda borradores persistentes.
4. Imprimir incluye las secciones filtradas y despliega las notas. El Markdown es el formato previsto para conservar y compartir un aporte completo.

Para retirar exclusivamente este cambio mientras los archivos sigan en su versión instalada, ejecutá `node m27c/migracion.mjs --revertir`. El catálogo recupera su contenido anterior. Se retira el HTML de public y se conserva el del paquete.

Para actualizar el repositorio incluí la carpeta m27c, public/js/views/lab.js y public/Manual-editorial-Agora.html. Conservá las copias privadas y las propuestas personales fuera del repositorio.
