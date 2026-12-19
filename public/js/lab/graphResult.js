// Proyección transitoria. El resultado de la consulta y la red fuente permanecen intactos.
const nodeId=k=>'node:'+k, edgeId=k=>'edge:'+k;
const labels={
 CONTIENE_MACROUNIDAD:'tramo',CONTIENE_UNIDAD:'unidad',CONTIENE_MOMENTO:'momento',CONTIENE_SUBUNIDAD:'pasaje',
 SUBFICHA:'contiene',CONTIENE_PASO:'incluye',CONTIENE_MANIFESTACION:'manifiesta',
 FUNDAMENTADO_EN:'fundamento',USA_ARTICULACION:'articula',USA_LEXEMA:'usa',
 ENTRADA:'entrada',SALIDA:'salida',LOCALIZADO_EN:'ubicación'
};
function caption(n){
 const p=n.props;
 if(n.label==='Macrounidad')return n.props.capitulos+' · '+p.titulo;
 if(n.label==='Manifestacion'&&p.ancla)return p.ancla;
 if(n.label==='Evidencia'&&p.subunidad)return p.subunidad;
 if(n.label==='Proposicion')return p.formulacion||p.id;
 if(n.label==='Nucleo')return p.id+(p.titulo&&p.titulo!==p.id?' · '+p.titulo:'');
 return p.lema||p.titulo||p.texto||p.forma||p.id;
}
const short=(s,n)=>String(s).length>n?String(s).slice(0,n-1)+'…':String(s);
const colors={Macrounidad:'#acd8e9',Unidad:'#cae9f4',Subunidad:'#f8e2b5',Concepto:'#b9e5d1',FAQ:'#edd3ef',Fuente:'#e0d5fb',Ficha:'#cce9de',Nucleo:'#ffe5ab',Nexo:'#ead8f9',Manifestacion:'#f6d7bc',Evidencia:'#f1dfc2',Lexema:'#f6d7bc',Articulacion:'#ead8f9'};
export function resultExplorer(graph,result){
 const baseNodes=new Set(result.nodes.map(n=>n.key)),baseEdges=new Set(result.edges.map(e=>e.key));
 const adjacency=new Map(),open=new Set();
 for(const e of graph.edges.values()){
  if(baseEdges.has(e.key))continue;
  for(const k of new Set([e.from,e.to])){
   if(!adjacency.has(k))adjacency.set(k,[]);
   adjacency.get(k).push(e);
  }
 }
 function project(){
  const nodes=new Set(baseNodes),edges=new Set(baseEdges);
  // Set se itera en orden de inserción y visita también las nuevas identidades alcanzables.
  for(const k of nodes){
   if(!open.has(k))continue;
   for(const e of adjacency.get(k)||[]){edges.add(e.key);nodes.add(e.from);nodes.add(e.to);}
  }
  for(const k of open)if(!nodes.has(k))open.delete(k);
  return {nodes,edges};
 }
 return {baseNodes,baseEdges,project,open,
  count:k=>adjacency.get(k)?.length||0,
  toggle(k){
   if(adjacency.has(k)&&project().nodes.has(k)){
    if(open.has(k))open.delete(k);else open.add(k);
   }
   return project();
  },
  reset(){open.clear();return project();}
 };
}

