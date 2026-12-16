# Ágora — 22.7b.3a-r2 · Léxico, sintagmas y proposiciones

## Base y alcance

**Sustituye íntegramente 22.7b.3a** (descartado antes de instalar). No aplicar el ZIP ni el parche anterior. Base comprobada: `updating`, commit `b16ef0f1557d3d9d67c1b523147d9826930ada01`, repositorio `sinnlos-jmb/aristopen00`.

Piloto editorial de solo lectura, EN I.7, unidad `ergon`, referencia `n02`. No sustituye el catálogo semántico, ni añade tablas, ni cambia tags, huellas, APIs, modelos o registros de MariaDB. No promueve proposiciones al catálogo confirmado. No instala un analizador automático ni amplía todavía la gramática de Cypher. No se han hecho cambios en GitHub. La revisión integral del Lab permanece diferida hasta antes del tagueo del Libro II.

## 1. Decisión arquitectónica

Las cuatro familias siguen vigentes. Los momentos conservan su función de articulación documental (`articulacion.momentos`, identidad local a la unidad). Se agrega una dimensión lingüística vinculada a las familias conceptual y relacional, sin identificar palabras con conceptos:

- **Lexema**: identidad del lema por idioma, categoría y, cuando haga falta, homonimia. Se proponen códigos legibles, tratados como identificadores estables del piloto, no construidos dinámicamente a partir de etiquetas. `lex.es.*` y `lex.grc.*` (ISO 639-3 para griego antiguo). Se reutilizan en proposiciones distintas.
- **Ocurrencia**: aparición concreta en una formulación reconstruida, con identidad `oc.*`, `lexemaId`, forma y rasgos gramaticales consignados. La ocurrencia castellana no equivale a un token del original griego. No se comparten ocurrencias entre árboles: lo compartido es el lema.
- **Sintagma**: `sint.*`, tipo, componentes ordenados con `rol`, `tipo` y `refId`. Un componente remite a una ocurrencia u otro sintagma. Los roles y tipos son vocabularios controlados del piloto, extensibles con curaduría. Se comprueban referencias, categorías de los núcleos, pertenencia, unicidad y ausencia de ciclos.
- **Proposición**: `prop.ergon.p01` a `p03`, formulación legible y `forma` con `sujetoId`, `predicadoId`, `orden`, `modalidad`, `polaridad`, `alcance`. El atributo, los auxiliares, modificadores, clíticos y complementos quedan dentro del predicado o del sintagma que los rige. La formulación se comprueba contra la realización de su árbol. El alcance y los límites editoriales son notas explícitas, no fórmulas lógicas ejecutables.
- **Alineaciones**: relación editorial contextual entre una ocurrencia castellana y un lema griego con forma griega comprobada en la evidencia indicada. Opcionalmente se remite a una manifestación existente de n02. No se declara equivalencia general entre lemas ni entre conceptos; no se crean nuevas manifestaciones canónicas. El vínculo con `n02/ejercicio` en p03 es reutilización contextual, no nueva ocurrencia documental.
- **Núcleo**: en 22.7b.3b se organizarán las proposiciones mediante roles locales y nexos argumentativos o explicativos. No se implementan aquí inferencias nuevas. Ser premisa o conclusión no será propiedad intrínseca de la proposición.

## 2. Contenido

28 lemas (23 es, 5 grc), 35 ocurrencias castellanas, 25 sintagmas/grupos, 3 proposiciones, 8 alineaciones griegas. La morfología consignada es parcial. La sintaxis griega completa y la tokenización documental se dejan para un incremento posterior. La relativa «lo que tiene razón» se analiza provisionalmente como relativa semilibre. No se afirma que esta sea la única gramática posible.

