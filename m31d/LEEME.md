# Ágora · M3.1d · Argumentos de EN II.1

Para la rama updating con M3.1a y M3.1b aplicadas y el diagnóstico M3.1c verificado. El ZIP solo agrega la carpeta m31d al descomprimirlo. Extraela en la raíz de aristopen junto a public, src y las carpetas de los incrementos anteriores. Conservá esas carpetas. No copies manualmente archivos desde m31d/archivos.

**Para leer sin instalar**, abrí Agora-M31d.html con el navegador. El cuaderno contiene la edición del capítulo y el análisis de este incremento. No consulta MariaDB ni guarda cambios.

## Instalación

Ejecutá por separado desde la raíz, con la misma configuración y versión de Node que usaste para M3.1b. Si aparece DETENIDA o una excepción, interrumpí la secuencia y guardá la salida.

```sh
node m31d/migracion.mjs --pruebas
node m31d/migracion.mjs --check
```

El primer comando utiliza el texto real de II.1 con un Libro I pequeño, servidor y base simulados. El segundo requiere MariaDB y verifica sin escrituras la instalación de partida, los archivos y las revisiones. Antes de la primera aplicación se esperan 0 de 7 archivos y argumentos pendientes.

**Detené el servidor de Ágora y mantené iniciada MariaDB.** Evitá cambios editoriales mientras dure la operación.

```sh
node m31d/migracion.mjs --aplicar
node m31d/migracion.mjs --check
```

Ahora se esperan 7 de 7 y argumentos registrados. Reiniciá el servidor habitual, por ejemplo con node server.js, y en otra consola ejecutá:

```sh
node m31d/migracion.mjs --app
```

El verificador actual es el de M3.1d. El de M3.1b controla las firmas de su propia versión y el de M3.1c exige la revisión conjunta anterior. Después de aplicar, esos verificadores pueden detenerse por diseño. M3.1d recupera el control de inventario de M3.1c si se conserva esa carpeta. También prueba la cobertura de M1, los ocho ejemplos y el manual, los cuatro ejemplos de estructura, las consultas nuevas, la revisión obsoleta, los dos §1, el lector y el contexto sin IA. Se mantienen los controles de M3.0 y M2.9.

## Recorrido en la app

Recargá con Ctrl+F5. En Laboratorio → Árboles y argumentos elegí «II.1 · Explorar los seis núcleos». Este visor usa la consulta conjunta y se abre aparte de las fichas y los núcleos históricos del Libro I. Si el II no se puede verificar, se conserva el acceso al árbol del I.

1. N01 abre S07. Compará las dos lecturas de τελειουμένοις.
2. En N02 revisá la conclusión P06 que comparte con N01 y el supuesto PR02.
3. N03 y N04 permiten comparar el acierto del legislador con la diferencia entre ejercer y ejercer bien.
4. N05 abre S22. En Lecturas, compará las interpretaciones de ὁμοίων. La B es preferente y la A se conserva como alternativa.
5. En N06 cotejá S22, S23 y S24. El nexo N06.1 presenta P32, P33 y PR04 antes de P34. El orden expositivo de S23 y S24 es distinto.
6. En H06 · Felicidad se distinguen el eje horizontal de defecto y exceso, el eje vertical del fin y las circunstancias del caso. El dibujo es esquemático y deja abierta la posición de la virtud. La propuesta es de Ágora. Los recortes enlazados son contextos para estudiarla.
7. Antecedentes reúne los tratamientos incipientes de las oposiciones éticas, la naturaleza de la disposición y la cualidad de la actividad. Las referencias futuras son destinos de estudio pendientes.

En Laboratorio → Playground libre → Consulta conjunta I–II hay nueve ejemplos nuevos. Se esperan 6, 35, 19, 4, 3, 2, 3, 6 y 12 filas respectivamente. «Antecedentes» devuelve seis pares de tratamiento y recorte para tres tratamientos. Los resultados con proposiciones permiten acceder al recorte bilingüe.

```cypher
MATCH (p)-[:ENTRADA_DE]->(x:Nexo)-[:DESTINO_DEL_NEXO]->(s:Proposicion)
WHERE x.id = 'EN.2.1.n06.1'
RETURN p.codigo, x.tipo, s.formulacion
```

## Alcance editorial

Los seis momentos conservan su orden. Los seis núcleos pueden compartir recortes y proposiciones. Los 35 registros P son paráfrasis editoriales del texto, cada una ligada a su recorte por PARAFRASEA. El griego y el castellano se leen en los 25 recortes de la estructura anterior. S06 ilustra P07. Las cuatro PR son supuestos de la reconstrucción. Los 19 nexos distinguen apoyo, ejemplo, analogía, contraste, articulación y convergencia. N04.1 conserva el paso intermedio P24. En el contexto para diálogo se enumeran los miembros de un nexo ausentes de la vista.

Hay seis hipótesis, dos pares de lecturas, tres tratamientos y doce interrogantes. Se conservaron las ocho preguntas del borrador y se incorporaron las preguntas por el legislador, la formación del oyente, la unidad del capítulo y la reiteración. Las hipótesis y las preguntas llevan a sus contextos sin convertirse en fundamentos textuales. Los 16 contrastes con el I siguen en borrador. Se reserva para M3.1e el trabajo léxico, incluida la marca parcial de S14. Las fichas y las notas laterales mantienen su estado previo.

## Datos y reversión

La migración agrega a documentos un solo registro, biblioteca.EN.2.1.argumentos.v1, ligado a las revisiones del texto y de la estructura del II. Actualiza cinco archivos e instala dos módulos. La copia de estructuraII.js del paquete sirve para las pruebas. La copia instalada permanece intacta. El grafo conjunto se reconstruye en memoria. Se esperan 3324 nodos y 10110 aristas, un incremento de 89 y 333. El grafo histórico sigue en 3198 y 9191.

Los archivos anteriores y el registro del alta se conservan en la carpeta privada .agora/respaldos del usuario. No es un volcado de MariaDB. El instalador valida las firmas, rechaza otros documentos y utiliza una transacción SQL. Las operaciones de archivos se compensan por separado ante un fallo. Si hay una interrupción o incertidumbre durante la confirmación, comprobá el estado con --check antes de reintentar. Solo se completan o revierten cambios reconocidos.

Para regresar a M3.1b sin incrementos posteriores, detené Ágora, conservá MariaDB iniciada y ejecutá:

```sh
node m31d/migracion.mjs --revertir
node m31b/migracion.mjs --check
```

Reiniciá el servidor. La reversión quita exclusivamente el documento coincidente y restaura los archivos previos. Conserva el texto, las dos notas y la estructura de II.1.
