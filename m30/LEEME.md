# Ágora · M3.0 · Apertura del Libro II

Este incremento prepara la investigación. El lector mantiene el II en su estado actual. No se publica una traducción, no se taguean pasajes y no hay escrituras en MariaDB ni llamadas a modelos.

## Revisión con Irwin

Este ZIP contiene M3.0 completa. Si ya extrajiste la primera entrega, guardá antes cualquier apunte abierto mediante **Guardar cuaderno**. Reemplazá solo la carpeta de distribución m30 si no la personalizaste. Si ya aplicaste la versión anterior, el instalador reconoce su HTML por la huella y actualiza únicamente ese archivo. La reversión completa de M3.0 vuelve a M2.9. El PDF de trabajo queda fuera de la distribución.

## Antes de instalar

El archivo archivos/public/Agora-Libro-II.html se puede abrir directamente en un navegador. La misma página, servida por Ágora, muestra el estado del II en la biblioteca y agrega accesos al puente y al §52 del I. Los enlaces de consulta externos requieren conexión.

Extraé la carpeta m30 junto a m29, public y src en la raíz de aristopen. Es necesaria la versión de M2.9 de la rama updating. Conservá ambas carpetas. Usá tu versión habitual de Node. Ensayado en Node 24.

**Mantené MariaDB y el servidor de Ágora iniciados durante la instalación.** En este caso solo se actualizan dos recursos estáticos. Ejecutá los comandos de a uno desde la raíz.

```sh
node m30/migracion.mjs --pruebas
node m30/migracion.mjs --check
node m30/migracion.mjs --aplicar
node m30/migracion.mjs --check
node m30/migracion.mjs --app
```

- El primer ensayo funciona sin red ni base y prueba el cuaderno con una interfaz simulada.
- El control invoca automáticamente el diagnóstico de solo lectura de M2.9. Se esperan 0 de 2 archivos en una instalación nueva, 1 de 2 si ya aplicaste la primera entrega de M3.0 y 2 de 2 al finalizar.
- Antes de copiar archivos, aplicar vuelve a verificar M2.9 con su opción --app. Si la verificación falla, no instala nada. Si el control detecta cambios locales, conservalos y revisá la salida antes de seguir.
- La aplicación conserva los originales en la carpeta privada .agora/respaldos. Se agrega public/Agora-Libro-II.html y se modifica public/js/lab/labNavigation.js. La instalación se puede repetir.
- La verificación final vuelve a ejecutar M2.9 y contrasta por HTTP los dos archivos, el índice y el enlace del catálogo. Podés ejecutar además node m28c/migracion.mjs --app para verificar el manual y la consulta conjunta.
- Para volver a M2.9, ejecutá node m30/migracion.mjs --revertir y recargá la SPA. Los cuadernos que hayas descargado son independientes.

## Recorrido sugerido

1. Recargá con Ctrl+F5. En el Laboratorio, junto al manual, abrí **Libro II · Apertura y triángulo de la virtud**. También hay un enlace al comienzo del puente I–II. Se abre en otra pestaña para conservar tus apuntes del puente.
2. Consultá el programa de nueve capítulos y la agenda de II.1, 1103a14–26. Se propone conservar la primera división del bloque griego continuo del documento de trabajo. El alcance se revisará al decidir la traducción en M3.1.
3. En el triángulo, cambiá el hecho del pago comprometido. El dibujo no tiene escala. La felicidad es el vértice que proponemos añadir como orientación. Quedan abiertas la pertinencia y la forma del esquema en cada caso.
4. En el cuaderno, probá dos fichas y volvé a la primera. Cada ficha incorpora una pregunta propia y la misma invitación a examinar contexto, extremos, medio, felicidad y objeciones. Las catorce entradas iniciales incluyen ámbitos sin nombre, casos límite y asuntos diferidos. No son una lista definitiva de catorce virtudes.
5. **Guardar cuaderno** descarga JSON con tus fichas. Para recuperarlas, usá **Abrir cuaderno**. Si hay dos textos distintos en el mismo campo, se cancela toda la combinación. Abrí uno de los cuadernos en una pestaña nueva para compararlos. La descarga Markdown sirve para leer y compartir. No se importa como JSON.
6. Guardá los apuntes antes de cerrar o recargar. No hay guardado automático. El documento publicado no incluye enlaces privados, copias de los archivos de Drive ni apuntes personales.

## Criterio para los análisis que siguen

En cada análisis de virtud, retomaremos explícitamente la pregunta por la felicidad y registraremos los hechos que puedan alterar el juicio. Una posibilidad legítima es explicar que el triángulo resulta insuficiente. Distinguiremos el texto de Aristóteles, nuestra interpretación, los ejemplos inventados y las hipótesis abiertas. No transformaremos una pregunta en un fundamento del grafo.

En II.1, Crisp e Irwin son los dos cotejos prioritarios. El §1 propuesto en Ágora corresponde al primer párrafo de Crisp (p. 23) y a los §§1–3 de Irwin (2.ª edición, p. 18). El §4 de Irwin comienza el argumento siguiente. Ross, revisado por Brown, sirve de tercer cotejo. Se conserva la atribución bibliográfica de la transcripción griega a Bywater. La coincidencia de las letras normalizadas con otra transcripción no reemplaza la revisión filológica.
