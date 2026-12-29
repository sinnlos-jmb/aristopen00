# Ágora · Diccionario de relaciones · M2.7a.3

## Criterios de lectura y propuesta para el Libro II

1. Escribí una oración que se pueda leer de izquierda a derecha. Identificá quién se relaciona con quién y en qué sentido. Leela después desde el destino conservando la misma afirmación.
2. Conservá el código estable para Cypher. Elegí el verbo visible según el tipo de vínculo, sus extremos y su rol. La lectura inversa describe la misma arista.
3. Distinguí la ubicación textual, la composición de una ficha, el orden pedagógico y la justificación de una tesis. Que una ficha recurra a un núcleo deja abierta la cuestión de qué proposiciones justifican su interpretación.
4. Registrá en la relación el papel que una proposición cumple en cada articulación. Para reconstruir una inferencia, precisá las entradas, el nexo, la salida y la justificación. Indicá lo que aún requiere examen.
5. Documentá la voz, el estado y el respaldo del vínculo cuando los conozcas. La voz de una proposición y la de quien reconstruye el argumento pueden diferir. La falta de atribución se conserva como tal.
6. Probá la lectura en un segundo caso. Si la oración cambia de sentido, revisá el rol y los extremos antes de proponer un nuevo código.

## Cómo usar el inventario

Las ocho familias reúnen los 93 códigos del diccionario. El Playground muestra los tipos presentes en la red cargada. Las tablas dan la lectura de base y más abajo se recogen los matices. «Según registro» indica que los extremos se consultan en el caso particular. En los tipos con pares previstos, una combinación inesperada se señala para revisión y permanece visible.

La columna de lectura inversa comienza en el destino. La etiqueta de una arista observada puede ser más precisa que la lectura de base. Por ejemplo, una ficha «recurre a» un núcleo y un paso «desarrolla» un núcleo. La lista de códigos conserva las denominaciones originales.

## Estructura textual

| Código | Origen → destino | Directa | Inversa | Alcance |
|---|---|---|---|---|
| `INCLUYE_LIBRO` | Superunidad → Libro | agrupa | forma parte de | Agrupa este libro dentro de una superunidad. |
| `CONTIENE_MACROUNIDAD` | Libro → Macrounidad | se divide en | es un tramo de | Sitúa un tramo propuesto en el libro. |
| `CONTIENE_UNIDAD` | Macrounidad → Unidad | agrupa | forma parte de | Agrupa una unidad bajo el problema de la macrounidad. |
| `CONTIENE_MOMENTO` | Unidad → Momento | se articula en | es un momento de | Distingue un paso de la investigación dentro de la unidad. |
| `CONTIENE_SUBUNIDAD` | Momento → Subunidad | reúne | forma parte de | Reúne los recortes que desarrollan ese momento. |
| `INCLUYE_PARRAFO` | Según registro | abarca | se lee en | Indica qué párrafos abarca la unidad. |
| `EN_PARRAFO` | Según registro | se lee en | contiene el pasaje | Ubica el recorte en la numeración de la lectura. |
| `LOCALIZADO_EN` | Nucleo → Unidad / Evidencia → Subunidad / Tradicion → Subunidad / Ocurrencia → Subunidad | se ubica en | permite localizar | Indica dónde buscar en el texto la entidad de origen. |
| `CONTIENE_MODULO` | Según registro | se organiza en | es un módulo de | Incorpora un módulo al desarrollo del proemio. |
| `REGISTRA_RELACION` | Según registro | registra | se registra en | Recoge una relación anotada al leer este pasaje. |
| `EXTREMO` | Según registro | vincula a | interviene en | Identifica un concepto que interviene en la relación. El campo de la arista indica su papel. |
| `REMITE_A` | Según registro | remite a | recibe una remisión de | Invita a consultar la referencia de destino. |
| `VINCULO_MAPA` | Según registro | conduce a | es destino de | Permite saltar al lugar indicado en el mapa de lectura. |
| `RELACION_PROEMIO` | Según registro | se enlaza con | se enlaza con | Enlaza dos recortes del proemio según la lectura editorial. |
## Conceptos y usos