| Proposición | Modalidad | Apoyo | Momento |
|---|---|---|---|
| p01 · Resta cierta vida práctica de lo que tiene razón. | determinación contextual (tras descartar lo común, indicado en alcance) | 1098a3–5, §26, contexto adicional | II |
| p02 · La vida de lo que tiene razón debe tomarse en ejercicio. | determinación metodológica | 1098a5–7, §26, evidencia 0 de n02 | II |
| p03 · La función humana es actividad del alma según razón o no sin razón. | contenido de antecedente condicional, no afirmado autónomamente | 1098a7–8, §27, evidencia 1 de n02; marcador εἰ δ᾽ ἐστὶν | III |

Las formulaciones son nuestras, no citas literales. El visor antepone «Si» y muestra el antecedente como abierto. En p03 el sujeto nominal contiene determinante, núcleo y modificador. El predicado verbal contiene `ser` (forma «es») y el atributo nominal con núcleo `actividad`. En el complemento del nombre `del alma` se preservan las ocurrencias `de`, `el` (artículo femenino ante /a/ tónica), `alma`, con contracción `de_el`. En p02 el clítico se concatena al infinitivo `tomar`. La coordinación «según razón o no sin razón» preserva dos alternativas y un nodo de negación con alcance local `sin razón`; no se fija si la disyunción es inclusiva/exclusiva ni se infiere equivalencia lógica con otra expresión. La polaridad global del antecedente sigue siendo afirmativa.

### Consulta local

Laboratorio → Investigación y diálogo → Léxico y proposiciones · función humana (`/#/lab/proposiciones-ergon`). Árboles sintácticos desplegables, etiquetas de función y códigos, botón por forma que selecciona su lema. Se puede filtrar por cualquier aparición/alineación griega, núcleo del sujeto, verbo principal o núcleo del atributo. Ejemplos:

- `lex.es.vida`: p01 y p02.
- `lex.es.funcion` como núcleo del sujeto: p03.
- `lex.es.ser` como verbo principal: p03.
- `lex.es.actividad` como núcleo del atributo: p03.
- `lex.grc.energeia` (cualquier alineación): p02 y p03.
- `lex.es.razon`: p01, p02 y p03; aparecen dos ocurrencias en p03, no dos proposiciones.

La vista recupera el texto bilingüe mediante `/api/labo/lectura`, usa `buildTagTrees`, `inspectNuclei`, `inspectSemanticContract`, `inspectHorizons`, `inspectProposedSenses`, `semanticHashStatus`, `buildLibrary` y `passageText`. Bloquea la presentación ante incompatibilidad de revisión, huella, referencias, anclas, momentos o contrato. No modifica ni guarda nada. Al desmontar cancela la carga y descarta resultados tardíos. Se mantiene el diseño normal del Lab.

## 3. Bibliografía pendiente para la ficha comparativa

Registros bibliográficos locales, no interpretaciones reconstruidas ni citas de los autores:

- Alfonso Gómez-Lobo, *The Ergon Inference*, Phronesis 34 (1989), 170–184. https://www.jstor.org/stable/4182329
- Alfonso Gómez-Lobo, *La fundamentación de la ética aristotélica*, Anuario Filosófico 32 (1999), 17–37 (republicación de un trabajo de 1991). https://doi.org/10.15581/009.32.29593
- Deborah Achtenberg, *The Role of the Ergon Argument in Aristotle’s Nicomachean Ethics*, Ancient Philosophy 9 (1989), 37–47. https://www.academia.edu/4425666/The_Role_of_the_Ergon_Argument_in_Aristotles_Nicomachean_Ethics_1989

Aparecen con estado `pendiente_reconstruccion`. La lectura de los artículos y la reconstrucción de sus argumentos se reservan para 22.7b.3b, antes de atribuir tesis o establecer nexos. La ficha comparativa queda para 22.7b.3c.

## 4. Instalación

Descomprimir **agora-lexico-proposiciones-22.7b.3a-r2.zip** en la raíz del repositorio. Desde la raíz, con Node y Git:

