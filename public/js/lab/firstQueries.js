// Atajos de lectura. El editor usa el mismo motor y el mismo índice completo.
const senses=id=>"MATCH (c:Concepto)-[:REGISTRA_SENTIDO]->(s:Sentido)\nWHERE c.id = 'estatico:"+id+"' RETURN c.titulo, s.titulo";
export const fundamentals=[
 {title:'Sentidos de lógos',query:senses('logos'),
  guide:'Elegí un sentido para leer su referencia. Hacé doble clic en «razón» o «argumento» para ver sus usos.'},
 {title:'Sentidos de actividad',query:senses('energeia_actividad'),
  guide:'Compará la actividad como fin con la actividad como ejercicio. Elegí un sentido para leerlo.'},
 {title:'Los diez libros',query:'MATCH (s:Superunidad)-[:INCLUYE_LIBRO]->(l:Libro)\nRETURN s.titulo, l.id, l.titulo',
  guide:'Cada superunidad reúne uno o más libros. El Libro I tiene una división interna que podés desplegar.'},
 {title:'El Libro I',query:'MATCH (l:Libro)-[:CONTIENE_MACROUNIDAD]->(m:Macrounidad)\nRETURN l.titulo, m.capitulos, m.titulo',
  guide:'Las cuatro macrounidades son una propuesta de lectura. Hacé doble clic en una para ver sus unidades.'}
];
export const models=[
 {title:'Buscar una palabra',query:"MATCH (c:Concepto) WHERE c.id = 'estatico:logos' RETURN c.titulo",
  guide:'Probá cambiar logos por arete. El resultado es un único concepto que podés desplegar.'},
 fundamentals[0],fundamentals[1],
 {title:'Ver usos de lógos como argumento',query:"MATCH (u:Manifestacion)-[:TIENE_SENTIDO]->(s:Sentido)\nWHERE s.conceptoId = 'estatico:logos' AND s.id = 'argumento'\nRETURN u.ancla, s.titulo",
  guide:'Una manifestación es un uso concreto en el texto. Cambiá argumento por razon y compará los pasajes.'},
 fundamentals[2],fundamentals[3],
 {title:'Explorar un tramo del Libro I',query:"MATCH (m:Macrounidad)-[:CONTIENE_UNIDAD]->(u:Unidad)\nWHERE m.id = 'macro:VI-VII' RETURN u.titulo",
  guide:'Cambiá macro:VI-VII por macro:XIII para ver el último tramo.'}
];
export function readCommand(raw){
 const entry=raw.trim().toLowerCase();
 if(entry==='?'||entry==='ejemplos')return entry;
 return 'query';
}

// Las consultas siguen abiertas. En los recorridos iniciales, la expansión
// privilegia la relación palabra → sentido → uso → pasaje y la estructura.
const directions={
 Superunidad:['INCLUYE_LIBRO'],Libro:['CONTIENE_MACROUNIDAD'],Macrounidad:['CONTIENE_UNIDAD'],
 Unidad:['CONTIENE_MOMENTO'],Momento:['CONTIENE_SUBUNIDAD'],Subunidad:['EN_PARRAFO'],Parrafo:[],
 Concepto:['REGISTRA_SENTIDO'],Sentido:['TIENE_SENTIDO'],Manifestacion:['FUNDAMENTADO_EN'],
 Evidencia:['LOCALIZADO_EN']
};
export function initialPath(graph,result){
 const guided=result.nodes.every(n=>Object.hasOwn(directions,n.label))&&
  result.edges.every(e=>Object.values(directions).some(types=>types.includes(e.type)));
 if(!guided)return undefined;
 const linked=new Set();
 for(const e of graph.edges.values())if(e.type==='TIENE_SENTIDO')linked.add(e.to);
 return (key,e)=>{
  const label=graph.nodes.get(key).label;
  if(label==='Sentido'&&!linked.has(key))return e.to===key&&e.type==='TAG_SENTIDO';
  return !!directions[label]?.includes(e.type)&&(label==='Sentido'?e.to===key:e.from===key);
 };
}

export function bookInventory(graph){
 const groups=[...graph.nodes.values()].filter(n=>n.label==='Superunidad');
 const included=[...graph.edges.values()].filter(e=>e.type==='INCLUYE_LIBRO');
 const books=new Set(included.map(e=>e.to));
 return {groups:groups.map(n=>({id:n.props.id,title:n.props.titulo,
  books:included.filter(e=>e.from===n.key).map(e=>graph.nodes.get(e.to).props.id.replace(/^EN\./,''))})),
  books:books.size,links:included.length,complete:groups.length===6&&books.size===10&&included.length===10&&
   groups.every(n=>included.some(e=>e.from===n.key))&&['I','II','III','IV','V','VI','VII','VIII','IX','X'].every(id=>books.has('libro:EN.'+id))};
}