| Código | Origen → destino | Directa | Inversa | Alcance |
|---|---|---|---|---|
| `JERARQUIA` | Concepto → Concepto | depende de | agrupa | Va del concepto subordinado a su superior en el árbol. Consultá el campo rel para distinguir los criterios de agrupación. |
| `ARISTA_FUNCIONAL` | Concepto → Concepto | se vincula con | se vincula con | Expresa la función de un concepto respecto de otro. El campo rel precisa el vínculo. |
| `CATEGORIA_EXPLICITA` | Según registro | se clasifica en | clasifica a | Indica la categoría asignada en el árbol. |
| `COMPARTE_ID` | Según registro | comparte ID con | comparte ID con | Vincula entradas de los dos árboles que comparten identificador. Conviene comparar sus sentidos. |
| `REMISION_EDITORIAL` | Según registro | remite a | recibe una remisión de | Señala otra entrada o acepción relacionada por los editores. |
| `TAG_PARRAFO` | Según registro | trata de | se registra en | Identifica un concepto marcado en el párrafo. |
| `TAG_SUBUNIDAD` | Según registro | trata de | se registra en | Identifica un concepto clave del recorte. |
| `TAG_SENTIDO` | Según registro | registra el uso de | se reconoce en | Indica qué acepción se anotó al leer el pasaje. |
| `USA_CLAVE` | Según registro | se lee con | orienta la lectura de | Señala una pista para interpretar la subunidad. |
| `USA_PILAR` | Según registro | recurre a | orienta la lectura de | Relaciona el recorte con una idea que orienta la lectura. |
| `DEFINICION_DE` | Según registro | define | se define mediante | Identifica el concepto definido. |
| `REMITE_A_CONCEPTO` | Según registro | remite a | es objeto de una remisión de | Invita a explorar el concepto relacionado. |
| `REGISTRA_SENTIDO` | Concepto → Sentido | admite el sentido | es una acepción de | Distingue una acepción dentro del concepto. |
| `PROPONE_SENTIDO` | Según registro | tiene en estudio | es un sentido propuesto para | Presenta una acepción aún en estudio. |
| `CONTIENE_MANIFESTACION` | Nucleo → Manifestacion | analiza el uso de | se analiza en | Reúne un uso conceptual que interviene en la formulación del núcleo. |
| `MANIFIESTA` | Manifestacion → Concepto | manifiesta | se manifiesta en | Identifica el concepto que aparece en ese uso. |
| `TIENE_SENTIDO` | Según registro | se entiende como | es la acepción atribuida a | Indica la acepción atribuida a este uso concreto. |
| `RELACION_CONTEXTUAL` | Manifestacion → Manifestacion | se vincula con | se vincula con | Expresa cómo se relacionan dos usos en este argumento. Revisá el tipo y la voz de la arista. |
| `REUTILIZA_MANIFESTACION` | Según registro | retoma el uso de | se retoma en | Recupera un uso ya estudiado en otro análisis. |
## Argumentación

| Código | Origen → destino | Directa | Inversa | Alcance |
|---|---|---|---|---|
| `FUNDAMENTADO_EN` | Nucleo → Evidencia / Manifestacion → Evidencia / Ocurrencia → Evidencia / Proposicion → Evidencia / Proposicion → Ocurrencia | se funda en | fundamenta | Ofrece un apoyo para examinar lo afirmado. Evaluá si la evidencia lo justifica. |
| `ANCLADA_EN` | Según registro | se ancla en | da anclaje a | Permite cotejar la evidencia con el párrafo original. |
| `CONTINUA_CON` | Nucleo → Nucleo | continúa en | da continuidad a | Propone seguir la investigación en otro núcleo. |
| `REMITE_A_NUCLEO` | Ficha → Nucleo / Paso → Nucleo / FAQ → Nucleo / Interrogante → Nucleo | remite a | recibe una remisión de | Señala el núcleo que conviene examinar para entender el punto de partida. |
| `REMITE_A_PROPOSICION` | Según registro | remite a | es el enunciado al que remite | Identifica un enunciado relevante para esta lectura. |
| `USA_ARTICULACION` | Ficha → Articulacion | se articula mediante | organiza el argumento de | Adopta una reconstrucción argumentativa en la ficha. |
| `CONTIENE_PROPOSICION` | Articulacion → Proposicion | incorpora | interviene en | Incorpora un enunciado a esa reconstrucción. |
| `CONTIENE_NEXO` | Articulacion → Nexo | incluye el nexo | es un nexo de | Incluye un paso entre proposiciones de la reconstrucción. |
| `ENTRADA` | Proposicion → Nexo | es entrada de | toma como punto de partida | Indica qué proposición se toma como punto de partida de un nexo. |
| `SALIDA` | Nexo → Proposicion | conduce a | es el término de | Indica qué proposición se obtiene al completar el paso. |
## Léxico y gramática

