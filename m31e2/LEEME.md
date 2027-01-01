# Ágora · M3.1e.2 · Léxico bilingüe de EN II.1

Para la rama updating con M3.1d instalada y M3.1e.1 verificada. Conservá las carpetas anteriores. Extraé el ZIP en la raíz de aristopen. Debe aparecer m31e2 junto a src, public y m31e1. La extracción solo crea esta carpeta. Los archivos de instalación se administran desde la consola.

## 1. Control previo

Desde la raíz, con MariaDB iniciada, ejecutá por separado

```sh
node m31e2/migracion.mjs --pruebas
node m31e2/migracion.mjs --check
```

Antes de la primera instalación se esperan 0 de 6 archivos, el léxico pendiente y el cotejo nominal de las 50 preguntas. El primer comando usa la edición real de II.1 con servidor, base e inventario mínimo de I simulados. El segundo compara las revisiones locales, la estructura y los datos históricos. Si se detiene, conservá la salida y frená la secuencia.

## 2. Aplicación

Con el servidor de Ágora detenido y MariaDB en marcha, sin ediciones simultáneas, ejecutá

```sh
node m31e2/migracion.mjs --aplicar
node m31e2/migracion.mjs --check
```

Se esperan 6 de 6 archivos y el léxico registrado. En MariaDB se agrega a documentos la clave biblioteca.EN.2.1.lexico.v1. Se conservan las versiones del texto, la estructura y los argumentos. Se instala un módulo nuevo y se actualizan la consulta del servidor, la proyección conjunta, el visor, el Playground y el contexto del diálogo. Los respaldos se guardan en la carpeta privada .agora del usuario. El control comprueba también las versiones de los archivos que va a modificar.

## 3. Verificación

Reiniciá el servidor habitual. En otra consola ejecutá

```sh
node m31e2/migracion.mjs --app
```

Compara el HTTP y la lectura transaccional, comprueba el 409 de la versión anterior y verifica las preguntas por ID y núcleo. Se esperan 525 ocurrencias, 181 sintagmas y 10410 aristas en el grafo conjunto. El total de nodos depende de cuántos lemas del Libro I se reutilicen. El grafo I conserva 3198 nodos y 9191 aristas. El control reutiliza el inventario M3.1c y las comprobaciones de M3.1e.1 sobre el I histórico. Las migraciones anteriores que fijaban la versión conjunta de M3.1d pueden detenerse tras este cambio. Usá el verificador nuevo.

Con Ctrl+F5 abrí Laboratorio → Árboles y argumentos → II.1 · Explorar los seis núcleos → Léxico. Cada fila resalta su lugar en las dos lenguas. Desde un núcleo, desplegá Léxico del recorte. La consulta conjunta I–II del Playground incluye siete ejemplos léxicos. En la copia autónoma del visor se puede recorrer II.1 sin conectarse a la aplicación.

## Criterios

- Las 81 marcas de borrador daban 84 posiciones. Se cotejaron todas en el léxico publicado, manteniendo intacto el borrador. En S14 se marca la forma completa πολιτείας. La correspondencia castellana «otro» recupera «régimen político».
- Son 138 ocurrencias seleccionadas de 74 lemas, en 25 recortes. Las nueve expresiones del diagnóstico se amplían con τὸ πλεῖον. Las 10 expresiones conservan sus propias anclas y enlazan los componentes seleccionados. Las palabras funcionales que quedan dentro de la expresión pueden carecer de marca individual.
- Cada ancla identifica un intervalo del párrafo, desde cero y con fin excluido en unidades UTF-16. La alineación recoge la traducción contextual, que puede abarcar varias palabras. Una expresión y un componente pueden compartir la misma traducción.
- El grafo enlaza cada ocurrencia con su subunidad y con un lexema griego. Reutiliza el lema del I por igualdad griega en NFC, conserva las diferencias de acentuación y detiene la proyección en caso de ambigüedad. En el buscador se admiten las variantes πράσσω y γίνομαι. Los sentidos, los conceptos estáticos y las funciones requieren revisión propia.
- ἔθος conserva su identidad frente a ἦθος. Se marca τελειόω y se remite a la afinidad con τέλος y τέλειος. La indicación sobre la felicidad en S22 pertenece a la hipótesis de Ágora. La aparición de λόγῳ en una expresión recapitulativa se distingue del problema de la razón en I.13.
- Para la revisión de lemas se consultaron también las entradas [πάμπολυς](https://atlas.perseus.tufts.edu/dictionaries/entry/urn%3Acite2%3Ascaife-viewer%3Adictionaries.v1%3Alsj-n77121/) y [ποιός](https://atlas.perseus.tufts.edu/dictionaries/entry/urn%3Acite2%3Ascaife-viewer%3Adictionaries.v1%3Alsj-n84364/) de LSJ en Scaife ATLAS.

## Los 94 nodos de disposición y habituación

El ámbito reúne 35 nodos léxicos y 59 interrogantes. De los 44 originales, 11 son lexemas, 5 sintagmas, 19 ocurrencias y 9 interrogantes. El inventario posterior suma otros 50 interrogantes. Las cinco evidencias y seis notas de M2.3q tienen comprobaciones independientes.

| Incremento | Interrogantes nuevos en el ámbito |
|---|---:|
| M2.6a | 2 |
| M2.6b | 6 |
| M2.6c | 9 |
| M2.6d | 11 |
| M2.7a.4 | 10 |
| M2.7b.1 | 12 |

La lista de procedencia incluye los identificadores y sus núcleos de origen, extraídos de los seis módulos plan.mjs en la rama updating de sinnlos-jmb/aristopen00. Las preguntas reutilizadas quedan fuera de las altas. El cotejo de la instalación verifica el ámbito, el tipo, los identificadores y los enlaces ABRE_PREGUNTA. Se conserva el trabajo de M2.3q en el Libro I.

## Reversión

Solo si necesitás volver a M3.1d, con el servidor detenido, la misma carpeta del proyecto, el mismo usuario y MariaDB activa, ejecutá `node m31e2/migracion.mjs --revertir`. El comando comprueba las versiones, retira el documento léxico si su contenido coincide exactamente y restaura los archivos anteriores. Reiniciá el servidor después de la operación. La carpeta m31e2, los apuntes de Fedro y los respaldos quedan disponibles.
