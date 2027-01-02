import {consultasCierre} from '../lab/cierreII.js'
import {consultasFichas} from '../lab/fichasII.js'
import {consultasConexiones} from '../lab/conexionesII.js'
import {consultasManifestaciones} from '../lab/manifestacionesII.js'
import {consultasLecturas} from '../lab/lecturasII.js'
import {consultasLexico} from '../lab/lexicoII.js'
import {consultasArgumentos} from '../lab/argumentosII.js'
import {ejemplosII} from '../lab/estructuraII.js'
import {cargarConjunta,cobertura,lectorConjunto} from '../lab/consultaConjunta.js';
import {ejemplosEN} from '../lab/entreLibros.js';
import {cargarNotas} from '../lab/notasLaterales.js';
import {mountEntityGuide} from '../lab/entityGuide.js';
import {ejemploTiempo} from '../lab/duracionI0727.js';
import {loadArgumentPilot} from './labArgumentView.js';
import {fetchLabJSON} from '../lab/revisionI0727.js';
import {loadStructure,structureExample} from '../lab/bookContext.js';
import {buildIntegratedEducation} from '../lab/educationIntegrated.js';
import {EDUCATION_PILOT} from '../bot/educationPilotData.js';
import {buildErgonSheet} from '../lab/ergonComparativeSheet.js';
import {editions,documents,loadMaps} from '../lab/freeSources.js';
import {buildFreeGraph} from '../lab/freeGraph.js';
import {runGraphQuery} from '../lab/graphQuery.js';
import {mountResultGraph} from '../lab/graphResult.js';
import {cargarCytoscape} from '../lab/cytoscapeLoader.js';
import {mountFreeDialogue} from '../lab/freeDialogue.js';
import {fundamentals,models,readCommand,initialPath,bookInventory} from '../lab/firstQueries.js';

export async function loadFreeGraph(store,signal){
 const [{m,base},data,entries,readings,notas]=await Promise.all([
  loadArgumentPilot(signal),fetchLabJSON('/lab/ficha-ergon-comparativa.json',signal),
  Promise.all(Object.entries(editions).map(async ([k,file])=>[k,await fetchLabJSON('/lab/'+file+'.json',signal)])),
  Promise.all(documents.map(async id=>{
   try{return [id,await fetchLabJSON('/grafos/textos/js/data/'+id+'.json',signal)];}
   catch(e){signal.throwIfAborted();return [id,null];}
  })),cargarNotas()
 ]);
 signal.throwIfAborted();
 const {corpus,documentary:{check}}=base;
 const [structure,maps]=await Promise.all([loadStructure(corpus.lectura,signal),loadMaps(readings,signal)]);
 signal.throwIfAborted();
 const education=buildIntegratedEducation({...corpus,data:EDUCATION_PILOT,check});
 const ergon=buildErgonSheet({data,argument:m,base});
 return buildFreeGraph({corpus,check,structure,education,ergon,notas,editorial:Object.fromEntries(entries),readings,maps,store});
}