| Código | Origen → destino | Directa | Inversa | Alcance |
|---|---|---|---|---|
| `SUJETO` | Según registro | tiene por sujeto | es el sujeto de | Identifica aquello de lo que se predica algo. |
| `PREDICADO` | Según registro | tiene por predicado | es el predicado de | Señala lo que se afirma del sujeto. |
| `USA_LEXEMA` | Según registro | emplea | se emplea en | Vincula el análisis con una palabra de su formulación o de su correlato griego. |
| `TIENE_LEXEMA` | Según registro | es una forma de | se realiza en | Permite pasar de una forma concreta a su entrada léxica. |
| `CONTIENE_OCURRENCIA` | Según registro | incluye la forma | se encuentra en | Registra una aparición concreta de la palabra en este contexto. |
| `ALINEADO_CON` | Según registro | corresponde a | se corresponde con | Vincula una forma y su correspondencia en la otra lengua. El contexto determina el alcance de esa equivalencia. |
| `NUCLEO_GRAMATICAL` | Según registro | tiene por núcleo | es el núcleo gramatical de | Indica qué componente organiza el sintagma. |
| `ATRIBUTO` | Según registro | tiene por atributo | es atributo de | Asigna una propiedad mediante una construcción atributiva. |
| `COMPLEMENTO_NOMBRE` | Según registro | se precisa con | es complemento del nombre en | Precisa el significado del sustantivo. |
| `DETERMINANTE` | Según registro | se delimita con | es determinante en | Delimita la referencia del nombre. |
| `MODIFICADOR` | Según registro | se modifica con | modifica a | Precisa o restringe el significado de otro elemento. |
| `TERMINO` | Según registro | tiene por término | es término de | Identifica el término de una construcción. |
| `AUXILIAR` | Según registro | usa el auxiliar | es auxiliar en | Contribuye a formar la expresión verbal. |
| `CLITICO` | Según registro | incluye el clítico | es clítico en | Señala una forma átona ligada a otro elemento. |
| `RELATIVO` | Según registro | usa el relativo | es relativo en | Introduce una construcción de relativo. |
| `COMPLEMENTO_DIRECTO` | Según registro | tiene por objeto | es el objeto directo de | Identifica el objeto directo del verbo. |
| `ALTERNATIVA` | Según registro | ofrece la opción | es una alternativa en | Presenta una opción dentro de una disyunción. |
| `CONECTOR` | Según registro | se enlaza mediante | es conector en | Vincula dos componentes del enunciado. |
| `NEGADOR` | Según registro | se niega mediante | expresa la negación en | Marca aquello que se niega. |
| `ALCANCE` | Según registro | se aplica a | queda bajo el alcance de | Delimita la parte a la que se aplica una expresión. |
## Composición editorial

| Código | Origen → destino | Directa | Inversa | Alcance |
|---|---|---|---|---|
| `SUBFICHA` | Ficha → Ficha | incorpora | forma parte de | La ficha de origen incorpora la de destino. Una misma subficha puede formar parte de varias fichas. |
| `ADAPTA` | Ficha → Ficha | adapta | sirve de base para | La ficha de origen reelabora la de destino para una lectura particular. |
| `RELACION_EDITORIAL` | Ficha → Ficha | dialoga con | dialoga con | Conecta fichas según el recorrido que propone el equipo editorial. La arista conserva los detalles de la relación. |
| `CONTEXTO_EDITORIAL` | Ficha → Macrounidad / Ficha → Unidad | se sitúa en | da contexto a | Sitúa la interpretación en un tramo de la obra. |
| `SE_APOYA_EN` | Según registro | se apoya en | sirve de apoyo a | Indica qué pasaje o material sostiene la lectura propuesta. |
## Fuentes e interpretación

| Código | Origen → destino | Directa | Inversa | Alcance |
|---|---|---|---|---|
| `PROCEDE_DE` | Según registro | procede de | es fuente de | Permite atribuir la formulación o el testimonio a su fuente. |
| `COMENTA` | Según registro | comenta | recibe un comentario de | Añade una interpretación al núcleo de destino. |
| `DOCUMENTA` | Según registro | documenta | se documenta en | Identifica la obra documentada por esta fuente. |
| `REUNE_FUENTE` | Según registro | reúne | se consulta en | Incluye el documento en la biblioteca. |
| `CONTIENE_SECCION` | Según registro | se divide en | es una sección de | Ubica la sección dentro de la fuente. |
| `CONTIENE_COMENTARIO` | Según registro | reúne | se lee en | Ordena un fragmento del comentarista dentro de su sección. |
| `TIENE_MAPA` | Según registro | se explora en | representa la lectura de | Abre una representación de esta lectura. |
| `EN_MAPA` | Según registro | pertenece a | reúne | Ubica el punto dentro del mapa de un intérprete. |
| `DOCUMENTA_LECTURA` | Según registro | se documenta en | documenta la lectura de | Remite al comentario en que se apoya esa interpretación. |
| `RELACION_INTERPRETE` | Según registro | se relaciona con | se relaciona con | Enlaza dos puntos según la lectura de un intérprete. Revisá el rol y la voz. |
## Explicación pedagógica

