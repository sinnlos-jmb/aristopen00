# Ágora · M3.1j · Cierre editorial de EN II.1

Esta entrega parte de M3.1i.2 aplicada y verificada. Conservá las carpetas de los incrementos anteriores, incluida m31i2. La revisión conjunta previa empieza por c9a72760. El Libro II sigue publicado parcialmente, con los cuatro párrafos de II.1.

## Instalar

Descomprimí el ZIP en la raíz de aristopen. Debe aparecer la carpeta m31j junto a m31i2. No copies manualmente la subcarpeta archivos. Usá el mismo Node y las dependencias de M3.1i.2. Conservá el respaldo habitual. Ejecutá los comandos de a uno. Si aparece DETENIDA, guardá la salida y revisá la causa antes de continuar.

1. Con MariaDB activa, ejecutá las pruebas locales y el control previo. El primer comando se puede ejecutar sin conexión. El segundo repite las pruebas y simula la proyección sobre tu instalación sin modificarla.

   ```sh
   node m31j/migracion.mjs --pruebas
   node m31j/migracion.mjs --check
   ```

   Esperá «0 de 12 archivos instalados» y «M3.1j lista para instalar». Si ya figura activa, omití la aplicación y pasá a verificar el servidor.

2. Detené el servidor de Ágora y cualquier proceso de recarga automática. Mantené MariaDB activa.

   ```sh
   node m31j/migracion.mjs --aplicar
   node m31j/migracion.mjs --check
   ```

   Esperá «12 de 12 archivos instalados» y «M3.1j activa». La copia de los archivos sustituidos y el registro del alta quedan en .agora/respaldos dentro de tu directorio personal.

3. Reiniciá el servidor y recargá la página con Ctrl+F5.

   ```sh
   node m31j/migracion.mjs --app
   ```

   Esperá «M3.1j VERIFICADA». El control compara el servidor local con la lectura de MariaDB, comprueba el rechazo HTTP 409 de la revisión anterior, las consultas, la cobertura editorial y la compatibilidad del Libro I. No llama a la IA. Usá este verificador mientras esté activa esta entrega. Los verificadores de incrementos anteriores pueden exigir sus propias versiones de los archivos.

## Recorrido de lectura

- En Biblioteca, abrí Libro II, capítulo 1. Al pie de §2 y §4, desplegá la nota lateral. También podés abrir el pasaje en el modal. En el buscador general de notas de la biblioteca probá «βουλημα» y «εξις». Se combinan las 15 notas históricas y las dos originales del II. Los controles históricos del I mantienen su propio ámbito.
- En Árboles y argumentos elegí «II.1 · Explorar los seis núcleos» y «Notas y ejes». En «Balance», seleccioná una nota, una de las dos preguntas de II.2 o la comparación de las dos lecturas de ὁμοίων. En «Las 12 preguntas», cada interrogante ofrece su criterio de revisión, su articulación, los núcleos y los pasajes bilingües.
- En Ejes transversales, las entradas de II.1 se agregan al eje principal de cada pregunta. El botón «II.1 · Preguntas del eje» incluye también los cruces. El orden de los vínculos indica prioridad editorial.
- En el Playground conjunto de I y II hay siete consultas nuevas. La última permite ver Q08 y Q11 junto a H06.
- El archivo Agora-M31j.html se abre directamente en el navegador. Contiene el II.1 de esta entrega y una selección del I. Sirve para revisar el contenido sin conexión. El verificador de la instalación es el comando --app.

## Qué revisamos

| Eje | Preguntas principales | También se puede llegar a |
|---|---|---|
| Caminos del argumento | Q02, Q04, Q05, Q12 | Q06 |
| Formación humana | Q01, Q03, Q06, Q09, Q10 | Q05, Q07, Q08, Q11 |
| Felicidad y tiempo | Q07, Q08, Q11 | — |

En Q04 distinguimos la pérdida de una excelencia y la adquisición de una disposición mala. Q06 pregunta cómo interviene lo adquirido en el ejercicio posterior. Ambas quedan en la agenda de II.2, sin crear pasajes de un capítulo pendiente. Q02 y Q12 vuelven en II.4. C10 queda para II.3.

Q11 conduce a F08 A y a H06. La imagen del navegante y la estrella se conserva en F08 B. La felicidad como orientación vertical es una hipótesis de Ágora. El texto de II.1 deja abierta la cuestión del completamiento de la naturaleza humana. Se mantienen las preferencias L1B y L5B con sus alternativas. Las artes siguen como ejemplos para esclarecer la praxis.

La nota de βούλημα enlaza §2, S13, N03, F06 y Q03/Q09. La de ἕξις enlaza §4, S22, N05, F09 y Q05/Q06/Q12. La segunda se ancla en «αἱ ἕξεις γίνονται» y en la ocurrencia de S22. La otra aparición de ἕξεις en S24 se mantiene diferenciada.

## Controles de referencia

| Ámbito | Resultado esperado |
|---|---|
| Grafo histórico del I | 3198 nodos y 9191 aristas |
| Proyección conjunta | 3638 nodos y 11262 aristas, incremento de 5 y 48 |
| Cuaderno | 2 notas, 3 ejes, 12 identidades de pregunta conservadas, 5 cruces |
| Consultas nuevas | 2 / 2 / 5 / 12 / 5 / 2 / 2 |
| Ocho ejemplos conjuntos anteriores | 2 / 4 / 183 / 4 / 6 / 109 / 0 / 0 |
| Fichas y relaciones | 20 fichas, 19 articulaciones, 16 conexiones, 2 apoyos originales de prop.deseo.09 |
| Texto y argumento | 6 momentos, 25 recortes, 50 anclas, 6 núcleos, 35 paráfrasis, 4 premisas, 19 nexos |
| Interpretación | 6 hipótesis, 4 lecturas alternativas o preferentes, 3 tratamientos incipientes |
| Léxico | 138 ocurrencias y 10 sintagmas, con 13 lecturas abiertas |
| Conceptos | 47 manifestaciones, 4 abiertas, 33 relaciones contextuales, 22 evidencias con 27 usos |

S06, S11 y S18 participan en el argumento sin evidencia independiente. Una pregunta abierta puede tener varios recorridos. Las notas, las remisiones de lectura y los ejes no aportan fundamentos adicionales.

## Persistencia y reversión

Solo se da de alta biblioteca.EN.2.1.cierre.v1 en documentos. Contiene las rutas editoriales y referencias a las notas. La API de consulta conjunta lee las notas directamente del documento publicado por M3.1a. El texto bilingüe, los documentos anteriores y el grafo histórico conservan sus revisiones. El campo original de Q11 permanece en M3.1d por trazabilidad. La proyección conjunta y el visor usan la remisión vigente. Al incorporar II.2 habrá que adaptar el control de revisión para distinguir el crecimiento del libro de una modificación de II.1.

Para volver a M3.1i.2, detené el servidor, dejá MariaDB activa y ejecutá desde la raíz

```sh
node m31j/migracion.mjs --revertir
node m31i2/migracion.mjs --check
```

Reiniciá el servidor y ejecutá `node m31i2/migracion.mjs --app`. Si hay un conflicto de archivos o contenido, conservá el respaldo y la salida de la terminal. La reversión comprueba la identidad del documento antes de retirarlo.
