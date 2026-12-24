# Ágora · M2.3s · Juzgar bien y el peso de los principios

Este incremento parte de M2.3r aplicada, revisión `e4723cc2ce6c2302685321d762525dbdb8e564ea92e031c3fc7ddbaab36999e6`. Extraé la carpeta `m23s` en la raíz de aristopen, al lado de `m23r`. Conservá los incrementos anteriores y la configuración de Node y MariaDB que usaste para M2.3r.

## Primera comprobación

Con MariaDB en funcionamiento, desde la raíz del proyecto ejecutá

```sh
node m23s/migracion.mjs --check
```

Esta simulación es de solo lectura. Esperá «Comprobación correcta» y anotá la revisión simulada. Si se detiene, conservá la salida y revisá el motivo antes de aplicar.

## Aplicación

Detené el servidor Node. Mantené MariaDB en funcionamiento y evitá ediciones simultáneas. Ejecutá en orden

```sh
node m23s/migracion.mjs --aplicar
node m23s/migracion.mjs --check
```

La aplicación guarda y valida un respaldo privado en `~/.agora/respaldos`. Conservá ese respaldo. La revisión activa debe coincidir con la simulada. Reiniciá el servidor de la app y ejecutá

```sh
node m23s/migracion.mjs --app
```

Esperá «M2.3s VERIFICADA» y recargá la página. Se esperan 175 subunidades, 17 núcleos, 86 evidencias, 87 vínculos con núcleos y 77 manifestaciones. El grafo previsto tiene 2948 nodos y 8391 aristas.

## Recorrido de lectura

1. En **Caminos del argumento**, abrí **El peso de los principios**. Compará «gran peso para la vida» de §3 con «gran peso para lo que sigue» de §29. En «Ver detalle» aparecen las dos construcciones griegas. Seguí el enlace a §45 para examinar en qué sentido la felicidad es principio. La analogía permanece abierta.
2. En **Formación humana**, abrí **Carácter y conocimiento del bien**. «Ver detalle» conserva la hipótesis general en voz nuestra. **Obrar bien y juzgar bien** enlaza las dos construcciones de §§7 y 33 con la formación del oyente y la actividad del hombre ejemplar.
3. En **Felicidad y tiempo**, abrí **El peso de la fortuna**. §40 amplía la glosa de «no inclinan la balanza de la vida». §43 conserva «cierto peso e influencia en la vida». La nota y el léxico recogen «cierta gravedad y peso para la vida» como alternativa. **Pequeñas acciones y una vida entera** remite al Libro II como propuesta de investigación.

Los ocho interrogantes siguen abiertos. Hay tres en Caminos del argumento, tres en Formación humana y dos en Felicidad y tiempo. Se destacan las preguntas sobre los principios, el carácter y la reiteración de pequeñas acciones.

## Alcance editorial y técnico

El griego se conserva íntegro. Los cambios del castellano se limitan a §7 («juzga bien» con la glosa completa), §28 («desarrollar y precisar lo que está bien esbozado»), §29 («definirlos bien» y «gran peso») y §40 (glosa ampliada). §27 mantiene «bien y noblemente». Se incorporan cinco notas de lectura y traducción.

Se incorporan tres lexemas y cuatro sintagmas. Las quince ocurrencias comprenden diez de καλῶς, cuatro de ῥοπή y una de βρῖθος. Las comparaciones con κάλλιον y κάλλιστα quedan fuera del cómputo de καλῶς. Se reutilizan el sintagma y la evidencia de §9. Las evidencias nuevas de §29 y §40 se añaden al final de n13 y n08, respectivamente.

La migración actualiza documentos editoriales, anclas e introducciones de subunidades, evidencias y vínculos. Conserva el esquema. Verifica y actualiza `public/js/lab/argumentTreeData.js`, `public/js/lab/argumentTreeView.js` y `src/labo/edicion-m1.js`. Las modificaciones locales incompatibles detienen la operación.

## Reversión

Con el servidor detenido, antes de nuevas ediciones y conservando el respaldo, ejecutá

```sh
node m23s/migracion.mjs --revertir
```

Reiniciá el servidor y ejecutá `node m23r/migracion.mjs --app`. Ante una interrupción, comprobá primero el estado con `node m23s/migracion.mjs --check`.

## Pruebas del paquete

Se cotejaron los tres archivos de destino con la rama updating. En una reconstrucción parcial se comprobaron los 52 párrafos, las 175 subunidades bilingües, el contrato semántico, las 86 evidencias y sus 87 vínculos, la variación del grafo y la navegación simulada. Se ensayaron la escritura y reversión con claves externas en SQLite temporal, el respaldo, los finales de línea de Windows y la recuperación de un fallo parcial al instalar archivos. La comprobación de la edición completa, las 77 manifestaciones y la revisión efectiva de MariaDB corresponde a la instalación local.
