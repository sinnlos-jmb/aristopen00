# Ágora · M2.7 · Motor y edición de Paseos

El primer paseo publicado es «De obedecer a decidir». Conservá las carpetas de incrementos anteriores. El instalador se ejecuta desde la raíz del repositorio con el mismo Node y la misma configuración de MariaDB que Ágora. Usa el reemplazo de archivos de M2.2b y comprueba las huellas de la vista de M2.6h y de src/app.js. La simulación consulta la base configurada sin ejecutar DDL, publicar ni alterar archivos.

## Instalación

Descomprimí la carpeta m27 en la raíz. Con la base de Ágora disponible, ejecutá

```sh
node m27/migracion.mjs --check
```

Si aparece «DETENIDA», leé la causa antes de seguir. Si la simulación es correcta, detené el servidor y ejecutá

```sh
node m27/migracion.mjs --aplicar
node m27/migracion.mjs --check
```

Reiniciá el servidor y verificá la aplicación.

```sh
node m27/migracion.mjs --app
```

La primera aplicación necesita crear dos tablas InnoDB y leer el catálogo de documentos. Requiere permisos de creación, referencias, lectura e inserción para el área de Paseos. El servidor usa solo lectura para esa área. La comprobación HTTP compara la revisión y el documento completo con MariaDB, el índice de usos, los identificadores de preguntas del catálogo servido, la vista y los recursos cliente. No consume turnos.

La instalación agrega src/labo/paseos-m27.mjs, registra GET /api/labo/paseos en src/app.js y reemplaza public/js/views/labPaseosView.js. Los originales se respaldan en ~/.agora/respaldos. El alta de tablas, la transacción de datos y la instalación de archivos son operaciones separadas. Si falla la última, se pueden volver a aplicar los archivos conservando la edición publicada. Las escrituras en disco comprueban que los originales no hayan cambiado. El DDL de MariaDB puede persistir si falla la primera publicación. Revisá la causa y repetí --aplicar.

Para volver a M2.6h en el equipo donde se instaló, detené el servidor y ejecutá `node m27/migracion.mjs --revertir`. Reiniciá después. Las tablas y revisiones quedan disponibles para una reinstalación. Si se distribuyen solo los archivos actualizados por Git a otra base, ejecutá también --aplicar allí para cargar la primera edición. Los cambios editoriales posteriores pertenecen a cada base de datos.

## Publicación editorial

La semilla edicion.json se usa una vez. Modificar ese archivo no edita la publicación activa. Exportá un archivo nuevo fuera del repositorio o excluido del control de versiones. El exportador no pisa archivos existentes.

```sh
node m27/migracion.mjs --exportar borrador.json
```

Editá la propiedad edicion del borrador. Conservá revision sin cambios. Después ejecutá

```sh
node m27/migracion.mjs --validar borrador.json
node m27/migracion.mjs --publicar borrador.json
node m27/migracion.mjs --app
node m27/migracion.mjs --historial
```

Abrí de nuevo Paseos para leer la revisión nueva. Una sesión de lectura ya abierta mantiene su edición. Un borrador obsoleto se rechaza. Exportá una copia actual para conciliar cambios. Las restauraciones agregan una revisión. Por ejemplo, para recuperar la primera edición, usá `node m27/migracion.mjs --restaurar 1` y verificá con --app.

Cada publicación guarda el documento JSON completo bajo una huella SHA-256 en agora_paseos_ediciones. La última revisión confirmada es la activa. En la misma transacción se generan las filas de agora_paseos_usos con la ubicación de cada episodio, también en la presentación. El número forma parte del control de concurrencia incluso al recuperar un texto anterior. El catálogo M1, sus 114 interrogantes y la traducción bilingüe siguen siendo fuentes independientes. La nueva hipótesis es del paseo y permanece abierta. No se agrega una respuesta al catálogo. Los intentos, el historial personal y las preguntas al modelo quedan fuera de estas tablas.

Para ubicar las apariciones de un episodio en la edición activa, se puede usar

