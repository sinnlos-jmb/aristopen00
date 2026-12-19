// Las fichas usan el catálogo completo. En un visor se respeta su proyección activa.
export const owensExample={
 title:'Órgano y érgon · Owens',
 guide:'Seguí cinco conexiones hasta «Órgano y ergon». La ficha de ese nodo está marcada como lectura propia. Contrastala con los párrafos de Owens antes de atribuirle una tesis.',
 query:"MATCH (a:NodoInterprete)-[r:RELACION_INTERPRETE]->(b:NodoInterprete)\nWHERE b.mapa = 'owens-5' AND b.id = 'a_ergon'\nRETURN a.titulo, r.rol, b.titulo, b.voz, b.reference"
};
export const networkExamples={
 libre:[
  {title:'Mapa del Libro I',guide:'Abrí una unidad para desplegar sus momentos, núcleos y párrafos. Los cuatro grandes tramos son una propuesta editorial.',
   query:'MATCH (l:Libro)-[:CONTIENE_MACROUNIDAD]->(m:Macrounidad)\n-[:CONTIENE_UNIDAD]->(u:Unidad)\nRETURN m.capitulos, m.titulo, u.titulo'},
  {title:'Educación a través del libro',guide:'¿Cómo se distribuyen los cinco pasos de Educación entre las cuatro macrounidades? Explorá los dos usos de n15.',
   query:'MATCH (f:Ficha)-[:CONTIENE_PASO]->(p:Paso)-[:REMITE_A_NUCLEO]->(n:Nucleo)\n-[:LOCALIZADO_EN]->(u:Unidad)<-[:CONTIENE_UNIDAD]-(m:Macrounidad)\nRETURN f.titulo, p.id, n.id, u.titulo, m.capitulos'},
  {title:'Bien común y texto',guide:'Compará las anclas de n15. Desplegá una subunidad para llegar a sus párrafos y al momento que la contiene.',
   query:"MATCH (n:Nucleo)-[:CONTIENE_MANIFESTACION]->(v:Manifestacion)\n-[:FUNDAMENTADO_EN]->(e:Evidencia)-[:LOCALIZADO_EN]->(s:Subunidad)\nWHERE n.id = 'n15' RETURN v.ancla, v.sentido, s.id, s.es"},
  {title:'Voces del érgon',guide:'Inspeccioná qué proposiciones se atribuyen a cada fuente y cuáles son reconstrucciones.',
   query:'MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion)\n-[:CONTIENE_PROPOSICION]->(p:Proposicion)-[:PROCEDE_DE]->(s:Fuente)\nRETURN f.titulo, a.titulo, p.formulacion, s.autor LIMIT 30'},
  {title:'FAQ y arquitectura',guide:'Seguí las fichas explicativas hasta sus contextos editoriales. Una misma ficha puede cruzar varios tramos.',
   query:'MATCH (q:FAQ)-[:EXPLICADA_POR]->(f:Ficha)-[:CONTEXTO_EDITORIAL]->(m:Macrounidad)\nRETURN q.titulo, f.titulo, m.capitulos LIMIT 30'},
  {title:'Biblioteca y comentaristas',guide:'Seguí las fuentes disponibles. En una lectura desplegá una sección para llegar a los párrafos. En las reconstrucciones del érgon encontrarás proposiciones y articulaciones.',
   query:'MATCH (b:Biblioteca)-[:REUNE_FUENTE]->(s:Fuente)\nRETURN s.autor, s.titulo, s.tipo'},
  {title:'Caminos e interrogantes',guide:'Seguí las preguntas que quedan abiertas al final de una transición semántica.',
   query:'MATCH (a:Nucleo)-[r:CONTINUA_CON]->(b:Nucleo)-[:ABRE_PREGUNTA]->(h:Interrogante)\nRETURN a.id, r.tipo, b.id, h.pregunta'}
 ],
 educacion:[
  {title:'La red del oyente',guide:'Seguí las dos ramas que convergen en Formación del oyente. Desplegá esa ficha para llegar a su paso y sus núcleos.',
   query:'MATCH (f:Ficha)-[:SUBFICHA]->(s:Ficha)\nRETURN f.titulo, s.titulo'},
  {title:'De la ciudad a lo divino',guide:'Buscá las dos entradas de n15 y las tres manifestaciones que se abren desde él. Explorá la de θειότερον para ver su evidencia.',
   query:"MATCH (p:Paso)-[r:REMITE_A_NUCLEO]->(n:Nucleo)\n-[:CONTIENE_MANIFESTACION]->(m:Manifestacion)\nWHERE n.id = 'n15'\nRETURN p.titulo, r.rol, n.id, m.ancla, m.sentido"},
  {title:'Cuatro fundamentos de n15',guide:'Cada extremo corresponde a una evidencia del núcleo. Al desplegarlo podés recuperar la subunidad y las manifestaciones que citan ese fundamento.',
   query:"MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia)\nWHERE n.id = 'n15'\nRETURN n.id, e.subunidad, e.ancla"},
  {title:'Mapa de los cinco pasos',guide:'Seguí cada paso desde su subficha hasta los núcleos. Los pasos 1 y 5 comparten n15.',
   query:'MATCH (f:Ficha)-[:CONTIENE_PASO]->(p:Paso)\n-[r:REMITE_A_NUCLEO]->(n:Nucleo)\nRETURN f.titulo, p.id, r.rol, n.id'}
 ],
 ergon:[
  {title:'Dos premisas y un nexo',guide:'Inspeccioná el nexo propuesto. Las dos premisas se requieren juntas. Desplegalo para encontrar la articulación que lo contiene.',
   query:"MATCH (p:Proposicion)-[:ENTRADA]->(x:Nexo)\n-[:SALIDA]->(c:Proposicion)\nWHERE x.id = 'nexo:art.ach89.silogismo:a1'\nRETURN p.id, x.tipo, c.id"},
  {title:'Tres lecturas del érgon',guide:'Compará la lectura textual y las dos interpretaciones. Abrí una articulación para llegar a las proposiciones.',
   query:'MATCH (f:Ficha)-[:SUBFICHA]->(s:Ficha)\n-[:USA_ARTICULACION]->(a:Articulacion)\nRETURN s.titulo, a.titulo'},
  {title:'Seis usos de función',guide:'Los usos del lema convergen en una misma identidad léxica. Explorá una proposición para seguir hacia el sujeto y el predicado.',
   query:"MATCH (p:Proposicion)-[:USA_LEXEMA]->(l:Lexema)\nWHERE l.id = 'lex.es.funcion'\nRETURN p.id, p.formulacion, l.lema"}
 ],
 visible:[
  {title:'Conexiones visibles',guide:'Recuperá hasta 30 conexiones de la vista actual. Si faltan vínculos, desplegá ramas en la red de origen.',
   query:'MATCH (a)-[r]->(b)\nRETURN a.titulo, r.clase, b.titulo LIMIT 30'},
  {title:'Recorridos de dos enlaces',guide:'Buscá nodos intermedios con una entrada y una salida. Requiere dos vínculos consecutivos en la vista.',
   query:'MATCH (a)-[r]->(b)-[s]->(c)\nRETURN a.titulo, r.clase, b.titulo, s.clase, c.titulo LIMIT 15'}
 ]
};
