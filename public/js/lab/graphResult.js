import {mostrarFicha,ID} from './formacionDeseo.js';
// Proyección transitoria. El resultado de la consulta y la red fuente permanecen intactos.
const nodeId=k=>'node:'+k, edgeId=k=>'edge:'+k;
import {graphVerb,readRelation,showRelation} from './relationGuide.js';
function caption(n){
 const p=n.props;
 if(n.label==='Libro')return 'Libro '+String(p.id).replace(/^EN\./,'')+' · '+p.titulo;
 if(n.label==='Concepto'&&p.id==='estatico:logos')return 'Lógos · '+p.titulo;
 if(n.label==='Macrounidad')return n.props.capitulos+' · '+p.titulo;
 if(n.label==='Manifestacion'&&p.ancla)return p.ancla;
 if(n.label==='Evidencia'&&p.subunidad)return p.subunidad;
 if(n.label==='Proposicion')return p.formulacion||p.id;
 if(n.label==='Nucleo')return p.id+(p.titulo&&p.titulo!==p.id?' · '+p.titulo:'');
 return p.lema||p.titulo||p.texto||p.forma||p.id;
}
const short=(s,n)=>String(s).length>n?String(s).slice(0,n-1)+'…':String(s);
const colors={Sentido:'#ffe2a8',Superunidad:'#dfd5f7',Libro:'#cde1f5',Macrounidad:'#acd8e9',Unidad:'#cae9f4',Subunidad:'#f8e2b5',Concepto:'#b9e5d1',FAQ:'#edd3ef',Fuente:'#e0d5fb',Ficha:'#cce9de',Nucleo:'#ffe5ab',Nexo:'#ead8f9',Manifestacion:'#f6d7bc',Evidencia:'#f1dfc2',Lexema:'#f6d7bc',Articulacion:'#ead8f9'};
export function resultExplorer(graph,result,expandAlong){
 const baseNodes=new Set(result.nodes.map(n=>n.key)),baseEdges=new Set(result.edges.map(e=>e.key));
 const adjacency=new Map(),open=new Set();
 for(const e of graph.edges.values()){
  if(baseEdges.has(e.key))continue;
  for(const k of new Set([e.from,e.to])){
   if(expandAlong&&!expandAlong(k,e))continue;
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
 if(result.nodes.length===2&&result.edges.length>=3&&children.size===1&&targets.size===1){
  positions.set([...children.keys()][0],{x:0,y:0});
  positions.set([...targets][0],{x:480,y:0});
  if(positions.size===2)return positions;
  positions.clear();
 }
 // Una palabra con varios sentidos se lee mejor entre dos columnas.
 if(result.origin==='libre'&&children.size===1&&result.nodes.length>=5&&
    result.edges.every(e=>['REGISTRA_SENTIDO','CONTIENE_MACROUNIDAD'].includes(e.type))){
  const [[root,ids]]=children;
  const mid=Math.ceil(ids.length/2);
  positions.set(root,{x:0,y:0});
  for(const [side,column] of [[-1,ids.slice(0,mid)],[1,ids.slice(mid)]])
   column.forEach((id,i)=>positions.set(id,{x:side*335,y:(i-(column.length-1)/2)*115}));
  return positions;
 }
 // Las superunidades son seis grupos independientes. Ordenarlos por libro
 // permite leerlos sin agregar aristas ni crear una raíz ficticia.
 if(result.edges.length===10&&result.edges.every(e=>e.type==='INCLUYE_LIBRO')&&children.size===6){
  let row=0;
  for(const [group,ids] of children){
   const side=row<5?0:1;
   const y=(row-(side?5:0))*112;
   positions.set(group,{x:side*605,y:y+(ids.length-1)*56});
   ids.forEach((key,i)=>positions.set(key,{x:side*605+307,y:y+i*112}));
   row+=ids.length;
  }
  if(positions.size===result.nodes.length&&result.nodes.every(n=>positions.has(n.key)))return positions;
  positions.clear();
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
 {selector:'edge',style:{label:'data(label)','text-wrap':'wrap','text-max-width':124,'font-size':10,width:1.8,'curve-style':'bezier',
  'target-arrow-shape':'triangle','line-color':'#66817d','target-arrow-color':'#66817d',
  'text-background-color':'#fffef9','text-background-opacity':.94,'text-background-padding':2,color:'#24403e'}},
 {selector:'edge[desire = 1]',style:{'control-point-step-size':98,'text-max-width':180}},
 {selector:'node.context',style:{'border-style':'dashed','border-width':2.5,'border-color':'#a56132'}},
 {selector:'edge.context',style:{'line-style':'dashed','line-color':'#bc7948','target-arrow-color':'#bc7948'}},
 {selector:'node.active',style:{'border-color':'#2360a3','border-width':4}},
 {selector:'edge.active',style:{'line-color':'#2360a3','target-arrow-color':'#2360a3',width:4}}
];
const names={Articulacion:'Articulación',Proposicion:'Proposición',PasoFicha:'Paso de ficha',PasoTrayecto:'Paso de trayecto',Manifestacion:'Uso en el texto',Nucleo:'Núcleo',Concepto:'Concepto',Parrafo:'Párrafo',Evidencia:'Fundamento'};
function readingStyles(doc){
 const size=Number(doc?.documentElement?.dataset?.readingSize)||18;
 return styles.map(rule=>{
  if(!['node','edge'].includes(rule.selector))return rule;
  const node=rule.selector==='node';
  return {...rule,style:{...rule.style,'font-family':'JetBrains Mono,Consolas,monospace',
   'font-size':node?size-2:size-4,...(node?{width:198,height:94,'text-max-width':187,'text-overflow-wrap':ele=>String(ele.data('label')).split(/\s+/).some(word=>word.length>Math.floor(182/((size-2)*.61)))?'anywhere':'whitespace'}:{})}};
 });
}
function element(graph,model,key,isNode,positions,beginner=false){
 if(isNode){
  const n=graph.nodes.get(key);
  let title=caption(n);
  if(n.label==='Libro')title='Libro '+String(n.props.id).replace(/^EN\./,'');
  if(n.label==='Sentido')title=title.split(' (')[0];
  const label=beginner?short(title,32):n.label+'\n'+short(caption(n),40);
  return {group:'nodes',position:positions.get(key),classes:model.baseNodes.has(key)?'':'context',
   data:{id:nodeId(key),key,label,color:colors[n.label]||'#dae9fa'}};
 }
 const e=graph.edges.get(key);
 const name=graphVerb(graph,e);
 return {group:'edges',classes:model.baseEdges.has(key)?'':'context',
  data:{id:edgeId(key),key,source:nodeId(e.from),target:nodeId(e.to),label:name,desire:e.type==='RELACION_CONTEXTUAL'&&graph.nodes.get(e.from)?.props.nucleo==='n16'?1:0}};
}

export function mountResultGraph(host,result,graph,{load,reveal,auto=false,onProjection,onFocus,beginner=false,expandAlong}){
 function add(parent,tag,text,cls){
  const el=host.ownerDocument.createElement(tag);
  if(text!=null)el.textContent=text;
  if(cls)el.className=cls;
  parent.append(el);return el;
 }
 function button(parent,text,fn){
  const b=add(parent,'button',text);b.type='button';b.addEventListener('click',fn);return b;
 }
 const model=resultExplorer(graph,result,expandAlong),positions=resultPositions(result);
 let current=model.project(),cy=null,disposed=false,loading=false,observer=null,initialFit=false,last=null,focus=null;
 const panel=add(host,beginner?'section':'details',null,'result-view');
 if(!beginner)add(panel,'summary','Visualizar grafo de resultados');
 const numbers=add(panel,'p',null,'result-stats');
 const hint=result.edges.length?'Línea continua · resultado de MATCH. Línea discontinua · contexto agregado al explorar.':
  'El patrón devolvió nodos sin relaciones. Desplegá vecinos o probá MATCH (a)-[r]->(b) RETURN a, r, b LIMIT 15.';
 if(!beginner)add(panel,'p',hint,'small');
 if(!beginner)add(panel,'p','Clic para inspeccionar. Doble clic para desplegar o retraer vecinos. Arrastrá los nodos y usá la rueda para acercarte.','small');
 const tools=add(panel,'div',null,'tools');
 const fit=button(tools,'Centrar resultado',()=>{cy?.resize?.();cy?.fit(undefined,32);});
 fit.disabled=true;
 const reset=button(tools,'Solo coincidencias',()=>update(model.reset()));
 const draw=button(tools,'Dibujar resultado',start);
 const status=add(panel,'p','','small');status.setAttribute('role','status');
 const canvas=add(panel,'div',null,'result-canvas');
 canvas.setAttribute('aria-label','Grafo interactivo de la consulta');
 if(beginner){
  panel.prepend(canvas);
  tools.prepend(numbers);
  reset.textContent='Volver al inicio';
  fit.textContent='Centrar grafo';
 }
 const controls=add(panel,'div',null,'tools');
 controls.classList.add('rg-controls');
 const picker=add(controls,'select');picker.setAttribute('aria-label','Inspeccionar nodo o relación');
 const toggle=button(controls,'Desplegar vecinos',()=>expand());
 const locate=button(controls,'Localizar en red',()=>{if(focus?.node&&focus.item.graphId)reveal?.(focus.item.graphId);});
 const inspector=add(panel,'div',null,'result-inspector');
 if(!host.ownerDocument.querySelector?.('link[data-m27a3]')){
  const style=add(host.ownerDocument.head||panel,'link');
  style.rel='stylesheet';style.href=new URL('../../css/relation-guide.css',import.meta.url).href;
  style.setAttribute('data-m27a3','');
 }
 const entries=new Map();
 picker.addEventListener('change',()=>inspect(picker.value));
 function inspect(id){
  focus=entries.get(id);if(!focus)return;
  picker.value=id;
  const {item,node}=focus;onFocus?.(item.key);
  const canExpand=node&&model.count(item.key)>0;
  toggle.disabled=!canExpand;
  const expanded=node&&model.open.has(item.key);
  toggle.textContent=beginner?(expanded?'Cerrar rama':'Abrir rama'):(expanded?'Retraer vecinos':'Desplegar vecinos');
  toggle.hidden=beginner&&!canExpand;
  locate.hidden=!(node&&reveal&&item.graphId);
  inspector.replaceChildren();
  const context=!(node?model.baseNodes:model.baseEdges).has(item.key);
  if(!node){
   showRelation(inspector,graph,item,{context});
  }else if(beginner){
   const p=item.props;
   add(inspector,'strong',(names[item.label]||item.label)+' · '+caption(item));
   const detail=p.def||p.determinacion||p.resumen||p.problema||p.formulacion||p.interpretacion||p.justificacion||p.texto||p.t;
   if(item.key===ID&&p.dificultad)mostrarFicha(inspector,p);
   else if(typeof detail==='string'&&(!node||detail!==caption(item))&&!['Subunidad','Parrafo','Comentario','NodoInterprete'].includes(item.label))add(inspector,'p',detail);
   if(p.clase)add(inspector,'p',p.clase+' · '+p.estado,'small');
   if(item.label==='Articulacion'&&p.pendiente)add(inspector,'p','Por justificar · '+p.pendiente);
   if(item.label==='Interrogante'&&p.hipotesis)add(inspector,'p','Hipótesis abierta · '+p.hipotesis);
   if(node&&p.tipo==='enigma_abierto'&&p.pregunta&&p.pregunta!==caption(item))add(inspector,'p',p.pregunta);
   if(node&&item.label==='Sentido'){
    if(p.ref)add(inspector,'p',p.ref);
    if(!canExpand&&!result.edges.some(e=>e.type==='TIENE_SENTIDO'&&e.to===item.key))add(inspector,'p','El catálogo registra este sentido sin usos vinculados en esta vista.');
   }
   if(node&&item.label==='Manifestacion'&&p.sentido)add(inspector,'p','Sentido registrado · '+p.sentido);
   if(p.estado==='solo índice')add(inspector,'p','Este libro figura en el índice. Su texto todavía no está cargado.');
   if(item.label==='Momento')add(inspector,'p','Momento '+p.origen+'.');
   if(p.gr_ancla&&typeof p.gr_ancla==='string')add(inspector,'p',p.gr_ancla).lang='grc';
  }else{
  add(inspector,'strong',(context?'Contexto · ':'Coincidencia · ')+(node?item.label:item.type));
  add(inspector,'p',node?caption(item):caption(graph.nodes.get(item.from))+' → '+caption(graph.nodes.get(item.to)));
  }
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
  if(!beginner&&node&&!canExpand)add(inspector,'p','Sin otros vínculos en este ámbito.','small');
  if(node&&item.label==='Nexo')add(inspector,'p','Entradas requeridas en conjunto · '+item.props.desde.join(' + '));
  if(!beginner&&node){const props=add(inspector,'details');add(props,'summary','Propiedades');add(props,'pre',JSON.stringify(item.props,null,2));}
  cy?.elements?.().removeClass('active');cy?.getElementById?.(id).addClass('active');
 }
 function refreshList(){
  onProjection?.({projection:current,nodes:[...current.nodes].map(k=>graph.nodes.get(k)),
   edges:[...current.edges].map(k=>graph.edges.get(k)),baseNodes:model.baseNodes,baseEdges:model.baseEdges});
  numbers.textContent='Consulta · '+model.baseNodes.size+' nodos y '+model.baseEdges.size+' vínculos. Contexto · '+
   (current.nodes.size-model.baseNodes.size)+' nodos y '+(current.edges.size-model.baseEdges.size)+' vínculos.';
  if(beginner)numbers.textContent=current.nodes.size+(current.nodes.size===1?' nodo · ':' nodos · ')+current.edges.size+(current.edges.size===1?' conexión':' conexiones');
  reset.disabled=!model.open.size;
  reset.hidden=beginner&&reset.disabled;
  entries.clear();picker.replaceChildren();
  for(const k of current.nodes){
   const item=graph.nodes.get(k),id=nodeId(k);
   entries.set(id,{item,node:true});add(picker,'option',(beginner?names[item.label]||item.label:item.label)+' · '+short(caption(item),62)).value=id;
  }
  for(const k of current.edges){
   const item=graph.edges.get(k),id=edgeId(k);
   entries.set(id,{item,node:false});
   const rel=readRelation(graph,item);
   add(picker,'option',(beginner?'':item.type+' · ')+short(caption(graph.nodes.get(item.from)),26)+' → '+rel.direct+' → '+short(caption(graph.nodes.get(item.to)),26)).value=id;
  }
  const preferred=(beginner&&result.nodes.find(n=>n.label==='Sentido'&&model.count(n.key)))||result.nodes.find(n=>n.label==='Nucleo'&&model.count(n.key))||result.nodes.find(n=>model.count(n.key))||result.nodes[0];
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
   occupied.push(positions.get(k));extra.push(element(graph,model,k,true,positions,beginner));
  }
  for(const k of next.edges)if(!current.edges.has(k))extra.push(element(graph,model,k,false,positions,beginner));
  cy?.batch?.(()=>{
   for(const k of current.edges)if(!next.edges.has(k))cy.getElementById(edgeId(k)).remove();
   for(const k of current.nodes)if(!next.nodes.has(k))cy.getElementById(nodeId(k)).remove();
   if(extra.length)cy.add(extra);
  });
  current=next;refreshList();
  if(cy)status.textContent=beginner?(extra.length?'Si la rama queda fuera de la vista, usá Centrar grafo.':''):extra.length?'Se conservó el encuadre. Usá Centrar resultado para ver todas las ramas.':'Se conservó el encuadre.';
 }
 function expand(){
  if(!disposed&&focus?.node&&model.count(focus.item.key))update(model.toggle(focus.item.key));
 }
 function resize(){
  if(disposed||!cy||(!beginner&&!panel.open)||canvas.clientWidth===0||canvas.clientHeight===0)return;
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
   const elements=[...[...current.nodes].map(k=>element(graph,model,k,true,positions,beginner)),
    ...[...current.edges].map(k=>element(graph,model,k,false,positions,beginner))];
   cy=factory({container:canvas,elements,layout:{name:'preset',fit:false},style:beginner?readingStyles(host.ownerDocument):styles,boxSelectionEnabled:false,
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
 const win=host.ownerDocument?.defaultView;
 const changeSize=()=>{if(cy&&!disposed)cy.style?.(readingStyles(host.ownerDocument));};
 if(beginner)win?.addEventListener('agora:reading-size',changeSize);
 else panel.addEventListener('toggle',()=>{if(panel.open)start();});
 if(auto){if(!beginner)panel.open=true;start();}
 return {destroy(){disposed=true;if(beginner)win?.removeEventListener('agora:reading-size',changeSize);observer?.disconnect();cy?.destroy();cy=null;}};
}