| Código | Origen → destino | Directa | Inversa | Alcance |
|---|---|---|---|---|
| `EXPLICADA_POR` | FAQ → Ficha | se explica con | ayuda a explicar | La ficha de destino contribuye a responder la pregunta. |
| `RESPONDIDA_POR` | FAQ → Trayecto | se responde con | responde a | Orienta al lector hacia un trayecto publicado para esta pregunta. |
| `PASAJE_FAQ` | Según registro | remite al pasaje | es un pasaje citado en | Indica el pasaje asociado a la pregunta. |
| `FOCO_FAQ` | Según registro | pregunta por | es el foco de | Identifica su concepto central. |
| `REMITE_A_FAQ` | Según registro | remite a | es la pregunta a la que remite | Permite continuar la lectura desde una pregunta frecuente. |
| `CONTIENE_PASO` | Ficha → Paso / Ficha → PasoFicha / Trayecto → PasoTrayecto | se desarrolla en | es un paso de | Incorpora una parte de la explicación. Cuando hay orden, se registra en la arista. |
| `CONTIENE_ETAPA` | Según registro | se desarrolla en | es una etapa de | Ordena el desarrollo de una lectura. |
| `EXAMINA` | Según registro | se evalúa con | evalúa la comprensión de | Propone un ejercicio para comprobar lo comprendido. |
| `TIENE_NOTA` | Según registro | se amplía con | amplía | Añade una aclaración o un punto de vista al recorrido principal. |
| `RECORRE` | Según registro | pasa por | es una etapa de | Señala una parada del itinerario. El campo orden permite reconstruir la secuencia. |
## Investigación y contraste

| Código | Origen → destino | Directa | Inversa | Alcance |
|---|---|---|---|---|
| `ABRE_PREGUNTA` | Según registro | abre la pregunta | surge de | Indica qué investigación queda abierta a partir de esta lectura. |
| `EXPLICA` | Según registro | explica | se explica por | Ofrece una explicación para la entidad de destino. |
| `RETOMA` | Según registro | retoma | se retoma en | Vuelve sobre un planteo anterior para desarrollarlo. |
| `SE_COMPARA_CON` | Según registro | se compara con | se compara con | Invita a contrastar dos formulaciones. |
| `SE_APLICA_A` | Según registro | se aplica a | es un caso de | Aplica el criterio de la evidencia de origen al caso documentado en el destino. |
## Matices por rol o por relación

La vista consulta rol en CONTIENE_PROPOSICION y rel o tipo en las otras tres familias de variantes. Estos matices conservan el código principal. En caso de duda revisá el registro de la arista en la aplicación.

### CONTIENE_PROPOSICION

| Valor | Directa | Inversa |
|---|---|---|
| `contexto` | toma como contexto | da contexto a |
| `determinacion` | se precisa con | precisa un aspecto de |
| `explanandum` | busca explicar | es lo que busca explicar |
| `antecedente` | parte de | es antecedente de |
| `resultado_textual` | recoge como resultado | es el resultado textual de |
| `base_inductiva` | toma como caso | sirve de base inductiva a |
| `generalizacion` | generaliza en | es una generalización de |
| `premisa` | toma como premisa | es premisa de |
| `conclusion` | concluye con | es conclusión de |

### JERARQUIA

| Valor | Directa | Inversa |
|---|---|---|
| `agrupacion` | se agrupa en | agrupa |
| `especie` | es especie de | es género de |
| `parte` | es parte de | incluye como parte |

### RELACION_CONTEXTUAL

