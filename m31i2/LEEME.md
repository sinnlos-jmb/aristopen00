# Ágora · M3.1i.2 · Fichas entre libros

Para la instalación con M3.1h verificada y el diagnóstico M3.1i.1 que registró nueve relaciones editoriales. El vínculo de la ficha del érgon con Formación del deseo se comprueba y se conserva. El diagnóstico anterior era de solo lectura y no requiere aplicación.

## Primero podés explorar el contenido

Abrí Agora-M31i2.html en un navegador. El visor comienza en F08. Seleccioná «Incluye · Actividad y disposición» y después «B · Semejanza y cualidad de las actividades». En P32, desplegá el recorte bilingüe y seguí la misma proposición hacia otras articulaciones. Para comparar las dos lecturas de ὁμοίων, seguí hasta las tarjetas L5B y L5A.

La vista autónoma incluye el II.1 de la entrega, una selección de referencia del Libro I y las anclas de las conexiones. La versión integrada obtiene los datos de tu instalación y permite abrir los párrafos completos de I. La versión autónoma no verifica el servidor ni accede a MariaDB.

## Instalación

Descomprimí el ZIP en la raíz de aristopen. Debe aparecer m31i2 junto a m31h. Conservá los incrementos anteriores y tu respaldo habitual. No copies a mano los archivos de la subcarpeta archivos. Usá el mismo Node y las dependencias que en M3.1h.

Ejecutá cada comando por separado. Si aparece DETENIDA, guardá la salida y revisá la discrepancia antes de continuar. Las pruebas sin conexión también se pueden ejecutar por separado con `node m31i2/migracion.mjs --pruebas`.

1. Con MariaDB activa, comprobá la instalación y la proyección prevista. Este paso incluye las pruebas.

   ```sh
   node m31i2/migracion.mjs --check
   ```

   Al principio se esperan 0 de 8 archivos y al final «M3.1i.2 lista para instalar». La revisión conjunta previa comienza por 73d5a38a.

2. Detené el servidor y cualquier recarga automática. Mantené MariaDB activa.

   ```sh
   node m31i2/migracion.mjs --aplicar
   node m31i2/migracion.mjs --check
   ```

   Esperá 8 de 8 archivos y «M3.1i.2 activa». El instalador guarda una copia privada en .agora/respaldos dentro del directorio personal y un registro del alta. Solo da de alta el documento biblioteca.EN.2.1.fichas.v1 en la tabla documentos. La estructura y las remisiones se guardan juntas. Se rechazan los cambios locales incompatibles y los borradores en esa clave.

3. Reiniciá el servidor de Ágora y recargá la página. Ejecutá la verificación HTTP.

   ```sh
   node m31i2/migracion.mjs --app
   ```

   El cierre esperado es «M3.1i.2 VERIFICADA». Los controles no llaman a la IA. Usá el verificador de esta entrega mientras esté activa. M3.1h y M3.1i.1 están fijados a la revisión anterior.

## Recorrido integrado

En Árboles y argumentos, elegí Fichas y núcleos. También podés buscar «Actividad y disposición». Seleccioná el resultado de tipo Ficha y pulsá «Ficha entre libros». La entrada alternativa es «II.1 · Explorar los seis núcleos» → «Fichas». Las nueve fichas de este recorrido se consultan en el selector. El catálogo general incluye veinte. Los códigos F01 a F09 son locales a este recorrido.

| Ficha | Operación | Conexiones directas | Núcleos de II.1 |
|---|---|---|---|
| F01 · Tipos de virtud | Referencia | C01 | — |
| F02 · Érgon textual | Referencia | C06 | — |
| F03 · Felicidad | Referencia | C14 | — |
| F04 · Naturaleza y realización | Ampliación | C02, C03, C04 | N01 |
| F05 · Formación del deseo | Ampliación | C05, C11, C12, C10 | N01, N04, N05 |
| F06 · Educación y legislación | Ampliación | C07, C08, C09 | N03, N06 |
| F07 · Formación del oyente | Ampliación | C15, C16 | N06 |
| F08 · La adquisición de la virtud ética | Nueva | Por sus fichas relacionadas | N01–N06 |
| F09 · Actividad y disposición | Nueva | C13 | N02, N04, N05 |

La relación SUBFICHA guarda la función y la justificación. F08 reúne F04, F05, F06 y F09. F09 conserva su propia pregunta y sus tres articulaciones. Las referencias editoriales adicionales van de F08 a F01 y F03 y de F09 a F02 y F05. F07 conserva los dos usos de la red de educación.

Las remisiones llegan a las 16 conexiones de M3.1h. C10 mantiene la pregunta sobre el placer para II.3. C12 conserva los dos apoyos originales de prop.deseo.09. C14 conduce a la hipótesis abierta H06 de Ágora. En F08 B, la imagen del navegante y la estrella invita a pensar cómo orienta la felicidad la formación del carácter. Las dos lecturas del completamiento y las dos de la semejanza conservan su prioridad y su alternativa.

Las nueve articulaciones ordenan 41 usos de proposiciones ya registradas. El rol y el orden se guardan en el vínculo. Los 19 nexos de II.1 siguen en sus seis núcleos. La segunda articulación de F08 presenta una hipótesis de Ágora. El orden de las proposiciones por sí solo no implica una inferencia.

## Controles de referencia

| Ámbito | Resultado esperado |
|---|---|
| Libro I histórico | 3198 nodos, 9191 aristas |
| Grafo conjunto | 3633 nodos, 11214 aristas |
| Incorporación | 2 fichas, 9 articulaciones, 129 aristas |
| Fichas en el conjunto | 20 fichas, 12 SUBFICHA, 4 fichas con varios padres |
| Otros vínculos | 2 adaptaciones, 13 relaciones editoriales, 28 pares ficha–núcleo |
| Articulaciones y preguntas | 19 articulaciones en total, 11 preguntas anteriores reutilizadas |
| Ocho consultas del Playground sobre fichas | 4 / 3 / 9 / 16 / 5 / 6 / 2 / 1 |
| Ocho ejemplos conjuntos anteriores | 2 / 4 / 183 / 4 / 6 / 109 / 0 / 0 |

La API expone fichasII en /api/consulta/EN e incorpora su huella en la revisión conjunta. Una consulta con la revisión anterior debe recibir HTTP 409. El alta no modifica el texto, las notas, la estructura, las evidencias ni el documento de conexiones. Los archivos del paquete que no figuran en archivos.json se usan en las comprobaciones o en la vista autónoma.

## Reversión

Solo si querés volver a M3.1h, detené el servidor, mantené MariaDB activa y ejecutá desde la raíz

```sh
node m31i2/migracion.mjs --revertir
node m31h/migracion.mjs --check
```

Después de reiniciar el servidor ejecutá `node m31h/migracion.mjs --app`. La reversión comprueba la coincidencia del contenido antes de retirar el documento y restaurar los archivos. Si se informa un conflicto, conservá los respaldos y la salida de la terminal.
