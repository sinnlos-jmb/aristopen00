# Ágora · M2.3f · EN I.5 §12

Extraé la carpeta `m23f` en la raíz de aristopen. Conservá los módulos de las migraciones anteriores. El ZIP incluye únicamente esta carpeta, sin datos privados de MariaDB ni credenciales.

La revisión de partida es M2.3e, `54886fb369280ac424bb29df192d2d933f353e244d0ecdec7d32896954d26948`.

## Comprobación inicial

Desde la raíz, con MariaDB en funcionamiento, ejecutá primero este comando.

```sh
node m23f/migracion.mjs --check
```

La simulación se ejecuta en una transacción de solo lectura. Proyecta en memoria los cambios del lector, el catálogo y los cuatro módulos del navegador. Debe mostrar la traducción del pasaje, 175 subunidades, 66 evidencias, 67 vínculos, 75 manifestaciones y un grafo de 2561 nodos y 6813 aristas. Conservá la revisión simulada para compararla con la activa. Si hay un error, detenete y guardá la salida.

## Aplicación y control

1. Cerrá el servidor Node de Ágora y dejá MariaDB funcionando. Evitá editar el proyecto durante la migración.
2. Ejecutá `node m23f/migracion.mjs --aplicar`. Se crea y valida un respaldo privado en `~/.agora/respaldos`. En Windows corresponde a la carpeta de tu usuario. Conservalo para las verificaciones y la reversión.
3. Ejecutá de nuevo `node m23f/migracion.mjs --check`. La revisión activa debe coincidir con la simulada.
4. Reiniciá el servidor habitual y ejecutá `node m23f/migracion.mjs --app`. El control compara los recursos HTTP locales con la revisión activa y reconstruye el grafo y los datos de Árboles.
5. Recargá el navegador. En Árboles, buscá ἀγαπᾶται y αἱρούμεθα en el buscador de Conceptos. Abrí las ocurrencias y seguí «Leer» hasta los §§12 y 23. En el núcleo n06, «Ver detalle» muestra la pregunta de investigación. «Mini-enigma» incluye una orientación y la respuesta.

## Alcance editorial

Se conserva el griego de I.5, 1096a5–10. El castellano distingue «es evidente» (δῆλον) de «parece» (φαίνεται). Los corchetes de «[el fin que buscamos]» identifican el suplemento editorial. La variante de 1096a9 queda en la nota de traducción. El cierre es «Dejemos, pues, estas cuestiones».

Las dos nuevas evidencias se agregan al final de n06. Las tres primeras conservan su posición en I.7. Se distinguen apreciar y elegir mediante dos lexemas, cuatro ocurrencias y cuatro proposiciones. La relación entre ambos pasajes queda abierta a investigación. El mini-enigma se puede responder desde I.7 §23.

La aplicación modifica filas de documentos, subunidades, subunidad_relaciones, evidencias y nucleo_evidencia. Conserva el esquema. Ajusta semanticContract.js, semanticNuclei.js, argumentTreeData.js y argumentTreeView.js en public/js/lab. El instalador comprueba las versiones de los archivos y admite LF y CRLF.

## Reversión

Con el servidor Node detenido y MariaDB disponible, ejecutá `node m23f/migracion.mjs --revertir`. El comando comprueba el respaldo, restaura las filas y los cuatro módulos, y se detiene ante una revisión posterior. Reiniciá la app y ejecutá `node m23e/migracion.mjs --app` para confirmar la vuelta a M2.3e.

Ante una interrupción mantené la app detenida, conservá el respaldo y ejecutá primero `node m23f/migracion.mjs --check`. Si la revisión o los archivos resultan inesperados, guardá la salida antes de continuar.

## Corrección M2.3f.1 del comprobador

Si M2.3f se detuvo en la simulación con el aviso sobre αἱρούμεθα, reemplazá la carpeta m23f por la incluida en esta entrega. Repetí únicamente el primer paso. El número de la migración sigue siendo M2.3f.

La validación distingue el extracto de la evidencia y la cláusula que contiene la forma verbal. Usa la normalización del lector para localizar ambos fragmentos, comprueba que se superpongan y verifica la forma griega con sus acentos en la cláusula. El contexto de cada ocurrencia se extrae del texto activo. Las evidencias existentes se conservan.

La prueba independiente `node m23f/prueba-formas.mjs` usa ejemplos locales sin abrir MariaDB.
