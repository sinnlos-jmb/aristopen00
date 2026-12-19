import {loadArgumentPilot} from './labArgumentView.js';
import {fetchLabJSON} from '../lab/labCorpus.js';
import {loadStructure,structureExample} from '../lab/bookContext.js';
import {buildIntegratedEducation} from '../lab/educationIntegrated.js';
import {EDUCATION_PILOT} from '../bot/educationPilotData.js';
import {buildErgonSheet} from '../lab/ergonComparativeSheet.js';
import {editions,documents,loadMaps} from '../lab/freeSources.js';
import {buildFreeGraph} from '../lab/freeGraph.js';
import {mountGraphPlayground,selectionQuery} from '../lab/graphPlayground.js';
import {mountFreeDialogue} from '../lab/freeDialogue.js';
import {networkExamples,owensExample} from '../lab/graphExamples.js';

export async function loadFreeGraph(store,signal){
 const [{m,base},data,entries,readings]=await Promise.all([
  loadArgumentPilot(signal),fetchLabJSON('/lab/ficha-ergon-comparativa.json',signal),
  Promise.all(Object.entries(editions).map(async ([k,file])=>[k,await fetchLabJSON('/lab/'+file+'.json',signal)])),
  Promise.all(documents.map(async id=>{
   try{return [id,await fetchLabJSON('/grafos/textos/js/data/'+id+'.json',signal)];}
   catch(e){signal.throwIfAborted();return [id,null];}
  }))
 ]);
 signal.throwIfAborted();
 const {corpus,documentary:{check}}=base;
 const [structure,maps]=await Promise.all([loadStructure(corpus.lectura,signal),loadMaps(readings,signal)]);
 signal.throwIfAborted();
 const education=buildIntegratedEducation({...corpus,data:EDUCATION_PILOT,check});
 const ergon=buildErgonSheet({data,argument:m,base});
 return buildFreeGraph({corpus,check,structure,education,ergon,editorial:Object.fromEntries(entries),readings,maps,store});
}

function add(p,tag,text,cls){
 const el=p.ownerDocument.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;p.append(el);return el;
}
function button(p,text,fn){
 const el=add(p,'button',text);el.type='button';el.addEventListener('click',fn);return el;
}
const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();

export function mountFreeGraph(host,graph,signal,options={}){
 const info=add(host,'details',null,'agora-cypher');
 add(info,'summary','Buscar en el catálogo · '+graph.nodes.size+' nodos · '+graph.edges.size+' aristas');
 add(info,'p','Elegí un tipo o buscá por palabra, ancla o identificador. Podés comenzar por un solo nodo y abrirlo con doble clic.');
 const tools=add(info,'div',null,'tools');
 const type=add(tools,'select');type.setAttribute('aria-label','Tipo de nodo');
 add(type,'option','Todos los tipos').value='';
 for(const k of graph.schema.labels)add(type,'option',k+' · '+graph.counts.get(k)).value=k;
 const search=add(tools,'input');search.type='search';search.placeholder='Ej. función, θειότερον, n15…';search.setAttribute('aria-label','Buscar en la base');
 const hits=add(tools,'select');hits.setAttribute('aria-label','Resultados de búsqueda');
 const count=add(info,'p',null,'small');
 const index=[...graph.nodes.values()].map(n=>[n,normalize(JSON.stringify(n.props))]);
 function find(){
  const term=normalize(search.value.trim());
  const results=index.filter(([n,t])=>(!type.value||n.label===type.value)&&t.includes(term));
  hits.replaceChildren();
  for(const [n] of results.slice(0,100)){
   const p=n.props;
   add(hits,'option',n.label+' · '+String(p.titulo||p.lema||p.texto||p.forma||p.id).slice(0,80)+' · '+p.id).value=n.key;
  }
  count.textContent=results.length+' coincidencias'+(results.length>100?' · primeras 100. Refiná la búsqueda.':'');
  start.disabled=!results.length;
 }
 const start=button(tools,'Explorar nodo',()=>{
  const q=selectionQuery(graph,hits.value);
  if(q){pg.prepare(q);pg.execute();}
 });
 type.addEventListener('change',find);search.addEventListener('input',find);find();
 if(graph.issues.length){
  const warnings=add(info,'details');add(warnings,'summary','Referencias o lecturas sin resolver · '+graph.issues.length);
  add(warnings,'pre',JSON.stringify(graph.issues,null,2));
 }
 let selected=null;
 const dialogue=host.ownerDocument.createElement('div');
 const chat=mountFreeDialogue(dialogue,graph,{signal,request:options.request});
 const galleryExamples=[...networkExamples.libre];
 if(graph.nodes.has('mapa:owens-5:a_ergon'))galleryExamples.push(owensExample);
 const pg=mountGraphPlayground(host,{},{
  name:'base de conocimiento',collection:'libre',galleryExamples,examples:[...galleryExamples,structureExample],
  schema:graph.schema,build:()=>graph,selected:()=>selected,load:options.load,
  scopes:[{id:'catalogo',title:'Catálogo global',note:'La consulta parte de toda la base cargada. La pregunta al modelo parte de la red que dejes desplegada.'}],
  dialogue,onFocus:key=>{selected=key;},onProjection:view=>{if(!view)selected=null;chat.update(view);}
 });
 pg.execute();
 return pg;
}

export function createLabFreePlaygroundView(App){
 const el=document.createElement('div');el.className='view-lab scrollable has-scroll education-integrated';
 const content=add(el,'div',null,'ei-content free-playground');
 add(content,'p','Laboratorio · Grafos y conceptos · 22.7b.4b.2','eyebrow');
 add(content,'h1','Playground libre');
 add(content,'p','Consultá el Libro I y las fuentes vinculadas. Las macrounidades son una propuesta editorial. Los momentos conservan su origen registrado o propuesto.');
 const legacy=add(content,'a','Abrir el Visor universal');legacy.href='#/lab/visor-grafos';
 const status=add(content,'p','Comprobando las fuentes…','status');status.setAttribute('role','status');
 const panel=add(content,'section'),controller=new AbortController(),{signal}=controller;
 let mounted=null;
 const ready=loadFreeGraph(App.S,signal).then(graph=>{
  if(signal.aborted)return;
  mounted=mountFreeGraph(panel,graph,signal);
  status.textContent='Revisión '+graph.revision.slice(0,12)+' · '+graph.counts.get('Macrounidad')+' macrounidades · '+graph.counts.get('Unidad')+' unidades · '+graph.counts.get('Subunidad')+' subunidades · '+graph.counts.get('Nucleo')+' núcleos'+(graph.issues.length?' · Revisá las incidencias en el catálogo.':'');
 }).catch(e=>{
  if(signal.aborted)return;
  panel.replaceChildren();status.textContent='No se pudo abrir el catálogo. '+e.message;status.setAttribute('role','alert');
 });
 return {el,ready,destroy(){controller.abort();mounted?.destroy();panel.replaceChildren();}};
}
