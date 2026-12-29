import {incorporar,consultas} from './formacionDeseo.js';
import {addBookContext,structureExample,structureLabels,structureRelations} from './bookContext.js';
import {projectSheetNetwork,nucleusId} from './educationSheetNetwork.js';
import {mountGraphPlayground} from './graphPlayground.js';

const labels={ficha:'Ficha',nucleo:'Nucleo',manifestacion:'Manifestacion'};
const types={
 composicion:'SUBFICHA',uso:'REMITE_A_NUCLEO',manifestacion:'CONTIENE_MANIFESTACION',
 relacion:'RELACION_CONTEXTUAL',transicion:'CONTINUA_CON'
};
const schema={
 labels:[...Object.values(labels),'Paso','Concepto','Evidencia','Articulacion','Proposicion','Interrogante',...structureLabels],
 relations:[...Object.values(types),'CONTIENE_PASO','MANIFIESTA','FUNDAMENTADO_EN',...structureRelations,'SE_APOYA_EN','USA_ARTICULACION','CONTIENE_PROPOSICION','ABRE_PREGUNTA']
};
export const EDUCATION_EXAMPLES=[
 {title:'1 · Subfichas compartidas',guide:'Buscá los dos caminos que llegan a Formación del oyente en la ficha completa.',
  query:"MATCH (f:Ficha)-[:SUBFICHA]->(s:Ficha) WHERE s.id = 'ficha:piloto.educacion-ciudad.oyente' RETURN f.titulo, s.titulo"},
 {title:'2 · Un núcleo, dos funciones',guide:'En la ficha completa, compará el papel de n15 al comenzar y al cerrar el recorrido.',
  query:"MATCH (p:Paso)-[r:REMITE_A_NUCLEO]->(n:Nucleo) WHERE n.id = 'n15' RETURN p.id, p.titulo, r.rol, n.id"},
 {title:'3 · De la ficha a sus núcleos',guide:'Desplegá una subficha para probar este ejemplo en la red visible. Cada vínculo reúne los usos de sus pasos.',
  query:'MATCH (f:Ficha)-[r:REMITE_A_NUCLEO]->(n:Nucleo) RETURN f.titulo, r.roles, n.id, n.titulo'},
 {title:'4 · Fundamento textual',guide:'La ficha completa permite seguir cada manifestación hasta su ancla griega. Un sentido candidato queda identificado por separado.',
  query:'MATCH (c:Concepto)<-[:MANIFIESTA]-(m:Manifestacion)-[:FUNDAMENTADO_EN]->(e:Evidencia) RETURN c.titulo, m.nucleo, m.sentido, m.candidato, e.subunidad, e.ancla LIMIT 10'},
 {title:'5 · Relaciones en contexto',guide:'En la red visible se respeta el control de aristas semánticas.',
  query:'MATCH (a:Manifestacion)-[r:RELACION_CONTEXTUAL]->(b) RETURN a.titulo, r.tipo, b.titulo, r.voz, r.estado'}
];

