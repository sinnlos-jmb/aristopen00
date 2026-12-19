import {mountResultGraph} from './graphResult.js';
import {networkExamples} from './graphExamples.js';
import {runGraphQuery} from './graphQuery.js';
import {cargarCytoscape} from './cytoscapeLoader.js';
const add=(p,tag,text,cls)=>{const n=p.ownerDocument.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;p.append(n);return n;};
const button=(p,label,fn)=>{const b=add(p,'button',label);b.type='button';b.addEventListener('click',fn);return b;};
const display=x=>x==null?'—':typeof x==='object'?JSON.stringify(x,null,2):String(x);
function literal(id){
 return "'"+String(id).replaceAll('\\','\\\\').replaceAll("'","\\'")+"'";
}

export function selectionQuery(graph,id){
 const node=graph.nodes.get(id);
 if(node?.props.uid&&graph.origin==='libre')return 'MATCH (n:'+node.label+') WHERE n.uid = '+literal(node.key)+' RETURN n';
 if(node)return 'MATCH (n:'+node.label+') WHERE n.id = '+literal(node.props.id)+' RETURN n';
 const edge=graph.edges.get(id);
 if(edge)return 'MATCH (a)-[r:'+edge.type+']->(b) WHERE r.id = '+literal(edge.props.id)+' RETURN a, r, b';
 return null;
}