function add(p,tag,text,cls){
 const el=p.ownerDocument.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;p.append(el);return el;
}
function button(p,text,fn){
 const el=add(p,'button',text);el.type='button';el.addEventListener('click',fn);return el;
}
function inventory(host,graph,info){
 const box=add(host,'details',null,'first-menu');
 add(box,'summary','Cómo se organiza la obra');
 const {groups,books,complete}=info;
 add(box,'p',graph.revisiones?cobertura(graph):groups.length
  ? 'En la base cargada hay '+groups.length+' superunidades que agrupan '+books+' libros. El texto bilingüe disponible corresponde al Libro I.'
  : 'Esta lectura no trajo superunidades. Podés explorar el Libro I y los sentidos.');
 if(groups.length&&!complete)add(box,'p','La distribución recibida difiere del mapa de seis grupos y diez libros. Revisá los libros listados.');
 const items=add(box,'ul');
 for(const s of groups)add(items,'li',s.id+' · '+s.title+' ('+s.books.join(', ')+')');
 const total=k=>graph.counts.get(k)||0;
 add(box,'p',(graph.estructuraII?'En la consulta conjunta, las ':'En el Libro I, las ')+total('Macrounidad')+' macrounidades propuestas agrupan '+total('Unidad')+
  ' unidades. Sus '+total('Momento')+' momentos organizan '+total('Subunidad')+' subunidades o pasajes.');
 add(box,'p','Una palabra puede tener varios sentidos. Cada uso concreto en el texto se llama manifestación. Al abrir un uso podés seguirlo hasta su pasaje.');
 add(box,'p','Revisión de lectura · '+graph.revision.slice(0,12),'small');
 if(graph.issues.length){
  const issues=add(box,'details');add(issues,'summary','Fuentes o referencias por revisar ('+graph.issues.length+')');
  add(issues,'pre',JSON.stringify(graph.issues,null,2));
 }
}
function rowsView(host,result){
 const box=add(host,'details',null,'first-menu');
 add(box,'summary','Ver tabla de resultados ('+result.rows.length+')');
 const wrap=add(box,'div',null,'first-scroll');
 const table=add(wrap,'table'),head=add(add(table,'thead'),'tr'),body=add(table,'tbody');
 for(const col of result.columns)add(head,'th',col);
 for(const row of result.rows){
  const tr=add(body,'tr');
  for(const col of result.columns){
   const v=row[col],td=add(tr,'td');
   if(v&&typeof v==='object'){
    const d=add(td,'details');add(d,'summary',v.titulo||v.id||'Ver datos');add(d,'pre',JSON.stringify(v,null,2));
   }else td.textContent=String(v??'—');
  }
 }
}
export function mountFreeGraph(host,graph,signal,options={}){
 const root=add(host,'div',null,'agora-cypher first-queries');
 const catalog=bookInventory(graph);
 let view=null,closed=false,lastQuery='',lastGuide='';
 const gallery=add(root,'div',null,'first-gallery');
 add(gallery,'h2',graph.revisiones?'Referencias entre libros':'Grafos para explorar');
 if(graph.revisiones){
  add(gallery,'p',cobertura(graph));
  const revisions=add(gallery,'details');
  add(revisions,'summary','Revisiones de la consulta');
  const pre=add(revisions,'pre',JSON.stringify({conjunta:graph.revision,...graph.revisiones},null,2));
  pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';
 }
 const links=add(gallery,'div',null,'tools');
 const buttons=new Map();
 const galleryItems=graph.revisiones?(graph.estructuraII?[...ejemplosEN,...ejemplosII,...(graph.argumentosII?consultasArgumentos:[]),...(graph.lexicoII?consultasLexico:[]),...(graph.lecturasII?consultasLecturas:[]),...(graph.manifestacionesII?consultasManifestaciones:[]),...(graph.conexionesII?consultasConexiones:[]),...(graph.fichasII?consultasFichas:[]),...(graph.cierreII?consultasCierre:[])]:ejemplosEN):graph.nodes.has('enigma:duracion.bondad')?[...fundamentals,ejemploTiempo]:fundamentals;
 for(const model of galleryItems){
  const btn=button(links,model.title,()=>run(model.query,model.guide));
  if(model===fundamentals[2]&&!catalog.groups.length)btn.hidden=true;
  buttons.set(model,btn);
 }
 mountEntityGuide(root,graph,(query,guide,launch)=>{
  if(closed)return;
  if(launch)run(query,guide);
  else {prepare(query);feedback.textContent='Consulta lista para editar. Ejecutá para ver el resultado.';}
  area.focus();area.scrollIntoView?.({block:'nearest'});
 });
 const form=add(root,'div',null,'first-editor');
 const label=add(form,'label','Consulta Cypher');
 const area=add(label,'textarea');
 area.rows=2;area.maxLength=2500;area.spellcheck=false;area.placeholder='Escribí una consulta, ? o ejemplos';
 function fitEditor(){
  if(!area.clientWidth)return;
  area.style.height='auto';
  area.style.height=(area.scrollHeight+3)+'px';
 }
 const win=host.ownerDocument?.defaultView;
 win?.addEventListener('agora:reading-size',fitEditor);
 const go=button(form,'Ejecutar',()=>execute());
 go.className='first-run';
 const helper=add(root,'div',null,'first-hint');
 add(helper,'span','Escribí');
 button(helper,'?',()=>run('?'));
 add(helper,'span','para aprender Cypher o');
 button(helper,'ejemplos',()=>run('ejemplos'));
 add(helper,'span','para probar consultas.');
 const feedback=add(root,'p','','first-feedback');feedback.setAttribute('role','status');
 const output=add(root,'section');
 const rows=add(root,'div');
 const talk=add(root,'details',null,'first-menu');
 add(talk,'summary','Preguntar a la IA sobre este grafo');
 const chat=mountFreeDialogue(talk,graph,{signal,request:options.request,verificar:options.verificar});
 inventory(root,graph,catalog);
 function reset(){
  view?.destroy();view=null;chat.update(null);
  talk.hidden=true;output.replaceChildren();rows.replaceChildren();feedback.textContent='';
  for(const b of buttons.values())b.setAttribute('aria-pressed','false');
 }
 function prepare(query){
  if(closed)return;
  reset();area.value=query;fitEditor();area.focus();
 }
 function run(query,guide=''){
  if(closed)return;
  area.value=query;fitEditor();execute(guide);
 }
 function explain(command){
  const box=add(output,'section',null,'first-help');
  if(command==='?'){
   add(box,'h2','Cómo leer una consulta');
   add(box,'p','Un nodo representa algo que podés abrir, como una palabra o un sentido. Una flecha muestra la relación entre dos nodos.');
   add(box,'pre',fundamentals[0].query);
   const steps=add(box,'ol');
   for(const line of [
    'MATCH busca un patrón. (c:Concepto) llama c a un concepto. (s:Sentido) llama s a un sentido.',
    'La flecha -[:REGISTRA_SENTIDO]-> va del concepto al sentido que tiene registrado.',
    "WHERE elige el concepto por su identificador. Cambiá 'estatico:logos' por 'estatico:arete' para probar con virtud.",
    'RETURN indica qué columnas leer en la tabla. El grafo muestra los nodos y las flechas de cada camino encontrado.',
    'LIMIT 5 al final permite ver hasta cinco filas. Se muestran 20 por defecto y hasta 50 si lo pedís.'
   ])add(steps,'li',line);
   add(box,'p','Respetá las mayúsculas de las etiquetas y usá comillas simples para el texto. Podés recorrer una flecha al revés con <-[:REGISTRA_SENTIDO]-. Las consultas son de solo lectura.');
   button(box,'Probar con lógos',()=>run(fundamentals[0].query,fundamentals[0].guide));
   button(box,'Ver ejemplos',()=>run('ejemplos'));
  }else{
   add(box,'h2','Ejemplos para adaptar');
   for(const m of graph.revisiones?[...galleryItems,...models]:models){
    if(m===fundamentals[2]&&!catalog.groups.length)continue;
    const item=add(box,'article');add(item,'h3',m.title);add(item,'p',m.guide);
    add(item,'pre',m.query);button(item,'Probar y editar',()=>{run(m.query,m.guide);area.focus();});
   }
  }
  if(lastQuery)button(box,'Volver a la última consulta',()=>run(lastQuery,lastGuide));
 }
 function execute(guide=''){
  if(closed)return;
  const q=area.value.trim();reset();
  const command=readCommand(q);
  if(command!=='query'){explain(command);return;}
  if(!q){feedback.textContent='Elegí un grafo o escribí ejemplos para empezar.';return;}
  try{
   const r=runGraphQuery(q,graph);
   if(!r.rows.length&&graph.revisiones&&ejemplosEN.some(m=>m.query===q)){
    feedback.textContent=q===ejemplosEN[1].query?'El Libro II solo tiene índice.':'Todavía no hay referencias publicadas para esta consulta.';
    return;
   }
   if(!r.rows.length){feedback.textContent='Sin resultados. Revisá el identificador y las mayúsculas o probá otro ejemplo.';return;}
   const match=galleryItems.find(m=>m.query===q);
   if(match)buttons.get(match).setAttribute('aria-pressed','true');
   lastQuery=q;lastGuide=typeof guide==='string'&&guide?guide:match?.guide||'';
   feedback.textContent=(r.truncated?'Se muestran '+r.rows.length+' de '+r.total+' filas. ':'')+
    (lastGuide||'Clic para leer. Doble clic para abrir o cerrar conexiones.');
   view=mountResultGraph(output,r,graph,{auto:true,beginner:true,expandAlong:initialPath(graph,r),
    load:options.load||cargarCytoscape,onProjection:snapshot=>chat.update(snapshot)});
   if(options.leer){
    const cortes=[...new Set(r.nodes.flatMap(n=>n.props.libro!==2?[]:n.label==='Subunidad'?[n]:['Proposicion','Ocurrencia','Sintagma','Manifestacion','Evidencia','Conexion'].includes(n.label)&&n.props.subunidad?[graph.nodes.get('subunidad:'+n.props.subunidad)]:[]).filter(Boolean))]
    if(cortes.length){
     const nav=add(rows,'div',null,'tools')
     const lista=add(nav,'select')
     lista.setAttribute('aria-label','Recorte bilingüe de II.1')
     lista.style.maxWidth='100%'
     for(const {props:s} of cortes)add(lista,'option','II.1 · S'+String(s.orden).padStart(2,'0')+' · '+s.titulo).value=s.id
     const abrir=button(nav,'Leer recorte',()=>options.leer(lista.value,abrir))
    }
    const refs=new Set(r.nodes.filter(n=>n.label==='Parrafo'||n.label==='Evidencia'||n.label==='Parada').map(n=>n.props.ref).filter(k=>/^EN:[12]:p[1-9]\d*$/.test(k)));
    if(refs.size){
     const bar=add(rows,'div',null,'tools');
     add(bar,'span','Abrir texto bilingüe');
     for(const ref of refs){
      const btn=button(bar,ref,()=>options.leer(ref,btn));
     }
    }
   }
   if(graph.revisiones){
    const parrafos=r.nodes.filter(n=>n.label==='Parrafo');
    if(parrafos.length===2&&parrafos[0].props.libro!==parrafos[1].props.libro){
     const lectura=add(rows,'details',null,'first-menu');
     add(lectura,'summary','Cotejar los dos párrafos completos');
     for(const {props:p} of parrafos.sort((a,b)=>a.props.libro-b.props.libro)){
      add(lectura,'h3',p.titulo);
      const par=add(lectura,'div');
      par.style.cssText='display:flex;flex-wrap:wrap;gap:1.25rem;line-height:1.6';
      for(const lang of ['es','gr']){
       const texto=add(par,'p',p[lang]);
       texto.lang=lang==='es'?'es':'grc';
       texto.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;min-width:0;flex:'+(lang==='es'?'3 1 18rem':'2 1 12rem;font-size:calc(1em - 1pt)');
      }
     }
    }
   }
   rowsView(rows,r);talk.hidden=false;
  }catch(e){reset();feedback.textContent='No se pudo ejecutar. '+e.message+' Escribí ? para ver la ayuda.';}
 }
 area.addEventListener('input',()=>{fitEditor();reset();feedback.textContent='Ejecutá para ver el resultado.';});
 area.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey&&(e.ctrlKey||e.metaKey||readCommand(area.value)!=='query')){
   e.preventDefault();execute();
  }
 });
 run(galleryItems[0].query);
 return {prepare,execute,destroy(){if(!closed){closed=true;win?.removeEventListener('agora:reading-size',fitEditor);reset();}}};
}
export function createLabFreePlaygroundView(App){
 const el=document.createElement('div');el.className='view-lab scrollable has-scroll education-integrated';
 const content=add(el,'div',null,'ei-content free-playground');
 add(content,'h1','Playground libre');
 const status=add(content,'p','Comprobando las fuentes…','status');status.setAttribute('role','status');
 const toolbar=add(content,'div',null,'tools');
 const panel=add(content,'section'),controller=new AbortController(),{signal}=controller;
 let mounted=null,session;
 const ready=loadFreeGraph(App.S,signal).then(graph=>{
  if(signal.aborted)return;
  const uno=button(toolbar,'Libro I',()=>mostrar(null));
  const ambos=button(toolbar,'Consulta conjunta I–II',async()=>{
   ambos.disabled=true;
   status.hidden=false;status.textContent='Contrastando las revisiones…';
   try{
    const datos=await cargarConjunta(graph,App.S,signal);
    if(!signal.aborted)mostrar(datos);
   }catch(e){
    if(signal.aborted)return;
    status.hidden=false;status.textContent='No se pudo abrir la consulta conjunta. '+e.message;
    ambos.disabled=false;
   }
  });
  function mostrar(datos){
   const next=new AbortController();
   const child=add(panel,'div');
   let nueva;
   try{
    nueva=mountFreeGraph(child,datos?.graph||graph,next.signal,datos?{
     verificar:datos.verificar,leer:lectorConjunto(datos,next.signal)
    }:{});
   }catch(e){child.remove();next.abort();throw e;}
   session?.abort();mounted?.destroy();
   for(const prev of [...panel.children])if(prev!==child)prev.remove();
   mounted=nueva;session=next;
   status.hidden=true;
   uno.disabled=!datos;ambos.disabled=!!datos;
   uno.setAttribute('aria-pressed',String(!datos));ambos.setAttribute('aria-pressed',String(!!datos));
  }
  mostrar(null);
 }).catch(e=>{
  if(signal.aborted)return;
  panel.replaceChildren();status.textContent='No se pudo abrir el catálogo. '+e.message;status.setAttribute('role','alert');
 });
 return {el,ready,destroy(){controller.abort();session?.abort();mounted?.destroy();panel.replaceChildren();}};
}