// Capas por distancia desde las raíces. Las componentes cíclicas y los nodos
// aislados también reciben coordenadas distintas.
export function resultPositions(result){
 const children=new Map(),targets=new Set(),levels=new Map(),positions=new Map();
 for(const e of result.edges){
  targets.add(e.to);
  if(!children.has(e.from))children.set(e.from,[]);
  children.get(e.from).push(e.to);
 }
 // En el mapa inicial, disponer dos tramos a cada lado evita una columna
 // de trece unidades que obligaría a alejar demasiado el zoom.
 const book=result.nodes.find(n=>n.label==='Libro');
 const branches=children.get(book?.key);
 if(result.origin==='libre'&&branches?.length===4&&result.nodes.length===18&&
    result.edges.length===17&&result.edges.every(e=>['CONTIENE_MACROUNIDAD','CONTIENE_UNIDAD'].includes(e.type))){
  positions.set(book.key,{x:0,y:0});
  branches.forEach((k,i)=>{
   const side=i<2?-1:1,cy=i%2===0?-208:208;
   positions.set(k,{x:side*215,y:cy});
   const units=children.get(k)||[];
   units.forEach((u,j)=>positions.set(u,{x:side*498,y:cy+100*(j-(units.length-1)/2)}));
  });
  if(positions.size===result.nodes.length)return positions;
  positions.clear();
 }
 function visit(roots){
  const queue=roots.map(n=>[n.key,0]);
  for(const [k,d] of queue){
   if(positions.has(k))continue;
   positions.set(k,null);
   if(!levels.has(d))levels.set(d,[]);
   levels.get(d).push(k);
   for(const child of children.get(k)||[])queue.push([child,d+1]);
  }
 }
 visit(result.nodes.filter(n=>!targets.has(n.key)));
 for(const n of result.nodes)if(!positions.has(n.key))visit([n]);
 if(levels.size===1){
  const cols=Math.ceil(Math.sqrt(result.nodes.length));
  result.nodes.forEach((n,i)=>positions.set(n.key,{x:(i%cols)*214,y:Math.floor(i/cols)*114}));
 }else{
  for(const [depth,keys] of levels)keys.forEach((k,i)=>positions.set(k,{x:depth*315,y:(i-(keys.length-1)/2)*122}));
 }
 return positions;
}
function placeNeighbor(center,occupied){
 for(let ring=1;;ring++){
  for(let i=0;i<8*ring;i++){
   const a=i*Math.PI/(4*ring),x=center.x+ring*272*Math.cos(a),y=center.y+ring*156*Math.sin(a);
   if(!occupied.some(p=>Math.abs(x-p.x)<192&&Math.abs(y-p.y)<96))return {x,y};
  }
 }
}
const styles=[
 {selector:'node',style:{shape:'round-rectangle',width:174,height:76,label:'data(label)','text-wrap':'wrap',
  'text-max-width':158,'text-valign':'center','text-halign':'center','font-size':12,'font-weight':'normal',
  'background-color':'data(color)',color:'#183833','border-width':1.5,'border-color':'#648982'}},
 {selector:'edge',style:{label:'data(label)','font-size':10,width:1.8,'curve-style':'bezier',
  'target-arrow-shape':'triangle','line-color':'#66817d','target-arrow-color':'#66817d',
  'text-background-color':'#fffef9','text-background-opacity':.94,'text-background-padding':2,color:'#24403e'}},
 {selector:'node.context',style:{'border-style':'dashed','border-width':2.5,'border-color':'#a56132'}},
 {selector:'edge.context',style:{'line-style':'dashed','line-color':'#bc7948','target-arrow-color':'#bc7948'}},
 {selector:'node.active',style:{'border-color':'#2360a3','border-width':4}},
 {selector:'edge.active',style:{'line-color':'#2360a3','target-arrow-color':'#2360a3',width:4}}
];
function element(graph,model,key,isNode,positions){
 if(isNode){
  const n=graph.nodes.get(key);
  return {group:'nodes',position:positions.get(key),classes:model.baseNodes.has(key)?'':'context',
   data:{id:nodeId(key),key,label:n.label+'\n'+short(caption(n),40),color:colors[n.label]||'#dae9fa'}};
 }
 const e=graph.edges.get(key);
 const name=e.props.rol||labels[e.type]||e.props.titulo||e.type.toLowerCase().replaceAll('_',' ');
 return {group:'edges',classes:model.baseEdges.has(key)?'':'context',
  data:{id:edgeId(key),key,source:nodeId(e.from),target:nodeId(e.to),label:short(name,19)}};
}

