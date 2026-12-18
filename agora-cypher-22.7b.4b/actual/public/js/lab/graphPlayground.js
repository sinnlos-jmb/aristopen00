import {runGraphQuery} from './graphQuery.js';
import {cargarCytoscape} from './cytoscapeLoader.js';
const add=(p,tag,text,cls)=>{const n=p.ownerDocument.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;p.append(n);return n;};
const button=(p,label,fn)=>{const b=add(p,'button',label);b.type='button';b.addEventListener('click',fn);return b;};
const display=x=>x==null?'—':typeof x==='object'?JSON.stringify(x,null,2):String(x);
const title=n=>n.props.lema||n.props.titulo||n.props.formulacion||n.props.texto||n.props.forma||n.props.id;

function literal(id){
 return "'"+String(id).replaceAll('\\','\\\\').replaceAll("'","\\'")+"'";
}

export function selectionQuery(graph,id){
 const node=graph.nodes.get(id);
 if(node)return 'MATCH (n:'+node.label+') WHERE n.id = '+literal(node.props.id)+' RETURN n';
 const edge=graph.edges.get(id);
 if(edge)return 'MATCH (a)-[r:'+edge.type+']->(b) WHERE r.id = '+literal(edge.props.id)+' RETURN a, r, b';
 return null;
}

// Una instancia por visor. El proveedor proyecta el estado actual al ejecutar.
export function mountGraphPlayground(host,session,{name,scopes,examples,schema,build,selected,reveal,load=cargarCytoscape}){
 const root=add(host,'section',null,'agora-cypher');
 let disposed=false,cy=null,epoch=0;
 function resetPreview(){epoch++;cy?.destroy();cy=null;}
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
 area.addEventListener('input',()=>{session.query=area.value;refresh('Consulta modificada. Volvé a ejecutarla.');});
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
 scope.addEventListener('change',()=>{describeScope();refresh('Ámbito cambiado. Ejecutá nuevamente la consulta.');});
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
  area.value=session.query=query;
  refresh(query?'Consulta preparada. Revisala y ejecutala.':'Consulta vacía.');
  area.focus();
 }
 function refresh(message='Cambió la red. Ejecutá nuevamente la consulta.'){
  if(disposed)return;
  resetPreview();output.replaceChildren();status.textContent=message;
 }
 function execute(){
  if(disposed)return;
  refresh();session.query=area.value;
  try{
   const graph=build(scope.value),result=runGraphQuery(area.value,graph,schema);
   status.textContent=result.rows.length+' de '+result.total+' filas · '+graph.nodes.size+' nodos y '+graph.edges.size+' relaciones consultables'+(result.truncated?' · limitado por LIMIT':'')+'.';
   session.history=[{query:area.value,scope:scope.value},...(session.history??[]).filter(h=>h.query!==area.value||h.scope!==scope.value)].slice(0,10);
   renderHistory();renderResult(result);
  }catch(error){refresh('Consulta no ejecutada. '+error.message);}
 }
 function renderResult(r){
  add(output,'h3','Resultados');
  add(output,'p',[name,r.scope,r.perspective,'Revisión '+(r.revision??'sin identificar')].filter(Boolean).join(' · '),'small');
  if(!r.rows.length){add(output,'p','Sin coincidencias en este ámbito. Revisá los filtros y las ramas desplegadas.');return;}
  const wrap=add(output,'div');wrap.style.overflowX='auto';const table=add(wrap,'table');const head=add(add(table,'thead'),'tr');for(const c of r.columns)add(head,'th',c);const tb=add(table,'tbody');for(const row of r.rows){const tr=add(tb,'tr');for(const c of r.columns){const td=add(tr,'td');const v=row[c];if(v&&typeof v==='object'){const d=add(td,'details');add(d,'summary',v.id??v.type??'Ver datos');add(d,'pre',display(v));}else add(td,'span',display(v));}}
  const paths=add(output,'details');add(paths,'summary','Caminos recuperados (solo coincidencias devueltas)');const ns=new Map(r.nodes.map(n=>[n.key,n])),es=new Map(r.edges.map(e=>[e.key,e]));for(const path of r.paths){const line=path.nodes.map((key,i)=>{if(!i)return ns.get(key).props.id;const e=es.get(path.edges[i-1]),forward=e.from===path.nodes[i-1];return (forward?' —['+e.type+']→ ':' ←['+e.type+']— ')+ns.get(key).props.id;}).join('');add(paths,'p',line);}
  for(const n of r.nodes.filter(n=>n.label==='Nexo')){const box=add(output,'div',null,'panel');add(box,'strong','Nexo completo · '+n.props.id);add(box,'p','Todas las entradas requeridas: '+n.props.desde.join(' + '));add(box,'p','Destino: '+n.props.hacia+' · '+n.props.tipo);add(box,'p','Una entrada aislada no basta para justificar la inferencia.');}
  const refs=add(output,'details');add(refs,'summary','Identidades recuperadas · abrir en la red original');for(const n of r.nodes){const row=add(refs,'div',null,'tools');add(row,'span',n.label+' · '+n.props.id);if(n.graphId&&reveal)button(row,'Ver en red',()=>reveal(n.graphId));}
  const graphPanel=add(output,'details');add(graphPanel,'summary','Visualizar grafo de resultados');add(graphPanel,'p','Solo nodos y relaciones de los caminos devueltos. No añade ni reemplaza elementos del grafo original.');const canvas=add(graphPanel,'div',null,'sheet-network-canvas');const graphStatus=add(graphPanel,'p','Abrí la visualización mediante el botón.','small');const fit=button(graphPanel,'Centrar resultado',()=>cy?.fit(undefined,30));fit.disabled=true;
  button(graphPanel,'Dibujar resultado',()=>{if(disposed)return;resetPreview();const ticket=epoch;fit.disabled=true;graphStatus.textContent='Cargando visor…';Promise.resolve().then(load).then(factory=>{if(disposed||ticket!==epoch)return;const elements=[...r.nodes.map(n=>({data:{id:'node:'+n.key,label:String(title(n)).slice(0,110),kind:n.label}})),...r.edges.map(e=>({data:{id:'edge:'+e.key,source:'node:'+e.from,target:'node:'+e.to,label:e.type}}))];cy=factory({container:canvas,elements,layout:{name:'breadthfirst',directed:true,fit:true,padding:30},style:[{selector:'node',style:{label:'data(label)','text-wrap':'wrap','text-max-width':135,width:150,height:54,shape:'round-rectangle','font-size':11,'background-color':'#dce7f5',color:'#17212a','border-width':1,'border-color':'#7194c0'}},{selector:'node[kind = "Nexo"]',style:{'background-color':'#ece1f3','border-color':'#9971c5'}},{selector:'edge',style:{label:'data(label)','font-size':9,'curve-style':'bezier','target-arrow-shape':'triangle','line-color':'#888','target-arrow-color':'#888','text-background-color':'#fff','text-background-opacity':.9,color:'#222'}}]});fit.disabled=false;graphStatus.textContent='Resultado local. Arrastrá, desplazá o acercá. El grafo original no cambia.';}).catch(e=>{if(!disposed&&ticket===epoch){cy?.destroy();cy=null;graphStatus.textContent='Visor no disponible: '+e.message;}});});
  const json=add(output,'details');add(json,'summary','JSON del resultado y procedencia');add(json,'pre',JSON.stringify(r,null,2));
 }
 return {refresh,destroy(){disposed=true;resetPreview();}};
}