// Una instancia por visor. El proveedor proyecta el estado actual al ejecutar.
export function mountGraphPlayground(host,session,{name,scopes,examples,collection,galleryExamples,schema,build,selected,reveal,onProjection,onFocus,dialogue,load=cargarCytoscape}){
 const root=add(host,'section',null,'agora-cypher');
 let disposed=false,preview=null;
 function resetPreview(){preview?.destroy();preview=null;onProjection?.(null);}
 add(root,'h2','Cypher Playground · '+name);
 add(root,'p','Subconjunto local de Cypher de solo lectura. Las consultas recorren vínculos existentes y se ejecutan en este navegador.');
 const controls=add(root,'div',null,'tools');
 const scope=add(add(controls,'label','Ámbito '),'select');
 for(const item of scopes)add(scope,'option',item.title).value=item.id;
 scope.value=session.scope??scopes[0].id;
 scope.disabled=scopes.length===1;
 const scopeNote=add(root,'p',null,'small');
 function describeScope(){
  session.scope=scope.value;
  scopeNote.textContent=scopes.find(x=>x.id===scope.value).note;
 }
 describeScope();
 const gallery=add(root,'div',null,'result-gallery');
 add(gallery,'strong','Grafos para explorar');
 add(gallery,'p',collection==='libre'?'Cada ejemplo consulta la base completa. Hacé doble clic sobre un nodo para explorar sus vecinos.':scopes.length>1?'Estos ejemplos abren la ficha completa. Elegí uno para ejecutar la consulta y ver el grafo.':'Estos ejemplos recorren las aristas del grafo visible.','small');
 const choices=add(gallery,'div',null,'tools');
 const guidance=add(gallery,'p','','small');
 for(const example of galleryExamples||networkExamples[collection]||networkExamples.visible){
  const b=button(choices,example.title,()=>{
   scope.value=scopes[0].id;describeScope();prepare(example.query);
   tutorials.open=false;guidance.textContent=example.guide;
   execute();
   output.scrollIntoView?.({block:'start'});
  });
  b.title=example.guide;
 }
 const tutorials=add(root,'details');
 add(tutorials,'summary','Tutorial interactivo · '+examples.length+' consultas');
 tutorials.open=scopes.length>1;
 for(const ex of examples){
  const d=add(tutorials,'details');
  add(d,'summary',ex.title);add(d,'p',ex.guide);add(d,'pre',ex.query);
  button(d,'Cargar ejemplo',()=>prepare(ex.query));
 }
 const help=add(root,'details');
 add(help,'summary','Esquema y sintaxis admitidos');
 add(help,'p','Etiquetas · '+schema.labels.join(' · '));
 add(help,'p','Relaciones · '+schema.relations.join(' · '));
 add(help,'pre',"MATCH (a:Etiqueta)-[r:RELACION]->(b) WHERE a.id = 'id' RETURN DISTINCT a.id, r, b LIMIT 20");
 add(help,'p','Usá [r] para recorrer cualquier relación o [:TIPO] para elegir una. Se admite un patrón dirigido de hasta seis relaciones, en ambos sentidos. Cada nodo necesita una variable. WHERE admite igualdad con texto entre comillas simples o enteros y filtros unidos con AND. RETURN admite variables o propiedades, DISTINCT y LIMIT de 1 a 50 (20 por defecto). Se distinguen mayúsculas. Una propiedad ausente se muestra con una raya.');
 const area=add(add(root,'label','Consulta editable'),'textarea');
 area.rows=4;area.maxLength=2500;area.spellcheck=false;
 area.value=session.query??examples[0].query;
 area.addEventListener('input',()=>{guidance.textContent='';session.query=area.value;refresh('Consulta modificada. Volvé a ejecutarla.');});
 const bar=add(root,'div',null,'tools');
 button(bar,'Ejecutar consulta',execute);
 button(bar,scopes.length===1?'Consultar selección':'Consultar nodo seleccionado',()=>{
  try{
   const query=selectionQuery(build(scope.value),selected());
   if(query)prepare(query);
   else refresh('Seleccioná un elemento visible en la red.');
  }catch(error){refresh(error.message);}
 });
 button(bar,'Limpiar',()=>prepare(''));
 const status=add(root,'p','Elegí un ejemplo o escribí tu consulta.','status');
 status.setAttribute('role','status');
 const output=add(root,'section');
 if(dialogue)root.append(dialogue);
 const rows=dialogue?add(root,'section'):output;
 scope.addEventListener('change',()=>{guidance.textContent='';describeScope();refresh('Ámbito cambiado. Ejecutá nuevamente la consulta.');});
 const history=add(root,'details');
 add(history,'summary','Últimas diez consultas de este visor');
 const historyItems=add(history,'div');
 function renderHistory(){
  historyItems.replaceChildren();
  for(const item of session.history??[]){
   const box=add(historyItems,'div');
   add(box,'p',item.scope+' · '+item.query);
   button(box,'Reutilizar consulta',()=>{scope.value=item.scope;describeScope();prepare(item.query);});
  }
 }
 renderHistory();
 function prepare(query){
  guidance.textContent='';area.value=session.query=query;
  refresh(query?'Consulta preparada. Revisala y ejecutala.':'Consulta vacía.');
  area.focus();
 }
 function refresh(message='Cambió la red. Ejecutá nuevamente la consulta.'){
  if(disposed)return;
  resetPreview();output.replaceChildren();if(rows!==output)rows.replaceChildren();status.textContent=message;
 }
 function execute(){
  if(disposed)return;
  refresh();session.query=area.value;
  try{
   const graph=build(scope.value),result=runGraphQuery(area.value,graph,schema);
   status.textContent=result.rows.length+' de '+result.total+' filas · '+graph.nodes.size+' nodos y '+graph.edges.size+' relaciones consultables'+(result.truncated?' · limitado por LIMIT':'')+'.';
   session.history=[{query:area.value,scope:scope.value},...(session.history??[]).filter(h=>h.query!==area.value||h.scope!==scope.value)].slice(0,10);
   renderHistory();renderResult(result,graph);
  }catch(error){refresh('Consulta no ejecutada. '+error.message);}
 }
 function renderResult(r,graph){
  add(output,'h3','Resultados');
  add(output,'p',[name,r.scope,r.perspective,'Revisión '+(r.revision??'sin identificar')].filter(Boolean).join(' · '),'small');
  if(!r.rows.length){add(output,'p','Sin coincidencias en este ámbito. Revisá los filtros y las ramas desplegadas.');return;}
  if(!graph.edges.size)add(output,'p','Este ámbito no tiene vínculos. Desplegá más ramas en la red o elegí la ficha completa si está disponible.','small');
  preview=mountResultGraph(output,r,graph,{load,reveal,auto:true,onProjection,onFocus});
  const target=dialogue?add(rows,'details'):rows;
  if(dialogue)add(target,'summary','Tabla, caminos y JSON · '+r.rows.length+' filas');
  const wrap=add(target,'div');wrap.style.overflowX='auto';const table=add(wrap,'table');const head=add(add(table,'thead'),'tr');for(const c of r.columns)add(head,'th',c);const tb=add(table,'tbody');for(const row of r.rows){const tr=add(tb,'tr');for(const c of r.columns){const td=add(tr,'td');const v=row[c];if(v&&typeof v==='object'){const d=add(td,'details');add(d,'summary',v.id??v.type??'Ver datos');add(d,'pre',display(v));}else add(td,'span',display(v));}}
  const paths=add(target,'details');add(paths,'summary','Caminos recuperados (solo coincidencias devueltas)');const ns=new Map(r.nodes.map(n=>[n.key,n])),es=new Map(r.edges.map(e=>[e.key,e]));for(const path of r.paths){const line=path.nodes.map((key,i)=>{if(!i)return ns.get(key).props.id;const e=es.get(path.edges[i-1]),forward=e.from===path.nodes[i-1];return (forward?' —['+e.type+']→ ':' ←['+e.type+']— ')+ns.get(key).props.id;}).join('');add(paths,'p',line);}
  for(const n of r.nodes.filter(n=>n.label==='Nexo')){const box=add(target,'div',null,'panel');add(box,'strong','Nexo completo · '+n.props.id);add(box,'p','Todas las entradas requeridas: '+n.props.desde.join(' + '));add(box,'p','Destino: '+n.props.hacia+' · '+n.props.tipo);add(box,'p','Una entrada aislada no basta para justificar la inferencia.');}
  const refs=add(target,'details');add(refs,'summary',reveal?'Identidades recuperadas · abrir en la red original':'Identidades recuperadas');for(const n of r.nodes){const row=add(refs,'div',null,'tools');add(row,'span',n.label+' · '+n.props.id);if(n.graphId&&reveal)button(row,'Ver en red',()=>reveal(n.graphId));}
  const json=add(target,'details');add(json,'summary','JSON del resultado y procedencia');add(json,'pre',JSON.stringify(r,null,2));
 }
 return {refresh,prepare,execute,destroy(){disposed=true;resetPreview();}};
}
