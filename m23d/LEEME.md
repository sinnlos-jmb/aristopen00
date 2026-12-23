# Ágora · M2.3d · EN I.9 §36

Esta segunda entrega sustituye al ZIP anterior sin aplicar. Partimos de M2.3c.2 ya aplicada. El paquete trabaja sobre la raíz del proyecto en la rama updating. Requiere los módulos de las etapas anteriores, el mismo Node y la conexión local del proyecto. Extraer el ZIP añade únicamente la carpeta m23d. No volver a ejecutar migraciones anteriores.

## Primer paso

Desde la raíz, ejecutar únicamente la simulación y revisar la oración que imprime.

```sh
node m23d/migracion.mjs --check
```

Usa una transacción de solo lectura. Comprueba la revisión de partida y ensaya en memoria el texto, el catálogo, las referencias del laboratorio, Playground y Árboles. Si se detiene, conservar el mensaje de error y no aplicar. La revisión inicial esperada es cd3fc4b025d416329f0eaaac433772180c2d445e2134da334ad9bc3f2fb43ec7.

## Tras revisar la simulación

Detener el servidor de la aplicación y dejar MariaDB en marcha. Evitar otras ediciones durante la operación.

```sh
node m23d/migracion.mjs --aplicar
node m23d/migracion.mjs --check
```

El primer comando guarda una copia privada de los datos afectados y del módulo del servidor en la carpeta .agora/respaldos del usuario. Conservarla en ese equipo. Ajusta src/labo/edicion-m1.js para que Árboles reconozca las manifestaciones nuevas. Actualiza la base en una transacción y comprueba la relectura antes de confirmarla. El segundo comando debe mostrar M2.3d activa y la misma revisión que se anticipó en la simulación.

Reiniciar el servidor habitual y ejecutar desde la raíz en otra terminal.

```sh
node m23d/migracion.mjs --app
```

Este último control consulta la app por HTTP local y compara sus respuestas con la base. En el lector, revisar la transición desde «esmerado cultivo» hasta «Confiar a la fortuna». En Playground se pueden buscar las dos preguntas mediante la consulta siguiente.

```cypher
MATCH (n:Nucleo)-[:ABRE_PREGUNTA]->(i:Interrogante)
WHERE n.id = 'n10'
RETURN n, i
```

## Reversión

Con el servidor detenido, la misma configuración y el respaldo disponible, ejecutar el comando siguiente. Si hay cambios posteriores el proceso se detendrá para preservarlos.

```sh
node m23d/migracion.mjs --revertir
```

Reiniciar la app y comprobar la edición recuperada con `node m23c2/verificar-app.mjs`. En caso de interrupción durante la confirmación, mantener detenido el servidor y ejecutar primero el control de solo lectura de M2.3d. Conservar la copia privada.

## Registro editorial

- La revisión afecta a 1099b20–24. En el texto se mantiene «es por naturaleza» y se restituye el alcance de ὡς οἷόν τε. El lector muestra «el mejor estado posible (κάλλιστα)». Se conservan las notas anteriores sin agregar comentarios y la cita griega completa en n10. Se explicita en castellano el suplemento [causa] y se conserva el griego sin completarlo.
- Se amplía la cita de n10 conservando su identidad. Se mantiene intacta la evidencia de 1099b25–27 compartida con n04, incluida ποιά τις.
- Se añaden tres manifestaciones. El giro nominal τὰ κατὰ φύσιν queda sin sentido asignado. πέφυκεν recupera el sentido verbal ya documentado. La lectura de ὡς οἷόν τε en términos de δύναμις queda como hipótesis implícita justificada, sin elegir entre capacidad y potencia. Se esperan 75 manifestaciones y los mismos 64 registros de evidencia con 65 vínculos.
- La propuesta de orientación natural hacia la excelencia se aloja en propuestas_sentidos. El contrato permite vincular directamente sentido_candidato solo a usos implícitos. La propuesta se enlaza por el interrogante y queda separada de la mención expresa de φύσις.
- Las preguntas de n10 se guardan en horizontes_abiertos y se conectan en la red editorial. El archivo editorial.json reúne el texto con la glosa breve, la propuesta y ambas preguntas para revisar antes de aplicar. La aplicación lee los registros de MariaDB.
- Queda pendiente volver a πέφυκεν al estudiar πεφυκόσι en II.1. Para X.7 queda la comparación entre ὡς οἷόν τε y ἐφ’ ὅσον ἐνδέχεται. El carácter divino de una actividad y su eventual procedencia divina siguen siendo cuestiones diferentes.

## Estado y continuidad

Se ensayaron con datos históricos las 175 delimitaciones bilingües, el contrato, los enlaces nuevos con una proyección parcial, las sentencias con una conexión simulada y la reversión del módulo de edición. La ejecución de MariaDB y la comprobación HTTP de la instalación activa quedan pendientes. Tras verificarlas, retomar φαίνεται en I.2 §4 y revisar «mucho» en ese contexto.
