import {lecturas,papeles} from './formacionDeseo.js';
// M2.7a.3. Lecturas editoriales. La inversa no introduce otra arista.
export const dictionary={
 SE_PRECISA_EN:{"family": "Argumentación", "readings": ["se precisa en", "precisa"]},
 DESARROLLADA_EN:{"family": "Argumentación", "readings": ["se desarrolla en", "desarrolla"]},
 MIEMBRO_GRAMATICAL:{"family": "Léxico y gramática", "readings": ["coordina", "forma parte de la coordinación de"]},
 PRONOMBRE:{"family": "Léxico y gramática", "readings": ["se construye con", "es pronombre de"]},
 COMPLEMENTO:{"family": "Léxico y gramática", "readings": ["lleva el complemento", "complementa"]},
 SEGUNDO_MIEMBRO:{"family": "Léxico y gramática", "readings": ["se completa con", "es el segundo miembro de"]},

 INCLUYE_LIBRO:{"family": "Estructura textual", "readings": ["agrupa", "forma parte de"], "pairs": ["Superunidad>Libro"]},
 CONTIENE_MACROUNIDAD:{"family": "Estructura textual", "readings": ["se divide en", "es un tramo de"], "pairs": ["Libro>Macrounidad"]},
 CONTIENE_UNIDAD:{"family": "Estructura textual", "readings": ["agrupa", "forma parte de"], "pairs": ["Macrounidad>Unidad"]},
 CONTIENE_MOMENTO:{"family": "Estructura textual", "readings": ["se articula en", "es un momento de"], "pairs": ["Unidad>Momento"]},
 CONTIENE_SUBUNIDAD:{"family": "Estructura textual", "readings": ["reúne", "forma parte de"], "pairs": ["Momento>Subunidad"]},
 INCLUYE_PARRAFO:{"family": "Estructura textual", "readings": ["abarca", "se lee en"]},
 EN_PARRAFO:{"family": "Estructura textual", "readings": ["se lee en", "contiene el pasaje"]},
 LOCALIZADO_EN:{"family": "Estructura textual", "readings": ["se ubica en", "permite localizar"], "pairs": ["Nucleo>Unidad", "Evidencia>Subunidad", "Tradicion>Subunidad", "Ocurrencia>Subunidad"]},
 CONTIENE_MODULO:{"family": "Estructura textual", "readings": ["se organiza en", "es un módulo de"]},
 REGISTRA_RELACION:{"family": "Estructura textual", "readings": ["registra", "se registra en"]},
 EXTREMO:{"family": "Estructura textual", "readings": ["vincula a", "interviene en"]},
 REMITE_A:{"family": "Estructura textual", "readings": ["remite a", "recibe una remisión de"]},
 VINCULO_MAPA:{"family": "Estructura textual", "readings": ["conduce a", "es destino de"]},
 RELACION_PROEMIO:{"family": "Estructura textual", "readings": ["se enlaza con", "se enlaza con"]},
 JERARQUIA:{"family": "Conceptos y usos", "readings": ["depende de", "agrupa"], "pairs": ["Concepto>Concepto"]},
 ARISTA_FUNCIONAL:{"family": "Conceptos y usos", "readings": ["se vincula con", "se vincula con"], "pairs": ["Concepto>Concepto"]},
 CATEGORIA_EXPLICITA:{"family": "Conceptos y usos", "readings": ["se clasifica en", "clasifica a"]},
 COMPARTE_ID:{"family": "Conceptos y usos", "readings": ["comparte ID con", "comparte ID con"]},
 REMISION_EDITORIAL:{"family": "Conceptos y usos", "readings": ["remite a", "recibe una remisión de"]},
 TAG_PARRAFO:{"family": "Conceptos y usos", "readings": ["trata de", "se registra en"]},
 TAG_SUBUNIDAD:{"family": "Conceptos y usos", "readings": ["trata de", "se registra en"]},
 TAG_SENTIDO:{"family": "Conceptos y usos", "readings": ["registra el uso de", "se reconoce en"]},
 USA_CLAVE:{"family": "Conceptos y usos", "readings": ["se lee con", "orienta la lectura de"]},
 USA_PILAR:{"family": "Conceptos y usos", "readings": ["recurre a", "orienta la lectura de"]},
 DEFINICION_DE:{"family": "Conceptos y usos", "readings": ["define", "se define mediante"]},
 REMITE_A_CONCEPTO:{"family": "Conceptos y usos", "readings": ["remite a", "es objeto de una remisión de"]},
 REGISTRA_SENTIDO:{"family": "Conceptos y usos", "readings": ["admite el sentido", "es una acepción de"], "pairs": ["Concepto>Sentido"]},
 PROPONE_SENTIDO:{"family": "Conceptos y usos", "readings": ["tiene en estudio", "es un sentido propuesto para"]},
 CONTIENE_MANIFESTACION:{"family": "Conceptos y usos", "readings": ["analiza el uso de", "se analiza en"], "pairs": ["Nucleo>Manifestacion"]},
 MANIFIESTA:{"family": "Conceptos y usos", "readings": ["manifiesta", "se manifiesta en"], "pairs": ["Manifestacion>Concepto"]},
 TIENE_SENTIDO:{"family": "Conceptos y usos", "readings": ["se entiende como", "es la acepción atribuida a"]},
 RELACION_CONTEXTUAL:{"family": "Conceptos y usos", "readings": ["se vincula con", "se vincula con"], "pairs": ["Manifestacion>Manifestacion"]},
 REUTILIZA_MANIFESTACION:{"family": "Conceptos y usos", "readings": ["retoma el uso de", "se retoma en"]},
 FUNDAMENTADO_EN:{"family": "Argumentación", "readings": ["se funda en", "fundamenta"], "pairs": ["Nucleo>Evidencia", "Manifestacion>Evidencia", "Ocurrencia>Evidencia", "Proposicion>Evidencia", "Proposicion>Ocurrencia"]},
 ANCLADA_EN:{"family": "Argumentación", "readings": ["se ancla en", "da anclaje a"]},
 CONTINUA_CON:{"family": "Argumentación", "readings": ["continúa en", "da continuidad a"], "pairs": ["Nucleo>Nucleo"]},
 REMITE_A_NUCLEO:{"family": "Argumentación", "readings": ["remite a", "recibe una remisión de"], "pairs": ["Ficha>Nucleo", "Paso>Nucleo", "FAQ>Nucleo", "Interrogante>Nucleo"]},
 REMITE_A_PROPOSICION:{"family": "Argumentación", "readings": ["remite a", "es el enunciado al que remite"]},
 USA_ARTICULACION:{"family": "Argumentación", "readings": ["se articula mediante", "organiza el argumento de"], "pairs": ["Ficha>Articulacion"]},
 CONTIENE_PROPOSICION:{"family": "Argumentación", "readings": ["incorpora", "interviene en"], "pairs": ["Articulacion>Proposicion"]},
 CONTIENE_NEXO:{"family": "Argumentación", "readings": ["incluye el nexo", "es un nexo de"], "pairs": ["Articulacion>Nexo"]},
 ENTRADA:{"family": "Argumentación", "readings": ["es entrada de", "toma como punto de partida"], "pairs": ["Proposicion>Nexo"]},
 SALIDA:{"family": "Argumentación", "readings": ["conduce a", "es el término de"], "pairs": ["Nexo>Proposicion"]},
 SUJETO:{"family": "Léxico y gramática", "readings": ["tiene por sujeto", "es el sujeto de"]},
 PREDICADO:{"family": "Léxico y gramática", "readings": ["tiene por predicado", "es el predicado de"]},
 USA_LEXEMA:{"family": "Léxico y gramática", "readings": ["emplea", "se emplea en"]},
 TIENE_LEXEMA:{"family": "Léxico y gramática", "readings": ["es una forma de", "se realiza en"]},
 CONTIENE_OCURRENCIA:{"family": "Léxico y gramática", "readings": ["incluye la forma", "se encuentra en"]},
 ALINEADO_CON:{"family": "Léxico y gramática", "readings": ["corresponde a", "se corresponde con"]},
 NUCLEO_GRAMATICAL:{"family": "Léxico y gramática", "readings": ["tiene por núcleo", "es el núcleo gramatical de"]},
 ATRIBUTO:{"family": "Léxico y gramática", "readings": ["tiene por atributo", "es atributo de"]},
 COMPLEMENTO_NOMBRE:{"family": "Léxico y gramática", "readings": ["se precisa con", "es complemento del nombre en"]},
 DETERMINANTE:{"family": "Léxico y gramática", "readings": ["se delimita con", "es determinante en"]},
 MODIFICADOR:{"family": "Léxico y gramática", "readings": ["se modifica con", "modifica a"]},
 TERMINO:{"family": "Léxico y gramática", "readings": ["tiene por término", "es término de"]},
 AUXILIAR:{"family": "Léxico y gramática", "readings": ["usa el auxiliar", "es auxiliar en"]},
 CLITICO:{"family": "Léxico y gramática", "readings": ["incluye el clítico", "es clítico en"]},
 RELATIVO:{"family": "Léxico y gramática", "readings": ["usa el relativo", "es relativo en"]},
 COMPLEMENTO_DIRECTO:{"family": "Léxico y gramática", "readings": ["tiene por objeto", "es el objeto directo de"]},
 ALTERNATIVA:{"family": "Léxico y gramática", "readings": ["ofrece la opción", "es una alternativa en"]},
 CONECTOR:{"family": "Léxico y gramática", "readings": ["se enlaza mediante", "es conector en"]},
 NEGADOR:{"family": "Léxico y gramática", "readings": ["se niega mediante", "expresa la negación en"]},
 ALCANCE:{"family": "Léxico y gramática", "readings": ["se aplica a", "queda bajo el alcance de"]},
 SUBFICHA:{"family": "Composición editorial", "readings": ["incorpora", "forma parte de"], "pairs": ["Ficha>Ficha"]},
 ADAPTA:{"family": "Composición editorial", "readings": ["adapta", "sirve de base para"], "pairs": ["Ficha>Ficha"]},
 RELACION_EDITORIAL:{"family": "Composición editorial", "readings": ["dialoga con", "dialoga con"], "pairs": ["Ficha>Ficha"]},
 CONTEXTO_EDITORIAL:{"family": "Composición editorial", "readings": ["se sitúa en", "da contexto a"], "pairs": ["Ficha>Macrounidad", "Ficha>Unidad"]},
 SE_APOYA_EN:{"family": "Composición editorial", "readings": ["se apoya en", "sirve de apoyo a"]},
 PROCEDE_DE:{"family": "Fuentes e interpretación", "readings": ["procede de", "es fuente de"]},
 COMENTA:{"family": "Fuentes e interpretación", "readings": ["comenta", "recibe un comentario de"]},
 DOCUMENTA:{"family": "Fuentes e interpretación", "readings": ["documenta", "se documenta en"]},
 REUNE_FUENTE:{"family": "Fuentes e interpretación", "readings": ["reúne", "se consulta en"]},
 CONTIENE_SECCION:{"family": "Fuentes e interpretación", "readings": ["se divide en", "es una sección de"]},
 CONTIENE_COMENTARIO:{"family": "Fuentes e interpretación", "readings": ["reúne", "se lee en"]},
 TIENE_MAPA:{"family": "Fuentes e interpretación", "readings": ["se explora en", "representa la lectura de"]},
 EN_MAPA:{"family": "Fuentes e interpretación", "readings": ["pertenece a", "reúne"]},
 DOCUMENTA_LECTURA:{"family": "Fuentes e interpretación", "readings": ["se documenta en", "documenta la lectura de"]},
 RELACION_INTERPRETE:{"family": "Fuentes e interpretación", "readings": ["se relaciona con", "se relaciona con"]},
 EXPLICADA_POR:{"family": "Explicación pedagógica", "readings": ["se explica con", "ayuda a explicar"], "pairs": ["FAQ>Ficha"]},
 RESPONDIDA_POR:{"family": "Explicación pedagógica", "readings": ["se responde con", "responde a"], "pairs": ["FAQ>Trayecto"]},
 PASAJE_FAQ:{"family": "Explicación pedagógica", "readings": ["remite al pasaje", "es un pasaje citado en"]},
 FOCO_FAQ:{"family": "Explicación pedagógica", "readings": ["pregunta por", "es el foco de"]},
 REMITE_A_FAQ:{"family": "Explicación pedagógica", "readings": ["remite a", "es la pregunta a la que remite"]},
 CONTIENE_PASO:{"family": "Explicación pedagógica", "readings": ["se desarrolla en", "es un paso de"], "pairs": ["Ficha>Paso", "Ficha>PasoFicha", "Trayecto>PasoTrayecto"]},
 CONTIENE_ETAPA:{"family": "Explicación pedagógica", "readings": ["se desarrolla en", "es una etapa de"]},
 EXAMINA:{"family": "Explicación pedagógica", "readings": ["se evalúa con", "evalúa la comprensión de"]},
 TIENE_NOTA:{"family": "Explicación pedagógica", "readings": ["se amplía con", "amplía"]},
 RECORRE:{"family": "Explicación pedagógica", "readings": ["pasa por", "es una etapa de"]},
 ABRE_PREGUNTA:{"family": "Investigación y contraste", "readings": ["abre la pregunta", "surge de"]},
 EXPLICA:{"family": "Investigación y contraste", "readings": ["explica", "se explica por"]},
 RETOMA:{"family": "Investigación y contraste", "readings": ["retoma", "se retoma en"]},
 SE_COMPARA_CON:{"family": "Investigación y contraste", "readings": ["se compara con", "se compara con"]},
 SE_APLICA_A:{"family": "Investigación y contraste", "readings": ["se aplica a", "es un caso de"]}
};