export function buildEducationQueryGraph(net,m,{scope='catalogo',state}={}){
 if(!['catalogo','visible'].includes(scope))throw Error('Ámbito desconocido.');
 const projection=scope==='visible'?projectSheetNetwork(net,state.expanded,{semantic:state.semantic}):null;
 const nodes=new Map(),edges=new Map();
 function add(key,label,props,graphId=null){
  if(!nodes.has(key))nodes.set(key,{key,label,props,graphId});
  return key;
 }
 function link(from,to,type,props={},key=JSON.stringify([from,type,to])){
  if(!nodes.has(from)||!nodes.has(to)||edges.has(key))throw Error('Vínculo inválido en Educación.');
  edges.set(key,{key,from,to,type,props:{id:key,...props}});
 }
 for(const n of net.nodes.values()){
  if(projection&&!projection.nodes.has(n.id))continue;
  const v=n.record,props={id:n.id,titulo:n.label};
  if(n.kind==='ficha')props.interpretacion=n.interpretation;
  if(n.kind==='nucleo')Object.assign(props,{id:v.id,formulacion:v.formulacion,voz:v.voz,estado:v.estado,limite:v.limite});
  if(n.kind==='manifestacion')Object.assign(props,{local:v.id,nucleo:n.nucleus.id,concepto:v.concepto,
   rol:v.papel_local,determinacion:v.determinacion,ancla:v.ancla,sentido:v.sentido??null,candidato:v.sentido_candidato??null});
  add(n.id,labels[n.kind],props,n.id);
 }
 for(const e of net.edges.values()){
  if(projection&&!projection.edges.has(e.id))continue;
  const r=e.record,props={tipo:e.label};
  if(e.rol)Object.assign(props,{rol:e.rol,justificacion:e.justificacion,voz:'nuestra',estado:'propuesto'});
  if(e.roles)Object.assign(props,{procedencia:'derivada de los pasos',nota:'La ficha resume las referencias de sus pasos. Cada referencia se cuenta una sola vez.'});
  if(e.roles)props.roles=e.roles.map(({step,role})=>({paso:step,rol:role}));
  if(r)Object.assign(props,{tipo:r.rel||r.tipo||e.label,voz:r.voz,estado:r.estado,justificacion:r.justificacion,pregunta:r.pregunta});
  link(e.source,e.target,types[e.kind],props,e.id);
 }
 if(!projection){
  const sub=id=>add('sub:'+id,'Subunidad',{id});
  for(const [id,{step,nuclei,antecedent,supports}] of net.steps){
   const key=add('paso:'+id,'Paso',{id,titulo:step.titulo,texto:step.exposicion});
   for(const n of nuclei)link(key,nucleusId(n.id),'REMITE_A_NUCLEO',{rol:antecedent?'antecedente':'referencia'});
   for(const s of supports)link(key,sub(s.sub.id),'SE_APOYA_EN',{unidad:s.unit});
  }
  // Una evidencia del núcleo puede no citarse en ninguna manifestación.
  const evidenceId=(id,index)=>'evidencia:'+id+':'+index;
  for(const n of net.nodes.values()){
   if(n.kind!=='nucleo')continue;
   for(const [index,e] of n.record.evidencias.entries()){
    const key=evidenceId(n.record.id,index);
    add(key,'Evidencia',{id:key,subunidad:e.subunidad,parrafo:e.parrafo_local,ancla:e.gr_ancla});
    link(n.id,key,'FUNDAMENTADO_EN');
    link(key,sub(e.subunidad),'LOCALIZADO_EN');
   }
  }
  for(const n of net.nodes.values()){
   if(n.kind==='ficha'&&!n.root)for(const id of n.steps)link(n.id,'paso:'+id,'CONTIENE_PASO');
   if(n.kind!=='manifestacion')continue;
   const v=n.record,concept=add('concepto:'+v.concepto,'Concepto',{id:v.concepto,titulo:n.concept.label});
   link(n.id,concept,'MANIFIESTA');
   link(n.id,evidenceId(n.nucleus.id,v.evidencia),'FUNDAMENTADO_EN');
  }
 }
 if(!projection)incorporar(m,add,link,nodes);
 const graph={nodes,edges,schema,scope,origin:'educacion',revision:m.revision,textHash:m.textHash};
 return projection?graph:addBookContext(graph,m.structure,m.check.nodes.values(),'educacion');
}

// Comenzar por todos los nodos visibles evita abrir otra rama de una ficha compartida.
export function revealEducationNode(net,state,id){
 if(!net.nodes.has(id))return false;
 const queue=[...projectSheetNetwork(net,state.expanded).nodes];
 const parents=new Map(queue.map(key=>[key,null]));
 for(const current of queue){
  if(current===id){
   for(let p=parents.get(id);p;p=parents.get(p))state.expanded.add(p);
   state.selected=id;
   return true;
  }
  for(const e of net.branches.get(current)??[]){
   if(!parents.has(e.target)){parents.set(e.target,current);queue.push(e.target);}
  }
 }
 return false;
}

export function mountEducationCypher(root,net,m,state,session,back){
 return mountGraphPlayground(root,session,{
  name:'Educación',collection:'educacion',schema,examples:[...EDUCATION_EXAMPLES,...(m.structure?[structureExample]:[]),...(m.deseo?consultas:[])],
  scopes:[
   {id:'catalogo',title:'Ficha completa de Educación',note:'Incluye pasos, núcleos, manifestaciones, conceptos, evidencias y apoyos textuales de esta ficha. '+(m.structure?'Incluye su contexto estructural.':'Arquitectura no disponible. '+(m.structureError||''))},
   {id:'visible',title:'Grafo actualmente desplegado',note:'Solo se consultan las ramas y aristas que dejaste visibles en Red de fichas.'}
  ],
  build:scope=>buildEducationQueryGraph(net,m,{scope,state}),
  selected:()=>state.selected,
  reveal:id=>{if(revealEducationNode(net,state,id))back();}
 });
}