```bash
node agora-lexico-proposiciones-22.7b.3a-r2/instalar-22.7b.3a-r2.mjs
```

El instalador comprueba los hashes Git de los dos archivos base, normalizando CRLF solo si recupera el hash original; comprueba las tres sustituciones secuenciales, rechaza nuevos archivos ya existentes, verifica JSON y sintaxis, ejecuta las 22 pruebas y una comprobación de navegación en un directorio temporal. Genera el parche únicamente si todos los controles pasan, sin modificar archivos de la app. `files/package.json` es un apoyo para ejecutar pruebas aisladas; no se instala ni reemplaza el `package.json` del proyecto.

```bash
git apply --check agora-lexico-proposiciones-22.7b.3a-r2.patch
git apply agora-lexico-proposiciones-22.7b.3a-r2.patch
node --test public/scripts/check-proposition-pilot.mjs public/scripts/check-lab-unification.mjs
```

Archivos nuevos (5):

- `public/lab/proposiciones-ergon-piloto.json` (esquema `agora.proposiciones.piloto.v2`)
- `public/js/lab/propositionGrammar.js`
- `public/js/lab/propositionPilot.js`
- `public/js/views/labPropositionView.js`
- `public/scripts/check-proposition-pilot.mjs`

Modificados (2): `public/js/lab/labCatalogGroups.js`, `public/js/views/lab.js`. No tocar `router.js`.

## 5. Validaciones y límites

22/22 pruebas Node 22.16.0 con fixture sintética, incluida recuperación por IDs, composición, contracciones, ciclos, modalidad, alcance local de negación, referencias y controles documentales. Ejecutadas también después de generar y aplicar el parche en un repositorio de prueba con archivos sintéticos y hashes adaptados **solo en la copia del instalador usada para esa prueba**. El instalador distribuido conserva los hashes Git reales. Se confirmó el rechazo de la base sintética por el instalador distribuido. Las tres anclas de edición se comprobaron secuencialmente contra el código original recuperado del commit; se comprobó que `main.js` registra las rutas de `EXPERIMENTS`. Se comprobó el texto exportado `EN_libro1_v8-activo-mariadb.txt`: 4 anclas de pasaje/condición y 8 formas griegas presentes en su ancla y párrafo. Correspondencia II, II, III contrastada con el inventario `public/scripts/fixtures/n1u2-unidades.json`. No se presenta el inventario como lectura en vivo de MariaDB.

Bloqueo: la clonación Git desde el contenedor falla por DNS. No se ejecutó el instalador sobre el repositorio íntegro real, ni se validaron los recortes de la API real, ni el navegador/Playwright. La validación de anclas no certifica automáticamente la corrección filosófica, morfológica o sintáctica. Los roles del piloto y los lemas son una propuesta editorial, no un léxico publicado. No se implementó todavía el análisis de homónimos completo, la gramática griega, la ficha comparativa ni Cypher.

### Comprobación local

1. Entrar a la nueva ruta y comprobar revisión activa, tres proposiciones y momentos I–IV.
2. Desplegar el sujeto de p03 y el predicado/atributo; comprobar `del alma` y `no sin razón`.
3. Consultar los cinco ejemplos por lema; seleccionar una ocurrencia desde el árbol.
4. Abrir las evidencias bilingües; verificar que p01 es contextual, p02/p03 remiten a n02 y se conserva el condicional.
5. Abrir bibliografía; verificar que las reconstrucciones están pendientes.
6. Salir durante carga; comprobar que no aparece un error tardío en la vista siguiente. Confirmar las regresiones de `check-lab-unification`.

Próximo: 22.7b.3b argumentos y explicaciones (estructura de roles locales, justificaciones, condiciones y procedencia de los nexos; reconstrucciones de comentaristas). Luego 22.7b.3c fichas, examinación y horizonte, 22.7b.4 Cypher, 22.7c–d memoria/modelos, retagueo selectivo I, repaso integral Lab, tagueo II.