const variants={
 CONTIENE_PROPOSICION:{"contexto": ["toma como contexto", "da contexto a"], "determinacion": ["se precisa con", "precisa un aspecto de"], "explanandum": ["busca explicar", "es lo que busca explicar"], "antecedente": ["parte de", "es antecedente de"], "resultado_textual": ["recoge como resultado", "es el resultado textual de"], "base_inductiva": ["toma como caso", "sirve de base inductiva a"], "generalizacion": ["generaliza en", "es una generalización de"], "premisa": ["toma como premisa", "es premisa de"], "conclusion": ["concluye con", "es conclusión de"]},
 JERARQUIA:{"agrupacion": ["se agrupa en", "agrupa"], "especie": ["es especie de", "es género de"], "parte": ["es parte de", "incluye como parte"]},
 RELACION_CONTEXTUAL:{"es_fin_en_contexto": ["cuenta aquí como", "es el papel que cumple"], "se_determina_por": ["se determina por", "determina"], "se_cualifica_por": ["se cualifica por", "cualifica"], "perfecciona": ["perfecciona", "se perfecciona por"], "requiere": ["requiere", "es requisito de"], "contrasta_con": ["contrasta con", "contrasta con"], "se_elige_tambien_por": ["se elige también por", "es también motivo para elegir"], "se_caracteriza_como": ["se caracteriza como", "caracteriza a"], "miembro_de_division": ["es una clase de", "comprende como clase"], "rige": ["rige", "se rige por"], "no_determina_por_si_sola": ["por sí sola no fija", "no se determina sólo por"], "via_de_adquisicion": ["es una vía hacia", "puede adquirirse mediante"], "regula_precision": ["limita la precisión de", "ajusta su precisión a"], "procura_mostrar": ["procura mostrar", "es lo que procura mostrar"], "determina_en_contexto": ["determina aquí", "se determina aquí por"], "modo_de_participacion": ["participa de", "admite la participación de"], "se_orienta_desde_o_hacia": ["parte de o va hacia", "es origen o término de"], "es_en_contexto": ["cuenta aquí como", "es el papel de"], "se_distingue_de": ["se distingue de", "se distingue de"], "orienta": ["orienta", "recibe orientación de"], "se_caracteriza": ["se caracteriza como", "caracteriza a"], "abarca": ["abarca", "queda comprendido en"], "se_caracteriza_en_escala_publica": ["en la ciudad se llama", "califica en la esfera pública a"], "mediacion_expresiva": ["puede persuadir a", "puede dejarse persuadir por"]},
 ARISTA_FUNCIONAL:{"impulso": ["impulsa", "recibe impulso de"], "fin_potencial": ["abre la posibilidad de", "es posibilidad abierta por"], "actualiza": ["se actualiza en", "es actualización de"], "genera": ["genera", "tiene su origen en"], "uso": ["se ejerce en", "es ejercicio de"], "atraccion": ["se orienta hacia", "atrae a"], "fin": ["se vincula como fin a", "se relaciona por su fin con"], "es": ["se caracteriza como", "caracteriza a"], "condicion": ["es condición de", "tiene por condición"], "tiende": ["tiende a", "es aquello a lo que tiende"], "principio": ["es principio de", "tiene por principio"], "camino": ["es vía hacia", "es término del camino de"], "perfecciona": ["perfecciona", "alcanza su excelencia mediante"], "culmina": ["culmina en", "es culminación de"], "afin": ["es afín a", "es afín a"], "subordinado": ["se subordina a", "dirige a"], "metodo": ["orienta el método de", "toma como pauta metodológica"], "oyente": ["escucha el estudio de", "se dirige a"], "influye": ["influye en", "recibe la influencia de"], "acompana": ["acompaña a", "se acompaña de"], "confirma": ["corrobora", "recibe corroboración de"], "al_servicio": ["sirve a", "cuenta con el servicio de"], "contraste": ["contrasta con", "contrasta con"], "por_naturaleza": ["se explica por", "explica el carácter natural de"], "obedece": ["obedece a", "recibe la obediencia de"], "reduccion": ["pone a prueba", "se examina en relación con"], "esfera": ["es ámbito de", "se ejerce en el ámbito de"], "reside": ["es sede de", "reside en"], "determina": ["determina", "se determina por"], "vacia": ["vuelve vano", "pierde eficacia por"], "ordena": ["ordena", "recibe su orden de"], "lleva_a": ["conduce a", "es el término al que conduce"], "peso": ["tiene peso para", "recibe la influencia de"], "realizable": ["se realiza en", "permite realizar"], "completa": ["completa", "se completa con"], "regula": ["regula", "se rige por"], "forma": ["forma", "se forma mediante"], "produce": ["produce", "se produce mediante"], "pros_hen": ["converge hacia", "es el término común de"], "mas_completo": ["se compara respecto de", "sirve de criterio para comparar"], "orienta": ["orienta", "se orienta por"], "conocimiento": ["estudia", "es objeto de estudio de"]}
};

