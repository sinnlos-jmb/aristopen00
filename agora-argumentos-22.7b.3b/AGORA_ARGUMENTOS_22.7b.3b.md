# Ágora — 22.7b.3b · Argumentos y explicaciones

**Base comprobada:** `sinnlos-jmb/aristopen00`, `updating`, commit `72f67a4bee0619f7b5ef102df7bb58fc465ac43e`.

## Alcance

Proyección editorial de solo lectura. El catálogo 22.7b.3a-r2, sus IDs, la gramática, el tagueo activo, MariaDB y los núcleos n02/n04 permanecen intactos. El catálogo adicional `public/lab/articulaciones-ergon-piloto.json` añade diez proposiciones a las tres existentes, 26 lemas castellanos nuevos (54 lemas en el conjunto bilingüe), 114 ocurrencias y 67 sintagmas adicionales. El análisis gramatical corresponde a paráfrasis castellanas, no es un análisis griego automático. Las cinco articulaciones son propuestas locales y no nuevos núcleos canónicos.

### Distinción de niveles

- La identidad de la proposición es independiente de su rol. El miembro de una articulación contiene `proposicionId` y `rol`.
- Una articulación posee `tipo`, `fuenteId`, `estado`, `alcance`, `limite`, `miembros`, `nexos`. Los nexos contienen `desde` (lista de IDs), `hacia` (un ID), `tipo` y `justificacion`. La inferencia propuesta de Achtenberg contiene las dos premisas conjuntamente. Su representación no es una validación formal de la inferencia. No se infieren verdades por transitividad ni por coincidencia léxica.
- Las explicaciones admiten nexos `contextualiza` y `precisa` (no implican causalidad ni deducción). Las generalizaciones de Gómez-Lobo se distinguen mediante `apoyo_inductivo`. Una reconstrucción abierta no admite nexos inferenciales.
- Las interpretaciones conservan voz y procedencia; compartir lema no implica identidad proposicional ni equivalencia conceptual. Las formulaciones de comentaristas son paráfrasis editoriales nuestras, no citas literales, y sus localizadores son secciones del artículo, no anclas del texto de Aristóteles.

## Cinco articulaciones

| ID | Tipo | Alcance |
|---|---|---|
| `art.ergon.determinacion` | explicación | P01/P02 contextualizan y precisan P03; no deducen su verdad. |
| `art.ergon.abierto` | argumento abierto | P03 y P04 (n04) como extremos; faltan los pasos intermedios 1098a8–16, sin flecha inferencial. |
| `art.gl89.induccion` | argumento | A1 y A2 apoyan respectivamente B1 y B2 según Gómez-Lobo, III. Reconstrucción parcial. |
| `art.ach89.silogismo` | argumento | Premisa general, premisa humana y conclusión del apartado donde Achtenberg presenta el silogismo. |
| `art.ach89.completitud` | explicación | Potencia propia, virtud como primera consumación, felicidad como segunda. |

La nueva proposición `prop.ergon.p04` conserva la formulación editorial ya establecida: «El bien humano es actividad del alma según la virtud completa en una vida entera». Modalidad `consecuente_condicional`, alcance que mantiene la cláusula de pluralidad de virtudes. Se reutilizan por índice las dos evidencias de n04, EN I.7 1098a16–18 y 1098a18–20 (párrafo local 27, momentos III y IV). No se añade una prueba ni se elimina la condición.

## Bibliografía y criterio editorial

Se confirmó acceso al documento de artículos del usuario en Google Drive (lectura de su contenido). Se trabajó directamente con Gómez-Lobo, *The Ergon Inference*, Phronesis 34 (1989), 170–184, sección III, A1–B2, y con Achtenberg, *The Role of the Ergon Argument in Aristotle’s Nicomachean Ethics*, Ancient Philosophy 9 (1989), 37–47, apartado del silogismo y discusión inmediatamente anterior sobre las completitudes. La revisión no es exhaustiva: una segunda petición de extracción sufrió un límite temporal de cuota de Drive. No se incorpora todavía la reconstrucción completa de Gómez-Lobo, ni la comparación con sus otros artículos, ni una exégesis completa de Achtenberg. Se evita incluir el enlace privado de Drive en el código del repositorio público.

Gómez-Lobo distingue descripción de la función y valoración de su ejecución. Achtenberg lee el argumento como aplicación de la tesis general sobre el bien relativo al érgon y relaciona la virtud y la felicidad con grados de consumación de la potencia definitoria. Son reconstrucciones atribuibles a los autores, no proposiciones textuales confirmadas de Aristóteles ni posiciones adoptadas automáticamente por el proyecto.

## Archivos y montaje

Nuevos:
- `public/lab/articulaciones-ergon-piloto.json`
- `public/js/lab/argumentPilot.js`
- `public/js/views/labArgumentView.js`
- `public/scripts/check-argument-pilot.mjs`

Modificados mediante siete sustituciones únicas y secuenciales:
- `public/js/lab/labCatalogGroups.js`
- `public/js/views/lab.js`
- `public/js/views/labPropositionView.js` (exporta su loader y árbol sintáctico, agrega la información documental ya cargada y un acceso a la nueva vista).

