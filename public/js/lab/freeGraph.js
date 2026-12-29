import {proyectarNotas} from './notasLaterales.js';
import {agregarDuracion} from './duracionI0727.js';
import {addBookContext} from './bookContext.js';
import {buildLibrary,passageText} from '../reader/text.js';
import {buildErgonQueryGraph} from './ergonQueryGraph.js';
import {buildEducationQueryGraph} from './educationCypher.js';
import {buildSheetNetwork,ROOT} from './educationSheetNetwork.js';
import {LABELS} from './thematicRoutes.js';
import {addEditorial,addTags,addReadings,addMaps} from './freeSources.js';

const nk=id=>'nucleo:'+id, mk=(id,m)=>'manifestacion:'+id+':'+m;
const concept=id=>'concepto:'+id;
const sense=(id,s)=>'sentido:'+id+':'+s;
const sub=id=>'subunidad:'+id;

// Una entidad por identidad tipada. Nunca emparejar dos registros por su título.
export function graphBuilder(revision,textHash){
 const nodes=new Map(),edges=new Map(),issues=[];
 const graph={nodes,edges,issues,revision,textHash,scope:'catalogo',origin:'libre'};
 function node(key,label,props){
  if(nodes.has(key))throw Error('Identidad repetida '+key);
  nodes.set(key,{key,label,props:{id:key,...props},graphId:null});
  return key;
 }
 function link(from,to,type,props={}){
  if(!nodes.has(from)||!nodes.has(to))throw Error('Vínculo sin resolver '+[from,type,to].join(' · '));
  const key='v:'+edges.size;
  edges.set(key,{key,from,to,type,props:{...props,...(props.id?{idOriginal:props.id}:{}),id:key}});
 }
 // Los destinos de una referencia abierta pueden no estar en la edición cargada.
 function reference(from,to,type,props){
  if(nodes.has(from)&&nodes.has(to))link(from,to,type,props);
  else issues.push({desde:from,hacia:to,tipo:type});
 }
 function finish(){
  const types=new Set(),labels=new Map();
  for(const e of edges.values()){
   if(!nodes.has(e.from)||!nodes.has(e.to))throw Error('Arista incompleta '+e.key);
   types.add(e.type);
  }
  for(const n of nodes.values()){
   n.props.uid=n.key;
   labels.set(n.label,(labels.get(n.label)||0)+1);
  }
  return {...graph,counts:labels,schema:{labels:[...labels.keys()].sort(),relations:[...types].sort()}};
 }
 return {graph,node,link,reference,finish};
}