export const meanings = {
 SE_PRECISA_EN:'Separa una determinación de la conclusión conservando la proposición completa.',
 DESARROLLADA_EN:'Conduce de la etapa de una definición a su estudio argumentativo.',
 MIEMBRO_GRAMATICAL:'Conserva el alcance de los miembros coordinados.',
 PRONOMBRE:'Reconoce un pronombre antepuesto al verbo.',
 COMPLEMENTO:'Recupera un complemento del miembro elíptico.',
 SEGUNDO_MIEMBRO:'Recupera el segundo término de la comparación.',

 INCLUYE_LIBRO:'Agrupa este libro dentro de una superunidad.',
 CONTIENE_MACROUNIDAD:'Sitúa un tramo propuesto en el libro.',
 CONTIENE_UNIDAD:'Agrupa una unidad bajo el problema de la macrounidad.',
 CONTIENE_MOMENTO:'Distingue un paso de la investigación dentro de la unidad.',
 CONTIENE_SUBUNIDAD:'Reúne los recortes que desarrollan ese momento.',
 INCLUYE_PARRAFO:'Indica qué párrafos abarca la unidad.',
 EN_PARRAFO:'Ubica el recorte en la numeración de la lectura.',
 LOCALIZADO_EN:'Indica dónde buscar en el texto la entidad de origen.',
 CONTIENE_MODULO:'Incorpora un módulo al desarrollo del proemio.',
 REGISTRA_RELACION:'Recoge una relación anotada al leer este pasaje.',
 EXTREMO:'Identifica un concepto que interviene en la relación. El campo de la arista indica su papel.',
 REMITE_A:'Invita a consultar la referencia de destino.',
 VINCULO_MAPA:'Permite saltar al lugar indicado en el mapa de lectura.',
 RELACION_PROEMIO:'Enlaza dos recortes del proemio según la lectura editorial.',
 JERARQUIA:'Va del concepto subordinado a su superior en el árbol. Consultá el campo rel para distinguir los criterios de agrupación.',
 ARISTA_FUNCIONAL:'Expresa la función de un concepto respecto de otro. El campo rel precisa el vínculo.',
 CATEGORIA_EXPLICITA:'Indica la categoría asignada en el árbol.',
 COMPARTE_ID:'Vincula entradas de los dos árboles que comparten identificador. Conviene comparar sus sentidos.',
 REMISION_EDITORIAL:'Señala otra entrada o acepción relacionada por los editores.',
 TAG_PARRAFO:'Identifica un concepto marcado en el párrafo.',
 TAG_SUBUNIDAD:'Identifica un concepto clave del recorte.',
 TAG_SENTIDO:'Indica qué acepción se anotó al leer el pasaje.',
 USA_CLAVE:'Señala una pista para interpretar la subunidad.',
 USA_PILAR:'Relaciona el recorte con una idea que orienta la lectura.',
 DEFINICION_DE:'Identifica el concepto definido.',
 REMITE_A_CONCEPTO:'Invita a explorar el concepto relacionado.',
 REGISTRA_SENTIDO:'Distingue una acepción dentro del concepto.',
 PROPONE_SENTIDO:'Presenta una acepción aún en estudio.',
 CONTIENE_MANIFESTACION:'Reúne un uso conceptual que interviene en la formulación del núcleo.',
 MANIFIESTA:'Identifica el concepto que aparece en ese uso.',
 TIENE_SENTIDO:'Indica la acepción atribuida a este uso concreto.',
 RELACION_CONTEXTUAL:'Expresa cómo se relacionan dos usos en este argumento. Revisá el tipo y la voz de la arista.',
 REUTILIZA_MANIFESTACION:'Recupera un uso ya estudiado en otro análisis.',
 FUNDAMENTADO_EN:'Ofrece un apoyo para examinar lo afirmado. Evaluá si la evidencia lo justifica.',
 ANCLADA_EN:'Permite cotejar la evidencia con el párrafo original.',
 CONTINUA_CON:'Propone seguir la investigación en otro núcleo.',
 REMITE_A_NUCLEO:'Señala el núcleo que conviene examinar para entender el punto de partida.',
 REMITE_A_PROPOSICION:'Identifica un enunciado relevante para esta lectura.',
 USA_ARTICULACION:'Adopta una reconstrucción argumentativa en la ficha.',
 CONTIENE_PROPOSICION:'Incorpora un enunciado a esa reconstrucción.',
 CONTIENE_NEXO:'Incluye un paso entre proposiciones de la reconstrucción.',
 ENTRADA:'Indica qué proposición se toma como punto de partida de un nexo.',
 SALIDA:'Indica qué proposición se obtiene al completar el paso.',
 SUJETO:'Identifica aquello de lo que se predica algo.',
 PREDICADO:'Señala lo que se afirma del sujeto.',
 USA_LEXEMA:'Vincula el análisis con una palabra de su formulación o de su correlato griego.',
 TIENE_LEXEMA:'Permite pasar de una forma concreta a su entrada léxica.',
 CONTIENE_OCURRENCIA:'Registra una aparición concreta de la palabra en este contexto.',
 ALINEADO_CON:'Vincula una forma y su correspondencia en la otra lengua. El contexto determina el alcance de esa equivalencia.',
 NUCLEO_GRAMATICAL:'Indica qué componente organiza el sintagma.',
 ATRIBUTO:'Asigna una propiedad mediante una construcción atributiva.',
 COMPLEMENTO_NOMBRE:'Precisa el significado del sustantivo.',
 DETERMINANTE:'Delimita la referencia del nombre.',
 MODIFICADOR:'Precisa o restringe el significado de otro elemento.',
 TERMINO:'Identifica el término de una construcción.',
 AUXILIAR:'Contribuye a formar la expresión verbal.',
 CLITICO:'Señala una forma átona ligada a otro elemento.',
 RELATIVO:'Introduce una construcción de relativo.',
 COMPLEMENTO_DIRECTO:'Identifica el objeto directo del verbo.',
 ALTERNATIVA:'Presenta una opción dentro de una disyunción.',
 CONECTOR:'Vincula dos componentes del enunciado.',
 NEGADOR:'Marca aquello que se niega.',
 ALCANCE:'Delimita la parte a la que se aplica una expresión.',
 SUBFICHA:'La ficha de origen incorpora la de destino. Una misma subficha puede formar parte de varias fichas.',
 ADAPTA:'La ficha de origen reelabora la de destino para una lectura particular.',
 RELACION_EDITORIAL:'Conecta fichas según el recorrido que propone el equipo editorial. La arista conserva los detalles de la relación.',
 CONTEXTO_EDITORIAL:'Sitúa la interpretación en un tramo de la obra.',
 SE_APOYA_EN:'Indica qué pasaje o material sostiene la lectura propuesta.',
 PROCEDE_DE:'Permite atribuir la formulación o el testimonio a su fuente.',
 COMENTA:'Añade una interpretación al núcleo de destino.',
 DOCUMENTA:'Identifica la obra documentada por esta fuente.',
 REUNE_FUENTE:'Incluye el documento en la biblioteca.',
 CONTIENE_SECCION:'Ubica la sección dentro de la fuente.',
 CONTIENE_COMENTARIO:'Ordena un fragmento del comentarista dentro de su sección.',
 TIENE_MAPA:'Abre una representación de esta lectura.',
 EN_MAPA:'Ubica el punto dentro del mapa de un intérprete.',
 DOCUMENTA_LECTURA:'Remite al comentario en que se apoya esa interpretación.',
 RELACION_INTERPRETE:'Enlaza dos puntos según la lectura de un intérprete. Revisá el rol y la voz.',
 EXPLICADA_POR:'La ficha de destino contribuye a responder la pregunta.',
 RESPONDIDA_POR:'Orienta al lector hacia un trayecto publicado para esta pregunta.',
 PASAJE_FAQ:'Indica el pasaje asociado a la pregunta.',
 FOCO_FAQ:'Identifica su concepto central.',
 REMITE_A_FAQ:'Permite continuar la lectura desde una pregunta frecuente.',
 CONTIENE_PASO:'Incorpora una parte de la explicación. Cuando hay orden, se registra en la arista.',
 CONTIENE_ETAPA:'Ordena el desarrollo de una lectura.',
 EXAMINA:'Propone un ejercicio para comprobar lo comprendido.',
 TIENE_NOTA:'Añade una aclaración o un punto de vista al recorrido principal.',
 RECORRE:'Señala una parada del itinerario. El campo orden permite reconstruir la secuencia.',
 ABRE_PREGUNTA:'Indica qué investigación queda abierta a partir de esta lectura.',
 EXPLICA:'Ofrece una explicación para la entidad de destino.',
 RETOMA:'Vuelve sobre un planteo anterior para desarrollarlo.',
 SE_COMPARA_CON:'Invita a contrastar dos formulaciones.',
 SE_APLICA_A:'Aplica el criterio de la evidencia de origen al caso documentado en el destino.'
};