```sql
SELECT paseo, parada, posicion
FROM agora_paseos_usos
WHERE numero = (SELECT MAX(numero) FROM agora_paseos_ediciones)
  AND episodio = 'fedro-turnos'
ORDER BY paseo, parada, posicion;
```

## Cómo componer otro paseo

Cada entrada de edicion.episodios tiene una clave estable y reúne relato, pregunta, alternativas con devolución y, cuando corresponde, perspectivas para el diagrama. Si se modifica el episodio común, incrementá manualmente su versión. La revisión completa se conserva automáticamente. Las perspectivas resumen el episodio desde una pregunta particular. Se usan tanto en el SVG como en el contexto de IA del piloto. Los nueve destinos del diagrama y los nueve episodios corresponden a recortes diferentes. Olimpia se lee en la segunda parada y dos destinos examinan el episodio de los turnos.

El siguiente objeto ilustra una relectura breve. Podés agregarlo al array edicion.paseos en una copia exportada para hacer una prueba con --validar. No se instala como contenido nuevo.

```json
{
  "id": "releer-la-ayuda",
  "coleccion": "Cierre libro uno",
  "titulo": "¿Qué se aprende al ayudar?",
  "inicio": "Empezar",
  "presentacion": ["¿Puede una ayuda impedir que otro aprenda?"],
  "paradas": [
    {
      "id": "escuchar",
      "titulo": "¿Quién aprende cuando Fedro se ofrece a ayudar?",
      "breve": "Los turnos",
      "parrafo": 52,
      "resumen": "El compañero herido le devuelve su pregunta.",
      "pregunta": "¿Qué había dejado de considerar Fedro?",
      "bloques": [
        {"tipo": "episodio", "id": "fedro-turnos"},
        {"tipo": "lectura", "parrafo": 52}
      ]
    },
    {
      "id": "examinar",
      "titulo": "¿Qué le preguntarías ahora al maestro?",
      "breve": "La piedra",
      "parrafo": 13,
      "transicion": "Fedro revisó la regla. ¿Examinará también sus propios motivos?",
      "bloques": [
        {"tipo": "episodio", "id": "fedro-piedra"},
        {"tipo": "lectura", "parrafo": 13}
      ]
    }
  ]
}
```

Los bloques admiten texto plano, elementos con contenido como p, h3, details y summary, tablas con cabecera y filas, lecturas del Libro I, fichas por id y campo, preguntas por ids y episodios por id. Se controlan los tipos y se escapa el texto en la vista. La edición contiene datos. Los controles de la interfaz y las instrucciones del modelo siguen en código.

El motor genera la navegación y un SVG interactivo por paradas. Para habilitar Consultas IA en un paseo nuevo agregá repaso con tres fichas. Cada una tiene tema, escena, refs y quiz. Este último es un array con la pregunta, el índice correcto comenzando en cero y dos o más pares de opción y devolución. Hay un ejemplo de construcción en pruebas.mjs. La interfaz pide tres aciertos y habilita tres turnos. El banco de bots conserva sus controles de cupo. El contrato gráfico avanzado de Fedro sigue reservado al piloto para preservar sus circuitos, el minigrafo, el formato de guardado, el umbral del pan y la reconsideración del elogio. Las fichas son editables. Cambiar su topología requiere una revisión del perfil.

Los lugares, testimonios y relaciones admiten referencias con identificadores estables. Por ahora solo se sitúa en Olimpia la escena que la menciona. Las demás palestras quedan sin ciudad determinada. El Atlas histórico y su mapa se desarrollarán aparte.

## Pruebas

`node m27/pruebas.mjs` verifica el contrato editorial sin conexión externa. Incluye un paseo efímero, casos de validación negativa, la respuesta de la API con datos de prueba, una revisión obsoleta y un fallo al guardar el índice.

Durante la preparación se usaron Chromium a 1340 y 390 píxeles, el catálogo de prueba, el contrato de bots con proveedor simulado y un adaptador de SQLite para ensayar la secuencia del instalador y su reversión. Estas pruebas no verifican el dialecto, los permisos ni los bloqueos de una instancia MariaDB real. Para comprobarlos en la instalación local usá la secuencia de instalación indicada arriba.