function addSemantics({node,link,reference},check,catalog){
 const trees=check.graph;
 for(const n of trees.nodes){
  const ck=node(concept(n.uid),n.tipo==='categoria_aristotelica'?'Categoria':'Concepto',
   {...n.source,id:n.uid,titulo:n.label,gr:n.gr,arbol:n.tree,tipo:n.tipo});
  for(const s of n.source?.sentidos||[]){
   const sk=node(sense(n.uid,s.id),'Sentido',{...s,titulo:s.label||s.id,conceptoId:n.uid});
   link(ck,sk,'REGISTRA_SENTIDO');
  }
 }
 for(const {desde,hacia,tipo,uid,...r} of trees.edges)
  link(concept(desde),concept(hacia),tipo.toUpperCase(),r);
 for(const r of trees.identidades)link(concept(r.estatico),concept(r.funcional),'COMPARTE_ID',{fuente:r.fuente});
 for(const r of trees.remisiones)link(concept(r.desde),r.sentido?sense(r.hacia,r.sentido):concept(r.hacia),'REMISION_EDITORIAL',r);
 for(const r of trees.asociaciones){
  const key=r.subunidad?sub(r.subunidad):'parrafo:'+r.parrafo;
  reference(key,concept(r.concepto),r.tipo.toUpperCase(),r.source);
  if(r.source?.s)reference(key,sense(r.concepto,r.source.s),'TAG_SENTIDO');
 }
 for(const n of catalog.nucleos){
  const evidence=i=>'evidencia:'+n.id+':'+i;
  for(const [i,e] of n.evidencias.entries()){
   const k=node(evidence(i),'Evidencia',{...e,tipo:'textual',ancla:e.gr_ancla,parrafo:e.parrafo_local});
   link(nk(n.id),k,'FUNDAMENTADO_EN');
   link(k,sub(e.subunidad),'LOCALIZADO_EN');
   link(k,'parrafo:'+e.parrafo_local,'ANCLADA_EN');
  }
  for(const v of n.manifestaciones){
   const k=node(mk(n.id,v.id),'Manifestacion',{...v,id:n.id+'/'+v.id,nucleo:n.id,
    titulo:check.concepts.get(v.concepto).label,candidato:v.sentido_candidato,rol:v.papel_local});
   link(nk(n.id),k,'CONTIENE_MANIFESTACION');
   link(k,concept(v.concepto),'MANIFIESTA');
   link(k,evidence(v.evidencia),'FUNDAMENTADO_EN');
   if(v.sentido!=null)link(k,sense(v.concepto,v.sentido),'TIENE_SENTIDO');
  }
  for(const r of n.relaciones)link(mk(n.id,r.de),mk(n.id,r.a),'RELACION_CONTEXTUAL',{...r,tipo:r.rel});
 }
 for(const t of catalog.transiciones)link(nk(t.de),nk(t.a),'CONTINUA_CON',t);
 for(const h of catalog.horizontes_abiertos)link(nk(h.desde),node('horizonte:'+h.id,'Interrogante',{...h,titulo:h.pregunta}),'ABRE_PREGUNTA');
 for(const r of catalog.recorridos){
  const key=node('recorrido:'+r.id,'Recorrido',{...r,titulo:r.entrada});
  r.orden.forEach((id,i)=>link(key,nk(id),'RECORRE',{orden:i+1}));
 }
 for(const s of catalog.propuestas_sentidos||[])link(concept(s.concepto),node('propuesta:'+s.concepto+':'+s.id,'SentidoCandidato',{...s,titulo:s.label}),'PROPONE_SENTIDO');
 for(const n of catalog.notas_hermeneuticas||[]){
  const k=node('hermeneutica:'+n.id,'Nota',{...n,titulo:n.autor+' · '+n.obra,tipo:'comentarista'});
  for(const id of n.nucleos)reference(k,nk(id),'COMENTA');
 }
}

// Importar las capas propias de cada piloto. Las entidades semánticas compartidas
// ya proceden del catálogo completo, incluidas las evidencias de cada núcleo.
export function addPilots({graph,node,link},education,ergon){
 const edu=buildEducationQueryGraph(buildSheetNetwork(education,LABELS),education);
 const erg=buildErgonQueryGraph(ergon);
 for(const g of [edu,erg]){
  if(g.revision!==graph.revision||g.textHash!==graph.textHash)throw Error('Pilotos de distinta revisión.');
  const keys=new Map(),imported=new Set();
  for(const {key,label,props} of g.nodes.values()){
   let target=key;
   if(label==='Subunidad')target=sub(props.id);
   else if(g===erg&&label==='Evidencia'&&key.startsWith('evidencia:nucleo:')&&graph.nodes.has(key.replace('evidencia:nucleo:','evidencia:')))target=key.replace('evidencia:nucleo:','evidencia:');
   else if(label==='Manifestacion'&&g===edu)target=mk(props.nucleo,props.local);
   else if(label==='Momento')target='momento:registrado:'+props.unidad+':'+props.id;
   else if(!graph.nodes.has(key)){
    node(key,label,{...props});imported.add(key);
   }
   keys.set(key,target);
  }
  for(const {from,to,type,props} of g.edges.values()){
   if(imported.has(from)||imported.has(to))link(keys.get(from),keys.get(to),type,props);
  }
 }
 link('faq:'+education.faq.id,ROOT,'EXPLICADA_POR');
 for(const {step,exam} of education.steps){
  for(const id of step.notas_laterales){
   const n=education.notes[id];
   link('paso:'+step.id,node('nota:'+id,'Nota',{...n,id,estado:'editorial preliminar'}),'TIENE_NOTA');
  }
  link('paso:'+step.id,node('examen:'+step.id,'Examen',{titulo:exam.question}),'EXAMINA');
 }
 for(const h of ergon.horizons)link(ergon.root,node('ergon:'+h.id,'Interrogante',{...h,titulo:h.pregunta}),'ABRE_PREGUNTA');
 for(const q of ergon.exams)link(ergon.root,node('ergon:examen:'+q.id,'Examen',{id:q.id,titulo:q.pregunta}),'EXAMINA');
 if(graph.nodes.has('fuente.en'))link('fuente.en','libro:EN.I','DOCUMENTA');
}