| Valor | Directa | Inversa |
|---|---|---|
| `es_fin_en_contexto` | cuenta aquí como | es el papel que cumple |
| `se_determina_por` | se determina por | determina |
| `se_cualifica_por` | se cualifica por | cualifica |
| `perfecciona` | perfecciona | se perfecciona por |
| `requiere` | requiere | es requisito de |
| `contrasta_con` | contrasta con | contrasta con |
| `se_elige_tambien_por` | se elige también por | es también motivo para elegir |
| `se_caracteriza_como` | se caracteriza como | caracteriza a |
| `miembro_de_division` | es una clase de | comprende como clase |
| `rige` | rige | se rige por |
| `no_determina_por_si_sola` | por sí sola no fija | no se determina sólo por |
| `via_de_adquisicion` | es una vía hacia | puede adquirirse mediante |
| `regula_precision` | limita la precisión de | ajusta su precisión a |
| `procura_mostrar` | procura mostrar | es lo que procura mostrar |
| `determina_en_contexto` | determina aquí | se determina aquí por |
| `modo_de_participacion` | participa de | admite la participación de |
| `se_orienta_desde_o_hacia` | parte de o va hacia | es origen o término de |
| `es_en_contexto` | cuenta aquí como | es el papel de |
| `se_distingue_de` | se distingue de | se distingue de |
| `orienta` | orienta | recibe orientación de |
| `se_caracteriza` | se caracteriza como | caracteriza a |
| `abarca` | abarca | queda comprendido en |
| `se_caracteriza_en_escala_publica` | en la ciudad se llama | califica en la esfera pública a |
| `mediacion_expresiva` | puede persuadir a | puede dejarse persuadir por |

### ARISTA_FUNCIONAL

| Valor | Directa | Inversa |
|---|---|---|
| `impulso` | impulsa | recibe impulso de |
| `fin_potencial` | abre la posibilidad de | es posibilidad abierta por |
| `actualiza` | se actualiza en | es actualización de |
| `genera` | genera | tiene su origen en |
| `uso` | se ejerce en | es ejercicio de |
| `atraccion` | se orienta hacia | atrae a |
| `fin` | se vincula por el fin con | se vincula por el fin con |
| `es` | se caracteriza como | caracteriza a |
| `condicion` | es condición de | tiene por condición |
| `tiende` | tiende a | es aquello a lo que tiende |
| `principio` | es principio de | tiene por principio |
| `camino` | es vía hacia | es término del camino de |
| `perfecciona` | perfecciona | alcanza su excelencia mediante |
| `culmina` | culmina en | es culminación de |
| `afin` | es afín a | es afín a |
| `subordinado` | se subordina a | dirige a |
| `metodo` | orienta el método de | toma como pauta metodológica |
| `oyente` | escucha el estudio de | se dirige a |
| `influye` | influye en | recibe la influencia de |
| `acompana` | acompaña a | se acompaña de |
| `confirma` | corrobora | recibe corroboración de |
| `al_servicio` | sirve a | cuenta con el servicio de |
| `contraste` | contrasta con | contrasta con |
| `por_naturaleza` | se explica por | explica el carácter natural de |
| `obedece` | obedece a | recibe la obediencia de |
| `reduccion` | pone a prueba | se examina en relación con |
| `esfera` | es ámbito de | se ejerce en el ámbito de |
| `reside` | es sede de | reside en |
| `determina` | determina | se determina por |
| `vacia` | vuelve vano | pierde eficacia por |
| `ordena` | ordena | recibe su orden de |
| `lleva_a` | conduce a | es el término al que conduce |
| `peso` | tiene peso para | recibe la influencia de |
| `realizable` | se realiza en | permite realizar |
| `completa` | completa | se completa con |
| `regula` | regula | se rige por |
| `forma` | forma | se forma mediante |
| `produce` | produce | se produce mediante |
| `pros_hen` | podría converger en | podría dar unidad a |
| `mas_completo` | se compara respecto de | sirve de criterio para comparar |
| `orienta` | orienta | se orienta por |
| `conocimiento` | estudia | es objeto de estudio de |

## Ajustes según los extremos y las marcas del registro

| Caso | Directa | Inversa |
|---|---|---|
| REMITE_A_NUCLEO con antecedente | retoma como antecedente | es antecedente de |
| REMITE_A_NUCLEO desde Ficha | recurre a | se utiliza en |
| REMITE_A_NUCLEO desde Paso | desarrolla | se desarrolla en |
| CONTIENE_PASO desde Trayecto | incluye el paso | integra el trayecto |
| LOCALIZADO_EN desde Nucleo | se estudia en | es el contexto de |
| ENTRADA con apoyo conjunto | contribuye a | requiere como apoyo conjunto |
| SALIDA desde inferencia propuesta | propone inferir | se propone como conclusión de |
| ARISTA_FUNCIONAL con fin desde politike o arete | tiene por fin | es el fin de |
| ARISTA_FUNCIONAL con completa desde morphe | se completa en | es plenitud de |
| RELACION_CONTEXTUAL con modo_de_participacion y origen distinto de deseo | es modo de participar de | admite como modalidad de participación |

Si aparece un código sin definición, se indica «En revisión» y se conserva el registro original. Las lecturas son propuestas editoriales, especialmente las que expresan una relación filosófica. La indicación «podría converger en» mantiene abierta la hipótesis del πρὸς ἕν.