const value=x=>typeof x==='string'&&x.trim()?x.trim():'';
const get=(o,k)=>Object.hasOwn(o,k)?o[k]:undefined;
const excerpt=(n)=>n?.props?.titulo||n?.props?.formulacion||n?.props?.texto||n?.props?.lema||n?.props?.forma||n?.props?.id||n?.key;
const sourceOf=n=>value(n?.props?.fuenteId)||value(n?.props?.fuente);
const pick=(x)=>String(x??'').replaceAll('_',' ');
export function readRelation(graph,edge){
 const a=graph.nodes.get(edge.from),b=graph.nodes.get(edge.to),type=edge.type,p=edge.props||{};
 const base=get(dictionary,type);
 let qualifier=value(p.rel)||value(p.tipo);
 if(type==='CONTIENE_PROPOSICION')qualifier=p.rol;
 const special=get(variants,type);
 let pair=special&&get(special,qualifier);
 if(type==='RELACION_CONTEXTUAL'&&get(lecturas,qualifier))pair=lecturas[qualifier];
 if(type==='CONTIENE_PROPOSICION'&&get(papeles,qualifier))pair=papeles[qualifier];
 if(type==='CONTINUA_CON'&&p.tipo==='abre')pair=['abre la cuestión de','se plantea a partir de'];
 if(type==='SUBFICHA'&&p.rol==='condición de la escucha')pair=['incorpora para estudiar la escucha','ayuda a estudiar la escucha en'];
 if(type==='SUBFICHA'&&p.rol==='mediación educativa')pair=['incorpora como mediación','media en la explicación de'];
 let explanation=get(meanings,type)||'Tipo pendiente de revisión. Consultá el registro de la arista antes de interpretar el vínculo.';
 let caution='';
 if(type==='REMITE_A_NUCLEO'){
  if(p.rol==='antecedente'||p.tipo==='antecedente')pair=['retoma como antecedente','es antecedente de'];
  else if(a.label==='Ficha')pair=['recurre a','se utiliza en'];
  else if(a.label==='Paso')pair=['desarrolla','se desarrolla en'];
  caution='La remisión indica qué núcleo se consulta. Por sí sola no expresa una inferencia.';
 }
 if(type==='CONTIENE_PASO'&&a.label==='Trayecto')pair=['incluye el paso','integra el trayecto'];
 if(type==='LOCALIZADO_EN'&&a.label==='Nucleo')pair=['se estudia en','es el contexto de'];
 if(type==='ARISTA_FUNCIONAL'&&p.rel==='fin'){
  const target=['politike','arete'].includes(p.source?.de);
  pair=target?['tiene por fin','es el fin de']:['se vincula por el fin con','se vincula por el fin con'];
 }
 if(type==='ARISTA_FUNCIONAL'&&p.rel==='completa'&&p.source?.de==='morphe')pair=['se completa en','es plenitud de'];
 if(type==='ARISTA_FUNCIONAL'&&p.rel==='pros_hen')pair=['podría converger en','podría dar unidad a'];
 if(type==='RELACION_CONTEXTUAL'&&qualifier==='modo_de_participacion'&&p.de!=='deseo')pair=['es modo de participar de','admite como modalidad de participación'];
 if(type==='CONTIENE_PROPOSICION'){
  if(qualifier==='resultado_textual')caution='Se registra el resultado que figura en el texto. Derivarlo de los antecedentes exige justificar los pasos intermedios.';
  if(qualifier==='explanandum')caution='Esta es la proposición que se busca explicar. Deja abierta la forma de justificarla.';
 }
 if(type==='ENTRADA'&&p.rol==='apoyo conjunto')pair=['contribuye a','requiere como apoyo conjunto'];
 if(type==='SALIDA'&&a.props?.tipo==='inferencia_propuesta')pair=['propone inferir','se propone como conclusión de'];
 if(type==='ABRE_PREGUNTA')caution='Una pregunta abre una investigación. Las hipótesis que la acompañan siguen sujetas a examen.';
 if(type==='SUBFICHA')caution='La inclusión es editorial. Una ficha puede participar en varias composiciones.';
 if(type==='CONTINUA_CON')caution='El orden de lectura no garantiza que la segunda tesis se siga de la primera.';
 if(type==='REMITE_A_NUCLEO'&&a.key==='ficha.ergon.texto')pair=get({
  determinacion:['retoma la determinación de','precisa el punto de partida de'],distincion:['recurre a la distinción de','aporta una distinción a'],
  premisa:['se apoya en la premisa de','aporta una premisa a'],conclusion:['examina la conclusión de','ofrece el resultado que examina']
 },p.rol)||pair;
 if(type==='CONTIENE_PROPOSICION'&&a.key?.startsWith('art.ergon.lectura_'))pair=get({
  identidad:['afirma la identidad en género de','formula la identidad que examina'],criterio:['propone como criterio','aporta un criterio a'],
  ejemplo:['se ilustra con','ilustra'],reformulacion:['retoma la formulación de','reformula un supuesto de'],
  calificacion:['distingue el modo de ejercicio en','califica el ejercicio en'],regla_propia:['recurre a la regla de','expresa la regla usada en']
 },p.rol)||pair;
 if(type==='SALIDA')pair=get({ilustra:['ilustra','se ilustra mediante'],aplica:['aplica las razones al caso de','resulta de la aplicación propuesta en'],reformula:['reformula en','explicita lo retomado en'],apoyo_parcial:['fundamenta parcialmente','recibe apoyo parcial de']},a.props?.tipo)||pair;
 if(type==='ENTRADA'&&b.props?.articulacionId?.startsWith('art.ergon.lectura_'))pair=p.rol==='apoyo conjunto'?['contribuye a','requiere como apoyo conjunto']:['aporta una razón a','parte de'];
 if(type==='CONTIENE_NEXO'&&a.key?.startsWith('art.ergon.lectura_'))pair=['explica la conexión mediante','explica un paso de'];
 if(type==='FUNDAMENTADO_EN'&&a.key?.startsWith('prop.ergon.'))pair=['encuentra apoyo textual en','aporta evidencia textual para'];
 if(type==='USA_ARTICULACION'&&a.key==='ficha.ergon.texto')pair=['desarrolla su lectura mediante','articula la lectura de'];
 if(type==='SUBFICHA'&&a.key==='ficha.ergon.comparativa')pair=['incorpora la interpretación de','aporta su interpretación a'];
 if(p.tipo==='apoyo_parcial')caution='La comparación ofrece un apoyo parcial. La mejor virtud y la vida entera exigen examen adicional.';
 const [direct,inverse]=pair||base?.readings||['se vincula con','se vincula con'];
 const roles=Array.isArray(p.roles)?p.roles.map(x=>[x.paso,pick(x.rol)].filter(Boolean).join(' · ')).join(', '):'';
 const voice=value(p.voz)||value(p.source?.voz);
 const meta=[
  ['Procedencia',value(p.procedencia)],['Rol',roles||pick(p.rol)],['Matiz',pick(p.rel||p.tipo)],['Nombre registrado',value(p.nombre)||value(p.label)],
  ['Voz del vínculo',voice||'Sin atribución explícita'],['Estado del vínculo',value(p.estado)||'Sin estado explícito'],
  ['Referencia',value(p.ref)||value(p.source?.ref)],['Fuente del vínculo',value(p.fuenteId)||value(p.fuente)],
  ['Justificación',value(p.justificacion)||value(p.fundamento)||value(p.explicacion)],
  ['Nota del vínculo',value(p.nota)||value(p.source?.nota)],['Pregunta',value(p.pregunta)]
 ];
 for(const [word,n] of [['origen',a],['destino',b]]){
  const id=sourceOf(n),author=graph.nodes.get(id)?.props?.autor;
  const info=[value(n.props?.voz),id,author,n.props?.estado].filter(Boolean).join(' · ');
  if(info)meta.push(['Datos del '+word,info]);
  if(n.label==='Articulacion'&&n.props.pendiente)meta.push(['Por reconstruir',n.props.pendiente]);
  if(n.label==='Nexo'&&n.props.justificacion)meta.push(['Justificación del nexo',n.props.justificacion]);
 }
 const allowed=base?.pairs;
 const fits=!allowed||allowed.includes(a.label+'>'+b.label);
 return {type,from:a.label,to:b.label,family:base?.family||'En revisión',direct,inverse,
  explanation,caution,meta:meta.filter(([,val])=>!!val),known:!!base,fits,
  review:!base?'Tipo sin definición editorial.':!fits?'Combinación de tipos pendiente de revisión.':'',
  left:excerpt(a),right:b.props?.nucleo==='n16'&&b.props?.sentido==='razon'&&b.props?.concepto==='estatico:logos'?'razón (λόγος)':excerpt(b)};
}
export function graphVerb(graph,edge){
 const verb=readRelation(graph,edge).direct;
 if(verb.length<14)return verb;
 const middle=verb.length/2;
 const spaces=Array.from(verb.matchAll(/ /g),m=>m.index);
 const i=spaces.sort((a,b)=>Math.abs(a-middle)-Math.abs(b-middle))[0];
 return i==null?verb:verb.slice(0,i)+'\n'+verb.slice(i+1);
}