export function buildFreeGraph({corpus,check,structure,education,ergon,editorial,readings,maps=[],store,notas}){
 const {lectura,book,catalog}=corpus;
 const b=graphBuilder(lectura.revision,lectura.sha256_texto),{graph,node,link}=b;
 if(catalog.revision_catalogo!==graph.revision||catalog.texto.sha256!==graph.textHash||check.graph.revision!==graph.revision)
  throw Error('No se pueden combinar catálogos de distinta revisión.');
 for(const {evidencias,manifestaciones,relaciones,...n} of catalog.nucleos)
  node(nk(n.id),'Nucleo',{...n,titulo:LABELS[n.id]||n.titulo||n.formulacion});
 addBookContext(graph,structure,catalog.nucleos);
 const lib=buildLibrary([book],{repo:{libroTagueado:()=>book.id},SUB:Object.fromEntries(structure.subs)});
 graph.issues.push(...lib.issues);
 for(const [id,p] of check.paragraphs)
  node('parrafo:'+id,'Parrafo',{id:String(id),titulo:'EN I · §'+id,es:p.es,gr:p.gr,capitulo:p.chapter});
 for(const p of Object.values(lib.passages)){
  const record=graph.nodes.get(sub(p.id));
  for(const lang of ['es','gr'])record.props[lang]=passageText(book,p,lang);
  for(const id of new Set([...p.es,...p.gr].map(r=>r.paragraph)))link(record.key,'parrafo:'+id,'EN_PARRAFO');
 }
 addSemantics(b,check,catalog);
 addTags(b,lectura,store);
 addEditorial(b,editorial);
 addPilots(b,education,ergon);
 if(lectura.edicion_lectura?.id==='EN.I.7.27.M1'){
  const {atributos,nodos,aristas}=lectura.red_editorial;
  for(const {id,props} of atributos){
   const item=graph.nodes.get(id);
   if(!item)throw Error('Falta el destino editorial '+id);
   Object.assign(item.props,structuredClone(props));
  }
  for(const {id,tipo,props} of nodos){
   if(id==='lex.grc.kalos_adv'&&graph.nodes.has(id)){
    const n=graph.nodes.get(id);
    if(n.label!==tipo||n.props.lema!==props.lema||n.props.categoria!==props.categoria)throw Error('Revisá καλῶς');
    Object.assign(n.props,structuredClone(props));
   }else node(id,tipo,structuredClone(props));
  }
  for(const {de,a,rel,props} of aristas)link(de,a,rel,props);
 }else if(lectura.edicion_lectura?.id==='EN.I.7.27.r01')agregarDuracion(b);
 addReadings(b,readings);addMaps(b,maps);
 const library=node('biblioteca','Biblioteca',{titulo:'Fuentes textuales y comentarios'});
 for(const n of graph.nodes.values())if(n.label==='Fuente')link(library,n.key,'REUNE_FUENTE');
 for(const n of catalog.nucleos)if(n.id==='n17')for(const f of n.preguntas||[])if(graph.nodes.has('faq:'+f))link('faq:'+f,nk(n.id),'REMITE_A_NUCLEO');
 proyectarNotas(b,notas);
 return b.finish();
}
