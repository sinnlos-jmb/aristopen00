# Ágora · M2.3k · Los muchos y el placer

EN I.5 §10, 1095b14–22. Requiere M2.3j verificada, revisión lógica `80d20c1be5a352f8d5dda44c642e791b53ca284d2249a981115218f907dcadd6`.

Extraé la carpeta `m23k` en la raíz de aristopen, junto a `m23j`. Conservá las entregas anteriores y usá la misma configuración de MariaDB y Node. La extracción solo agrega la carpeta del incremento.

## Primer paso

Con MariaDB disponible, desde la raíz del proyecto ejecutá

```sh
node m23k/migracion.mjs --check
```

La transacción es de solo lectura. El programa proyecta los cambios en memoria, valida las anclas del lector y muestra el §10 completo, las cinco preguntas, la nota nuestra y la revisión simulada. Si aparece «DETENIDA», guardá la salida y revisá la causa antes de aplicar.

| Control | M2.3j | M2.3k prevista |
|---|---:|---:|
| Subunidades bilingües | 175 | 175 |
| Núcleos | 17 | 17 |
| Evidencias | 73 | 73 |
| Vínculos de núcleos con evidencias | 74 | 74 |
| Manifestaciones | 75 | 75 |
| Nodos | 2630 | 2663 |
| Aristas | 7074 | 7181 |

## Aplicación y comprobación

1. Con la simulación correcta, detené el servidor Node de Ágora y dejá MariaDB en funcionamiento. Evitá editar los archivos y los datos durante la operación.
2. Ejecutá `node m23k/migracion.mjs --aplicar`. El programa crea y valida un respaldo privado en `~/.agora/respaldos`. Conservalo para comprobar la revisión y poder revertirla.
3. Ejecutá `node m23k/migracion.mjs --check`. La revisión activa debe coincidir exactamente con la simulada.
4. Reiniciá el servidor y ejecutá `node m23k/migracion.mjs --app`. Esperá «M2.3k VERIFICADA». Esta prueba compara la revisión, los datos del lector, el catálogo, Playground y la proyección de Árboles servidos por la app. Recargá la pestaña del navegador.

## Qué revisar

En I.5 §10, «la gente más vulgar» recupera el superlativo φορτικώτατοι. Los tres modos de vida concuerdan en masculino. Se distingue amar una vida de elegirla. La traducción conserva el matiz de φαίνονται y sigue la lectura de Terence Irwin en «pero hay una razón en su favor». «Merece consideración» permanece como alternativa en estudio. El §12 conserva la solución de M2.3f para ταῦτα.

En **Árboles → Ejes transversales → Formación humana** se agregan cinco preguntas. En «Una razón en favor de la mayoría», abrí «Ver detalle» para leer la nota nuestra sobre la educación desde la niñez y la prevención de males políticos. En «Capacidad racional y excelencia» se conectan la habilidad para elegir medios eficaces, el fin de la acción y la educación del deseo.

En el §10 podés abrir τυγχάνειν λόγου. El análisis distingue el sujeto de τυγχάνουσι, los muchos, del sujeto de ὁμοιοπαθεῖν, muchos de quienes ejercen el poder. En Playground, las aristas SUJETO y PREDICADO siguen la construcción griega. Las seis proposiciones son formulaciones editoriales. La arista EXPLICA va desde el motivo hasta lo que explica.

## Referencias para retomar

- Terence Irwin, traducción de Nicomachean Ethics, 2.ª ed., I.5. La formulación castellana es propia.
- EN II.1, 1103b23–25, sobre la habituación desde la niñez.
- EN VI.5, 1140b11–20, sobre los juicios prácticos y el ejemplo geométrico. La suma aritmética es una ilustración nuestra.
- EN VI.9, 1142b, y VI.12, 1144a23–36, sobre el cálculo de los medios y los principios de la acción.
- Política V.8, como comparación para la hipótesis sobre la conservación de los regímenes.

## Reversión

Con el servidor detenido ejecutá `node m23k/migracion.mjs --revertir`. Reiniciá el servidor y comprobá el regreso con `node m23j/migracion.mjs --app`. Ante una interrupción mantené el servidor detenido y ejecutá primero la comprobación de solo lectura de M2.3k. Se rechazan revisiones posteriores y archivos locales incompatibles.

La migración escribe en documentos y subunidades sin cambiar el esquema. Ajusta public/js/lab/argumentTreeData.js, public/js/lab/argumentTreeView.js y src/labo/edicion-m1.js. El servidor recalcula las posiciones de lectura del §10.

## Pruebas de preparación

Se comprobaron las anclas y notas del volcado histórico, el lector, la diferencia en un grafo reconstruido parcialmente, los enlaces de Árboles, la aplicación y reversión de las escrituras en SQLite temporal, la protección de cambios locales y los finales de línea de Windows. La revisión de destino y los totales integrales se calculan en la instalación local.