No se reescribe el validador gramatical: `buildGrammar` comprueba la unión de ambos catálogos, la unicidad de lemas, ocurrencias y sintagmas y las referencias de las proposiciones. `buildArgumentPilot` comprueba la revisión y huella compartidas, fuente/voz/localizador, roles, extremos de nexos, apoyo conjunto, ausencia de ciclos, y preservación del condicional y las dos anclas de n04. El loader de 3a-r2 sigue verificando la instantánea activa mediante `/api/labo/lectura` y los validadores existentes. Se aprovechan los recortes bilingües de las subunidades. El módulo aborta la carga al desmontarse. No hay escrituras ni LLM.

La vista `/#/lab/argumentos-ergon`, en Investigación y diálogo, permite filtrar articulaciones completas por procedencia y lema, desplegar roles y sintagmas y consultar evidencia textual/localizadores, otros usos y justificaciones. No introduce aún Cytoscape ni Cypher: el grafo desplegable y la integración hermenéutica de la ficha quedan en 22.7b.3c. No se retaguea ni se revisa el estilo del laboratorio en este incremento.

## Instalación desde la raíz del repo

1. Descomprimir `agora-argumentos-22.7b.3b.zip`.
2. `node agora-argumentos-22.7b.3b/instalar-22.7b.3b.mjs`
3. `git apply --check agora-argumentos-22.7b.3b.patch`
4. `git apply agora-argumentos-22.7b.3b.patch`
5. `node --test public/scripts/check-argument-pilot.mjs public/scripts/check-proposition-pilot.mjs public/scripts/check-lab-unification.mjs`

El instalador comprueba diez hashes Git (tres modificados, siete dependencias). Comprueba las siete sustituciones en orden, sin sobreescribir archivos existentes, crea un repositorio temporal, valida sintaxis y JSON, verifica aplicabilidad del parche en tu copia, ejecuta las 34 pruebas del piloto y su regresión y verifica el registro/navegación. Solo escribe el archivo del parche si todo es satisfactorio. No usar `--force` ni sustituir hashes manualmente ante una discrepancia; revisar el commit y el archivo.

## Pruebas realmente realizadas antes de entregar

- 12 pruebas nuevas y 22 de regresión léxica/proposicional: 34/34, Node v22.16.0. Fixture sintética con IDs/anclas reales, no una instantánea integral de MariaDB. Se verificaron los hashes de los cinco archivos previos extraídos del ZIP de 3a-r2 contra GitHub.
- Las siete sustituciones ejecutadas secuencialmente sobre el contenido recuperado de GitHub; dos anclas de n04 localizadas en el párrafo 27 del texto exportado del repositorio.
- Instalador completo probado sobre un repositorio de prueba: se utilizaron los archivos reales de 3a-r2 (sus hashes coinciden) y dobles mínimos para el registro de rutas, navegación, main y catálogo semántico. Solo en la copia de prueba del instalador se ajustaron los hashes de los dobles. El instalador entregado conserva los diez hashes reales del commit. Se generó, comprobó y aplicó el parche de prueba, y se ejecutaron nuevamente las 34 pruebas. No se presenta como ejecución sobre el repo íntegro.
- Validación pendiente: ejecución del instalador sobre el repo real, tests de integración completos, API/MariaDB y browser; las anclas verificadas en el párrafo requieren todavía comprobarse en el recorte de subunidad activo. No se modificó el remoto.

## Protocolo manual

1. Abrir `/#/lab/proposiciones-ergon`. Comprobar las tres proposiciones y su búsqueda por lema. Seguir el enlace a Argumentos y explicaciones.
2. Comprobar las cinco articulaciones. Filtrar por Achtenberg y por `lex.es.funcion`; el silogismo debe conservar ambas premisas aunque solo una coincida con la búsqueda.
3. Desplegar `prop.ach89.menor` en el silogismo y la explicación: una misma identidad, roles premisa y contexto. Explorar los sintagmas y los lemas.
4. En la reconstrucción propia abierta comprobar que P03 es un antecedente y P04 resultado textual condicionado, sin nexo inferencial; abrir los dos recortes de n04 y las referencias a los momentos III y IV.
5. Verificar que los apoyos de Gómez-Lobo apuntan A1→B1 y A2→B2 y no se declaran demostraciones; abrir el localizador bibliográfico.
6. Cambiar de ruta durante la carga; no debe aparecer una vista tardía. Volver a la ficha de educación y a otros instrumentos. Si aparece un bloqueo, informar el texto exacto del error, sin forzar la revisión.

## Horizonte de trabajo

Queda registrada como idea eventual de largo plazo la posible relación del módulo léxico y sintáctico con la gramática generativa de Chomsky y con los problemas del lenguaje del pensamiento de Fodor. No se identifica por anticipado una teoría lingüística con la filosofía de Aristóteles y no constituye una dependencia de esta planificación. Próximo: 22.7b.3c, ficha comparativa del érgon, grafos y examinación; después 22.7b.4 Cypher, interacción con modelos y memoria, retagueo selectivo de Libro I, repaso integral del Lab y Libro II.
