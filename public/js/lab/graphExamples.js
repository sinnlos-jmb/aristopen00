// Las fichas usan el catálogo completo. En un visor se respeta su proyección activa.
export const networkExamples={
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