function add(p,tag,text,cls){
 const el=p.ownerDocument.createElement(tag);
 if(cls)el.className=cls;
 if(text!=null)el.textContent=text;
 p.append(el);return el;
}
export function showRelation(host,graph,edge,{sample=false,context=false}={}){
 const d=readRelation(graph,edge);
 const section=add(host,'div',null,'rg-card');
 const head=add(section,'div',null,'rg-head');
 add(head,'strong',d.family);
 add(head,'code',d.type);
 add(head,'span',sample?'Ejemplo del catálogo':context?'Al explorar':'En la consulta');
 const pair=add(section,'div',null,'rg-pair');
 for(const [direction,start,verb,end] of [['Directa',d.left,d.direct,d.right],['Inversa',d.right,d.inverse,d.left]]){
  const row=add(pair,'div',null,'rg-sentence');
  add(row,'small',direction);
  const line=add(row,'div');
  add(line,'span','«'+start+'» ');add(line,'strong',verb);add(line,'span',' «'+end+'».');
 }
 add(section,'p',d.explanation);
 if(d.caution)add(section,'p',d.caution,'rg-caution');
 if(d.review)add(section,'p',d.review,'rg-caution');
 const details=add(section,'details');
 add(details,'summary','Rol, voz y procedencia');
 const dl=add(details,'dl');
 for(const [label,data] of [['Dirección registrada',d.from+' → '+d.to],...d.meta]){
  add(dl,'dt',label);add(dl,'dd',data);
 }
 add(details,'p','La lectura inversa expresa el mismo vínculo desde el destino. La autoría de cada extremo se indica por separado.');
 const raw=add(details,'details');
 add(raw,'summary','Registro de la arista');
 add(raw,'pre',JSON.stringify({from:edge.from,type:edge.type,to:edge.to,props:edge.props},null,2));
}

