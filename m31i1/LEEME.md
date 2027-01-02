# Ágora · M3.1i.1 · Inventario de fichas

Diagnóstico de solo lectura para M3.1h verificada. Descomprimí la carpeta m31i1 junto a m31h en la raíz de aristopen. Conservá los incrementos anteriores. No requiere instalar paquetes, aplicar una migración ni reiniciar la aplicación.

## Recorrido breve

Con MariaDB y el servidor de Ágora iniciados, ejecutá desde la raíz

```sh
node m31i1/migracion.mjs --app
```

Este comando incluye las pruebas, la proyección local y el cotejo HTTP. Para compartir el diagnóstico alcanza con la salida de consola. El informe navegable es opcional.

```sh
node m31i1/migracion.mjs --html > informe-m31i1.html
```

Abrí el archivo en el navegador. El informe se genera localmente. La redirección de la consola crea o reemplaza el archivo de salida que elijas. Si usás Windows PowerShell clásico y los caracteres se ven mal, usá CMD para redirigir.

| Comando adicional | Alcance |
|---|---|
| `node m31i1/migracion.mjs --pruebas` | Referencia parcial y ensayos sin red ni MariaDB |
| `node m31i1/migracion.mjs --check` | Pruebas y MariaDB con recursos de la instalación, sin servidor |
| `node m31i1/migracion.mjs --app --html > informe-http.html` | Cotejo completo y salida navegable |
| `node m31i1/migracion.mjs --json > informe-m31i1.json` | Inventario local para procesar y comparar |
| `node m31i1/migracion.mjs --pruebas --html > referencia.html` | Vista documental de ejemplo |

Sin modo explícito, --html y --json usan --check. La aplicación abre una transacción READ ONLY con instantánea coherente y ejecuta ROLLBACK al terminar. El diagnóstico limita las consultas a las lecturas de M3.1h y los pedidos HTTP a GET locales. No llama a modelos ni lee borradores personales del navegador. No existe --aplicar.

## Cómo leer los resultados

1. Partí de la clave de cada Ficha. La coincidencia de un título o un ID local con una FAQ sirve para buscar. Las claves del grafo distinguen las entidades.
2. Seguí SUBFICHA en ambos sentidos. La función depende de la relación. En Formación del oyente se conservan la mediación educativa y la condición de la escucha. ADAPTA conserva la identidad de la adaptación y su referencia a la base. RELACION_EDITORIAL admite recorridos circulares. Una composición cíclica detiene la validación.
3. Cada par ficha y núcleo se cuenta una vez. El informe conserva la remisión y las vías por pasos. En Educación y legislación, n15 aparece en p1 y p5. La ficha superior puede alcanzar núcleos a través de sus hijas. Ese alcance se informa aparte.
4. Examiná las articulaciones por separado. Se muestran usos, miembros, roles, voces, apoyos y nexos explícitos cuando están presentes. Una proposición compartida puede cambiar de papel. El recuento de nexos se limita a CONTIENE_NEXO. Las articulaciones sin esa arista conservan sus miembros. El JSON incluye las incidencias de cada ficha y los extremos de los nexos.
5. Para II.1 distinguí el examen de una hipótesis, la coincidencia de párrafo por texto, núcleo o proposición, y la sugerencia editorial. C12 examina prop.deseo.09, que conserva sus dos apoyos en I. La comparación no crea otro fundamento. Una coincidencia nunca añade una remisión. Las referencias incluyen el número del libro.
6. Hay siete propuestas sobre fichas existentes. C10 y C13 quedan abiertas. Conviene revisar juntas la cuestión del placer de obrar y la distinción entre el ejercicio y la adquisición de una disposición antes de decidir si hace falta una ficha. La orientación hacia la felicidad en C14 se mantiene como lectura de Ágora.

La salida REVISAR indica diferencias con la referencia o avisos que requieren lectura. Una clave ambigua, una relación rota, un ciclo de composición, un control esencial fallido o una revisión incompatible producen salida no exitosa. Si falla HTTP, probá --check para aislar la conexión. Una alerta de versión exige revisar la base antes de continuar.

## Procedencia y límites

La selección de referencia se preparó a partir de aristopen00, rama updating. Las 18 claves y títulos se cotejaron con la sección Fichas de arboles-lectura, revisión histórica 3e94a2a6. Para el catálogo se consultaron n1u5, n1u6, n1u7 y n1u11. El índice de siete entradas vuelve a nombrar las siete bases. Se incluyen dos adaptaciones, cinco fichas de la red educativa y cuatro del érgon. La red educativa se reconstruyó desde educationSheetNetwork y educationPilotData. Las articulaciones del deseo proceden del plan de formación del deseo. Las fichas del érgon parten de ficha-ergon-comparativa y se complementan con los cuatro núcleos documentados en el inicio del Libro II y el control de p04 en A y B de M2.9. Las conexiones proceden de M3.1h.

La selección offline conserva una muestra de los miembros del érgon. El detalle efectivo se lee de los grafos de tu instalación. No se presupone que el inventario vivo sea idéntico a la muestra. La firma cubre los datos del diagnóstico y sus propuestas. La firma de la referencia parcial y la local pueden diferir. --app exige igualdad entre la firma local y la obtenida con los recursos HTTP. La revisión conjunta esperada empieza por 73d5a38a. Se comprueban los 3198 nodos y 9191 aristas del I, y los 3622 nodos y 11085 aristas del conjunto.

## Para más adelante

Mantener el plan actual. Como posible ensayo en II.6 y II.7, separar la traducción de un capítulo, el tagueo esencial y las marcas pendientes. Evaluar una segunda pasada por lotes con revisión humana antes de incorporar resultados. Esta entrega no programa ni ejecuta ese ensayo.
