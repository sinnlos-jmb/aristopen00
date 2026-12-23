# Ágora · M2.3c.2 · ψυχή y n17

## Paso 1 · Simulación

Extraé el contenido del ZIP en la raíz de aristopen. Deben quedar juntos m23c.mjs, m23c2.mjs y la carpeta m23c2. Conservá todas las migraciones previas y la configuración actual. El proyecto debe tener ya aplicada M2.3c.1. Usá Node con registerHooks, por ejemplo tu versión 26.

Desde la raíz ejecutá únicamente `node m23c2.mjs --check`. Sin opción también se ejecuta esta comprobación. Usa una transacción de lectura y simula los cambios de código en memoria. No instala archivos ni escribe un respaldo.

El resultado esperado termina con «M2.3c.2 COMPATIBLE · simulación correcta» y «Solo lectura. Sin modificaciones.». Si se detiene, conservá la salida para revisarla antes de avanzar.

## Qué incluye

- 16 manifestaciones explícitas de ψυχή. Se sustituyen nueve borradores de Árboles y se agregan siete casos. I.6 §19 sigue reservado. S1 reúne seis usos, S2 tres, S3 uno y S4 cuatro. Los dos usos metodológicos de §47 quedan abiertos.
- n17, el político y el conocimiento del alma. Sus cinco citas documentan la tarea del político, la virtud humana y el alcance de la investigación. La premisa de 1102a7-12 se incorpora sin atribuirle una aparición de ψυχή. La relación interna usa el tipo ya existente regula_precision.
- Los cinco vínculos entre unidades mantienen la referencia a la unidad del texto. La cita 1099b25-27 se guarda una sola vez y se presenta en los contextos de n04 y n10. Por eso hay 64 evidencias distintas y 65 vínculos.
- Revisión del castellano y de las anclas en §§31, 36, 47, 49 y 50. En §36 se toca únicamente 1099b25-27. El griego y el pasaje entre corchetes de §27 se conservan. Queda pendiente ὡς οἷόν τε κάλλιστα ἔχειν.
- Tagueo de pasajes, notas con voz propia, tres FAQ vinculadas a n17 y corrección del destino de ὁρμή. Las propuestas léxicas no crean un diccionario ni tablas adicionales.

## Pasos posteriores a la revisión del resultado

2. Con la app detenida y sin otras ediciones, ejecutar `node m23c2.mjs --aplicar`. Se guarda un respaldo privado en la carpeta .agora/respaldos del usuario y se verifica la reconstrucción dentro de la transacción. Conservar ese archivo fuera del repositorio. Repetir `node m23c2.mjs --check` para leer la edición aplicada.
3. Reiniciar la app de la forma habitual, recargar sin caché y ejecutar `node m23c2/verificar-app.mjs`. Comprueba los recursos HTTP locales, el lector, los vínculos, Árboles y Playground. Para una revisión visual, abrir Alma, sus sentidos y las dos manifestaciones abiertas. Comprobar el doble clic en §47 y §50 y las cinco evidencias de n17.

El instalador reconoce las versiones originales de src/labo/edicion-m1.js y, dentro de public/js/lab, semanticContract.js, semanticNuclei.js, freeGraph.js y ergonQueryGraph.js. Ante una edición local distinta se detiene. El ZIP no reemplaza esos archivos al extraerlo. Los cambios se instalan en el paso 2. No se modifica el HTML autónomo ni se crean tablas.

## Reversión

Si fuera necesario volver a M2.3c.1 antes de cualquier edición posterior, detener la app y ejecutar `node m23c2.mjs --revertir` desde la misma ruta y con el mismo usuario. Verificar luego con `node m23c.mjs --check`. La reversión necesita el respaldo privado. Restaura los registros y archivos de esta edición. No sustituye un respaldo general de MariaDB.

Si se corta la conexión durante la confirmación, mantener la app detenida y comprobar primero con --check. No borrar el respaldo. Si los archivos quedaron instalados y la base sigue en M2.3c.1, la reversión puede restaurar los archivos sin modificar los datos.

## Pruebas de preparación

Se utilizó una reproducción local de M2.3c.1 con SQLite, una adaptación de la interfaz de MariaDB y un servidor HTTP local de prueba. Se ensayaron la simulación, la escritura, la segunda comprobación, la repetición de la aplicación, la reversión y el fallo durante la transacción. El motor MariaDB y el servidor del equipo del usuario se comprueban en los pasos anteriores.
