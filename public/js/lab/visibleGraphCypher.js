import {mountGraphPlayground} from './graphPlayground.js';

const labels={ficha:'Ficha',concepto:'Concepto',nucleo:'Nucleo','faq-parte':'ParteFAQ'};
const relations={
 guiado:'GUIADO',libre:'LIBRE',transicion:'CONTINUA_CON',apoyo:'APOYO',conceptual:'CONCEPTUAL',
 documental:'DOCUMENTAL','ficha-relacion':'FICHA_RELACION',identidad:'IDENTIDAD',remision:'REMISION',
 'faq-visual':'FAQ_VISUAL','faq-secuencia':'FAQ_SECUENCIA','articulacion-visual':'ARTICULACION_VISUAL'
};
function schemaFor(origin){
 const paseo=origin==='paseos';
 const exclude=paseo?['transicion','articulacion-visual']:['guiado','libre'];
 return {
  labels:[paseo?'Paso':'Nucleo','Ficha','Concepto','ParteFAQ'],
  relations:Object.keys(relations).filter(k=>!exclude.includes(k)).map(k=>relations[k])
 };
}

// Lista explícita de propiedades. No copiar turnos, archivos, notas ni el catálogo de origen.
function metadata(item){
 return {id:item.id,titulo:item.label,clase:item.kind,tipo:item.type,voz:item.voice,estado:item.state,
  origen:item.origin,limite:item.limit,pregunta:item.question,texto:item.text};
}
export function buildVisibleQueryGraph({items,visible,identity,origin,perspective,added}){
 const nodes=new Map(),edges=new Map(),schema=schemaFor(origin);
 for(const key of visible.nodes){
  const n=items.get(key),step=Number.isInteger(n?.index),label=step?'Paso':labels[n?.kind];
  if(n?.id!==key||!schema.labels.includes(label))throw Error('Nodo visible incompatible. Revisá la selección.');
  const props={...metadata(n),uid:n.uid,ficha:n.fichaId,nucleo:n.focus,formulacion:n.formulation,
   subunidad:n.sub,rol:n.role,griego:n.gr};
  if(step)props.paso=n.index+1;
  nodes.set(key,{key,label,graphId:key,props});
 }
 for(const key of visible.edges){
  const e=items.get(key),type=relations[e?.kind];
  if(e?.id!==key||!schema.relations.includes(type)||!nodes.has(e.source)||!nodes.has(e.target))
   throw Error('Relación visible incompatible. Revisá los extremos de la arista.');
  const props={...metadata(e),justificacion:e.justification,referencia:e.reference,procedencia:e.provenance,
   sentido:e.sense,adicional:added?.has(key)??false};
  edges.set(key,{key,type,from:e.source,to:e.target,props});
 }
 return {nodes,edges,schema,origin,perspective,scope:'visible',revision:identity.revision,textHash:identity.textHash};
}

export function visibleExamples(origin){
 const paseo=origin==='paseos';
 return [
  paseo?{title:'1 · Pasos del paseo',guide:'Dos preguntas sobre el mismo núcleo conservan su propio número de paso.',
   query:'MATCH (p:Paso) RETURN p.paso, p.pregunta, p.nucleo, p.origen LIMIT 50'}:
  {title:'1 · Núcleos del trayecto',guide:'El campo id identifica el nodo del visor. El campo nucleo indica la referencia del catálogo.',
   query:'MATCH (n:Nucleo) RETURN n.nucleo, n.titulo, n.voz, n.estado'},
  {title:'2 · ¿Qué conecta estos nodos?',guide:'[r] recorre todas las clases de aristas visibles en la dirección indicada. Revisá su procedencia.',
   query:'MATCH (a)-[r]->(b) RETURN a.titulo, r.clase, r.titulo, b.titulo, r.procedencia'},
  paseo?{title:'3 · Transiciones guiadas',guide:'Las preguntas libres tienen otra clase de relación, LIBRE.',
   query:'MATCH (a:Paso)-[r:GUIADO]->(b:Paso) RETURN a.paso, r.justificacion, b.pregunta'}:
  {title:'3 · Transiciones editoriales',guide:'Las articulaciones visuales se distinguen con ARTICULACION_VISUAL.',
   query:'MATCH (a:Nucleo)-[r:CONTINUA_CON]->(b:Nucleo) RETURN a.nucleo, r.pregunta, b.nucleo'},
  {title:'4 · Conceptos vinculados',guide:'Mostrá los conceptos y sus conexiones documentales en la red antes de consultar.',
   query:'MATCH (a)-[r:DOCUMENTAL]->(c:Concepto) RETURN a.titulo, c.titulo, r.referencia'},
  {title:'5 · Partes de una FAQ',guide:'Desplegá una ficha con partes breves. FAQ_VISUAL describe su presentación.',
   query:'MATCH (f:Ficha)-[:FAQ_VISUAL]->(p:ParteFAQ) RETURN f.titulo, p.titulo, p.subunidad'}
 ];
}

// El catálogo conserva su editor, sus plantillas y sus acciones de ampliación.
export function mountVisiblePlayground(panel,{origin,items,identity,snapshot,selected,reveal,load,catalog=true}){
 const doc=panel.ownerDocument,container=doc.createElement('div');
 const modes=doc.createElement('div'),legacy=doc.createElement('div');
 modes.className='cypher-modes';
 if(catalog){
  const summary=panel.querySelector('summary');
  legacy.append(...Array.from(panel.childNodes).filter(n=>n!==summary));
  panel.append(modes,legacy);
 }
 panel.append(container);
 function switchMode(local){
  container.hidden=!local;legacy.hidden=local;
  for(const button of modes.children)button.setAttribute('aria-pressed',String((button===modes.firstChild)===local));
 }
 if(catalog){
  for(const [title,local] of [['Grafo visible',true],['Catálogo semántico',false]]){
   const button=doc.createElement('button');button.type='button';button.textContent=title;
   button.addEventListener('click',()=>switchMode(local));modes.append(button);
  }
 }
 switchMode(true);
 const view=mountGraphPlayground(container,{},{
  collection:'visible',name:origin==='paseos'?'Paseos':'Investigación',schema:schemaFor(origin),examples:visibleExamples(origin),
  scopes:[{id:'visible',title:'Grafo visible',note:'La consulta incluye las ramas desplegadas y los filtros activos. Las conexiones visuales y documentales conservan su clase.'}],
  build:()=>buildVisibleQueryGraph({origin,items,identity,...snapshot()}),selected,reveal,load
 });
 return {
  open(){panel.open=true;panel.scrollIntoView({block:'nearest'});(container.hidden?legacy:container).querySelector('textarea')?.focus({preventScroll:true});},
  showCatalog(){if(catalog)switchMode(false);},
  refresh:view.refresh,
  destroy(){view.destroy();container.remove();modes.remove();if(catalog)legacy.replaceWith(...legacy.childNodes);else panel.remove();}
 };
}
