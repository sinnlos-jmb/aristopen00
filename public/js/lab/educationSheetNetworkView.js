import {lecturas} from './formacionDeseo.js';
// Vista independiente del catálogo. Cytoscape es opcional: lista navegable siempre disponible.
import {projectSheetNetwork} from './educationSheetNetwork.js';
import {cargarCytoscape} from './cytoscapeLoader.js';
import {allocateSheetPositions,captureSheetViewport,restoreSheetViewport} from './educationSheetViewport.js';
const add=(p,tag,text,cls)=>{const x=p.ownerDocument.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;p.append(x);return x;};
const button=(p,text,fn)=>{const b=add(p,'button',text);b.type='button';b.addEventListener('click',fn);return b;};
export function mountSheetNetwork(root,network,state,{inspect,load=cargarCytoscape,project=projectSheetNetwork,labels={},extraStyles=[]}={}){
 let cy=null,disposed=false,visible,lastTap=null;const positions=state.positions??=new Map();
 add(root,'h2',labels.title??'Red de fichas · Formación humana');add(root,'p',labels.description??'Seleccioná un nodo y desplegá o retraé su rama. Las subfichas organizan interpretaciones reutilizables. Cada paso presenta una parte de la explicación.');
 const tools=add(root,'div',null,'tools');button(tools,'Restablecer',()=>{state.expanded=new Set([network.root]);state.selected=network.root;sync();});button(tools,labels.expand??'Expandir subfichas',()=>{for(const n of network.nodes.values())if(n.kind==='ficha'&&network.branches.has(n.id))state.expanded.add(n.id);sync();});const fit=button(tools,'Centrar grafo',()=>{if(cy){cy.fit(undefined,36);captureSheetViewport(cy,state);}});fit.disabled=true;
 const l=add(tools,'label');const cb=add(l,'input');cb.type='checkbox';cb.checked=state.semantic; l.append(' '+(labels.semantic??'Mostrar aristas semánticas registradas'));cb.addEventListener('change',()=>{state.semantic=cb.checked;sync();});
 const status=add(root,'p','Cargando visor gráfico…','small');status.setAttribute('role','status');
 const canvas=add(root,'div',null,'sheet-network-canvas');canvas.setAttribute('aria-label',labels.canvas??'Grafo de fichas, núcleos y manifestaciones');
 add(root,'p',labels.legend??'Azul: ficha · verde: núcleo · gris: manifestación. Línea discontinua: composición/uso/pertenencia; flecha continua: relación o transición registrada. No toda transición constituye una inferencia.','small');
 const listBox=add(root,'details');listBox.open=true;add(listBox,'summary','Nodos visibles · navegación y expansión accesibles');const list=add(listBox,'div',null,'sheet-network-list');
 const inspector=add(root,'section',null,'sheet-network-inspector');
 function toggle(id){if(!visible.nodes.has(id)||!network.branches.has(id))return;state.selected=id;if(state.expanded.has(id))state.expanded.delete(id);else state.expanded.add(id);sync();}
 function select(id){if(!visible.nodes.has(id))return;state.selected=id;sync();}
 function renderDetails(){list.replaceChildren();for(const id of visible.nodes){const n=network.nodes.get(id),row=add(list,'div',null,'sheet-network-row');const b=button(row,n.label,()=>select(id));b.setAttribute('aria-current',String(id===state.selected));if(network.branches.has(id)){const active=state.expanded.has(id),t=button(row,active?'− Retraer':'+ Desplegar',()=>toggle(id));t.setAttribute('aria-expanded',String(active));t.setAttribute('aria-label',`${active?'Retraer':'Desplegar'} ${n.label}`);}}
  inspector.replaceChildren();const n=network.nodes.get(state.selected);add(inspector,'h3',n.label);const bar=add(inspector,'div',null,'tools');if(network.branches.has(n.id)){const expanded=state.expanded.has(n.id);const t=button(bar,expanded?'− Retraer rama':'+ Desplegar rama',()=>toggle(n.id));t.setAttribute('aria-expanded',String(expanded));}inspect(inspector,n);const incoming=[...network.edges.values()].filter(e=>e.target===n.id&&visible.edges.has(e.id));if(incoming.length){add(inspector,'h3','Conexiones entrantes visibles');for(const e of incoming)button(add(inspector,'p'),`${network.nodes.get(e.source).label} · ${e.label}`,()=>select(e.source));}
 }
 function sync(){visible=project(network,state.expanded,{semantic:state.semantic});if(!visible.nodes.has(state.selected))state.selected=network.root;renderDetails();if(!cy)return;
  const initial=!state.viewport;
  if(cy.nodes().length)captureSheetViewport(cy,state);
  const viewport=state.viewport;
  allocateSheetPositions(network,visible,positions);
  cy.batch(()=>{cy.edges().filter(e=>!visible.edges.has(e.id())).remove();cy.nodes().filter(n=>!visible.nodes.has(n.id())).remove();for(const id of visible.nodes){const n=network.nodes.get(id),label=(network.branches.has(id)?(state.expanded.has(id)?'− ':'+ '):'')+n.label;let e=cy.getElementById(id);if(!e.length){const position=positions.get(id);e=cy.add({group:'nodes',data:{id,label,kind:n.kind},...(position?{position}:{})});}e.data('label',label);e.toggleClass('chosen',id===state.selected);}for(const id of visible.edges){if(cy.getElementById(id).length)continue;const e=network.edges.get(id);cy.add({group:'edges',data:{id:e.id,source:e.source,target:e.target,label:lecturas[e.label]?.[0]||(e.rol?e.rol:e.kind==='composicion'?'incorpora':e.kind==='uso'&&e.label==='utiliza'?'recurre a':e.kind==='transicion'&&e.label==='abre'?'abre la cuestión de':e.label),kind:e.kind}});}});
  // La primera apertura establece la cámara inicial; las demás no ejecutan layout ni fit.
  if(initial&&!viewport)cy.fit(undefined,36);else restoreSheetViewport(cy,viewport);
  captureSheetViewport(cy,state);
 }
 sync();Promise.resolve().then(load).then(factory=>{if(disposed)return;cy=factory({container:canvas,elements:[],layout:{name:'preset',fit:false},minZoom:.12,maxZoom:2.5,style:[
 {selector:'node',style:{shape:'round-rectangle',width:170,height:58,label:'data(label)','text-wrap':'wrap','text-max-width':155,'text-valign':'center','text-halign':'center','font-size':12,color:'#17212a','background-color':'#dce7f5','border-width':2,'border-color':'#7194c0'}},
 {selector:'node[kind = "nucleo"]',style:{'background-color':'#dceee4','border-color':'#477d69'}},{selector:'node[kind = "manifestacion"]',style:{'background-color':'#ececec','border-color':'#888',width:145,height:48,'text-max-width':132}},
 {selector:'node.chosen',style:{'border-width':5,'border-color':'#9971c5'}},{selector:'edge',style:{width:1.5,'line-color':'#777','curve-style':'bezier','target-arrow-shape':'triangle','target-arrow-color':'#777',label:'data(label)','font-size':10,'text-wrap':'wrap','text-max-width':120,color:'#333','text-background-color':'#fff','text-background-opacity':.9,'text-background-padding':2}},
 {selector:'edge[kind = "composicion"],edge[kind = "uso"],edge[kind = "manifestacion"]',style:{'line-style':'dashed','target-arrow-shape':'none','line-color':'#7898c7'}},...extraStyles]});
  cy.on('tap','node',e=>{const id=e.target.id(),now=Date.now();if(lastTap?.id===id&&now-lastTap.time<350){lastTap=null;toggle(id);}else{lastTap={id,time:now};select(id);}});fit.disabled=false;status.textContent='Grafo interactivo: arrastrá nodos, desplazá el lienzo y usá zoom; doble toque para desplegar/retraer.';sync();
 }).catch(e=>{if(disposed)return;cy?.destroy();cy=null;canvas.hidden=true;fit.disabled=true;status.textContent='Visor no disponible: '+e.message+'. La navegación por lista sigue disponible.';});
 return {destroy(){disposed=true;if(cy){captureSheetViewport(cy,state);cy.destroy();}cy=null;}};
}