export function mountResultGraph(host,result,graph,{load,reveal,auto=false,onProjection,onFocus}){
 function add(parent,tag,text,cls){
  const el=host.ownerDocument.createElement(tag);
  if(text!=null)el.textContent=text;
  if(cls)el.className=cls;
  parent.append(el);return el;
 }
 function button(parent,text,fn){
  const b=add(parent,'button',text);b.type='button';b.addEventListener('click',fn);return b;
 }
 const model=resultExplorer(graph,result),positions=resultPositions(result);
 let current=model.project(),cy=null,disposed=false,loading=false,observer=null,initialFit=false,last=null,focus=null;
 const panel=add(host,'details',null,'result-view');
 add(panel,'summary','Visualizar grafo de resultados');
 const numbers=add(panel,'p',null,'result-stats');
 const hint=result.edges.length?'Línea continua · resultado de MATCH. Línea discontinua · contexto agregado al explorar.':
  'El patrón devolvió nodos sin relaciones. Desplegá vecinos o probá MATCH (a)-[r]->(b) RETURN a, r, b LIMIT 15.';
 add(panel,'p',hint,'small');
 add(panel,'p','Clic para inspeccionar. Doble clic para desplegar o retraer vecinos. Arrastrá los nodos y usá la rueda para acercarte.','small');
 const tools=add(panel,'div',null,'tools');
 const fit=button(tools,'Centrar resultado',()=>{cy?.resize?.();cy?.fit(undefined,32);});
 fit.disabled=true;
 const reset=button(tools,'Solo coincidencias',()=>update(model.reset()));
 const draw=button(tools,'Dibujar resultado',start);
 const status=add(panel,'p','','small');status.setAttribute('role','status');
 const canvas=add(panel,'div',null,'result-canvas');
 canvas.setAttribute('aria-label','Grafo interactivo de la consulta');
 const controls=add(panel,'div',null,'tools');
 const picker=add(controls,'select');picker.setAttribute('aria-label','Inspeccionar nodo o relación');
 const toggle=button(controls,'Desplegar vecinos',()=>expand());
 const locate=button(controls,'Localizar en red',()=>{if(focus?.node&&focus.item.graphId)reveal?.(focus.item.graphId);});
 const inspector=add(panel,'div',null,'result-inspector');
 const entries=new Map();
 picker.addEventListener('change',()=>inspect(picker.value));
 function inspect(id){
  focus=entries.get(id);if(!focus)return;
  picker.value=id;
  const {item,node}=focus;onFocus?.(item.key);
  const canExpand=node&&model.count(item.key)>0;
  toggle.disabled=!canExpand;
  toggle.textContent=node&&model.open.has(item.key)?'Retraer vecinos':'Desplegar vecinos';
  locate.hidden=!(node&&reveal&&item.graphId);
  inspector.replaceChildren();
  const context=!(node?model.baseNodes:model.baseEdges).has(item.key);
  add(inspector,'strong',(context?'Contexto · ':'Coincidencia · ')+(node?item.label:item.type));
  add(inspector,'p',node?caption(item):caption(graph.nodes.get(item.from))+' → '+caption(graph.nodes.get(item.to)));
  if(node&&item.props.contexto)add(inspector,'p','Contexto estructural · '+item.props.contexto,'small');
  if(node&&item.label==='NodoInterprete'&&/^\/grafos\/textos\/grafo-(berti|owens)-[1-5]\.html#/.test(item.props.url)){
   const a=add(inspector,'a','Abrir mapa de origen');a.href=item.props.url;a.target='_blank';a.rel='noopener';
  }
  if(node&&item.label==='Comentario'&&/^owens-[a-z]+$/.test(item.props.fuenteId)&&Number.isInteger(item.props.parrafo)){
   const a=add(inspector,'a','Leer en contexto · abrir en otra pestaña');
   a.href='/grafos/textos/lectura.html?t='+item.props.fuenteId+'#p'+item.props.parrafo;a.target='_blank';a.rel='noopener';
  }
  if(node&&(item.label==='NodoInterprete'||item.label==='Comentario'||item.label==='Subunidad'||item.label==='Parrafo')){
   const text=item.props.es||item.props.texto;
   if(text)add(inspector,'p',text);
   if(item.props.gr)add(inspector,'p',item.props.gr).lang='grc';
  }
  if(node&&!canExpand)add(inspector,'p','Sin otros vínculos en este ámbito.','small');
  if(node&&item.label==='Nexo')add(inspector,'p','Entradas requeridas en conjunto · '+item.props.desde.join(' + '));
  const props=add(inspector,'details');add(props,'summary','Propiedades');add(props,'pre',JSON.stringify(item.props,null,2));
  cy?.elements?.().removeClass('active');cy?.getElementById?.(id).addClass('active');
 }
 function refreshList(){
  onProjection?.({projection:current,nodes:[...current.nodes].map(k=>graph.nodes.get(k)),
   edges:[...current.edges].map(k=>graph.edges.get(k)),baseNodes:model.baseNodes,baseEdges:model.baseEdges});
  numbers.textContent='Consulta · '+model.baseNodes.size+' nodos y '+model.baseEdges.size+' vínculos. Contexto · '+
   (current.nodes.size-model.baseNodes.size)+' nodos y '+(current.edges.size-model.baseEdges.size)+' vínculos.';
  reset.disabled=!model.open.size;
  entries.clear();picker.replaceChildren();
  for(const k of current.nodes){
   const item=graph.nodes.get(k),id=nodeId(k);
   entries.set(id,{item,node:true});add(picker,'option',item.label+' · '+short(caption(item),62)).value=id;
  }
  for(const k of current.edges){
   const item=graph.edges.get(k),id=edgeId(k);
   entries.set(id,{item,node:false});
   add(picker,'option',item.type+' · '+short(caption(graph.nodes.get(item.from)),25)+' → '+short(caption(graph.nodes.get(item.to)),25)).value=id;
  }
  const preferred=result.nodes.find(n=>n.label==='Nucleo'&&model.count(n.key))||result.nodes.find(n=>model.count(n.key))||result.nodes[0];
  const previous=focus&&(focus.node?nodeId(focus.item.key):edgeId(focus.item.key));
  inspect(entries.has(previous)?previous:nodeId(preferred.key));
 }
 function remember(){
  cy?.nodes?.().forEach(n=>positions.set(n.data('key'),{...n.position()}));
 }
 function update(next){
  remember();
  const occupied=[...next.nodes].filter(k=>current.nodes.has(k)).map(k=>positions.get(k));
  const extra=[];
  for(const k of next.nodes)if(!current.nodes.has(k)){
   if(!positions.has(k))positions.set(k,placeNeighbor(positions.get(focus.item.key),occupied));
   occupied.push(positions.get(k));extra.push(element(graph,model,k,true,positions));
  }
  for(const k of next.edges)if(!current.edges.has(k))extra.push(element(graph,model,k,false,positions));
  cy?.batch?.(()=>{
   for(const k of current.edges)if(!next.edges.has(k))cy.getElementById(edgeId(k)).remove();
   for(const k of current.nodes)if(!next.nodes.has(k))cy.getElementById(nodeId(k)).remove();
   if(extra.length)cy.add(extra);
  });
  current=next;refreshList();
  if(cy)status.textContent=extra.length?'Se conservó el encuadre. Usá Centrar resultado para ver todas las ramas.':'Se conservó el encuadre.';
 }
 function expand(){
  if(!disposed&&focus?.node&&model.count(focus.item.key))update(model.toggle(focus.item.key));
 }
 function resize(){
  if(disposed||!cy||!panel.open||canvas.clientWidth===0||canvas.clientHeight===0)return;
  cy.resize?.();
  if(!initialFit){
   cy.fit?.(undefined,32);
   // Reservar lugar para el primer despliegue, especialmente al partir de un nodo.
   if(cy.zoom&&cy.center){
    const cap=result.nodes.length===1?Math.min(1,canvas.clientWidth/780,canvas.clientHeight/426):1.25;
    if(Number.isFinite(cap)&&cy.zoom()>cap){cy.zoom(cap);cy.center();}
   }
   initialFit=true;
  }
 }
 function start(){
  if(disposed||loading)return;
  if(cy){resize();return;}
  loading=true;status.textContent='Cargando visor…';
  Promise.resolve().then(load).then(factory=>{
   if(disposed)return;
   const elements=[...[...current.nodes].map(k=>element(graph,model,k,true,positions)),
    ...[...current.edges].map(k=>element(graph,model,k,false,positions))];
   cy=factory({container:canvas,elements,layout:{name:'preset',fit:false},style:styles,boxSelectionEnabled:false,
    autounselectify:true,minZoom:.035,maxZoom:3});
   cy.on?.('tap','node, edge',event=>{
    const target=event.target,id=target.id(),now=Date.now();
    inspect(id);
    if(target.isNode()&&last?.id===id&&now-last.time<360){last=null;expand();}
    else last={id,time:now};
   });
   cy.on?.('drag pan zoom',()=>{last=null;});
   fit.disabled=false;draw.hidden=true;status.textContent='';
   refreshList();resize();
   if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(resize);observer.observe(canvas);}
  }).catch(e=>{
   if(disposed)return;
   observer?.disconnect();cy?.destroy();cy=null;draw.hidden=false;fit.disabled=true;
   status.textContent='Visor no disponible. '+e.message+' Podés usar el selector de nodos y relaciones.';
  }).finally(()=>{loading=false;});
 }
 refreshList();
 panel.addEventListener('toggle',()=>{if(panel.open)start();});
 if(auto){panel.open=true;start();}
 return {destroy(){disposed=true;observer?.disconnect();cy?.destroy();cy=null;}};
}
