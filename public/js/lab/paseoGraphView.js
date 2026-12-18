import {mountVisiblePlayground} from './visibleGraphCypher.js';
// Visor de cierre. El índice de botones funciona aun sin Cytoscape y con teclado.
import {cargarCytoscape} from './cytoscapeLoader.js';
import {branchEdges,sheetBranch,visiblePaseoExploration,fundamentalPath} from './paseoExploration.js';
import {createGraphDoubleTap,toggleLocalGraphBranches,graphThemePalette} from './paseoGraphInteraction.js';
import {mountPaseoCypher} from './paseoCypherView.js';
import {mountPaseoCuration} from './paseoCurationView.js';
import {curatedVisibility} from './paseoCuration.js';
import {paseoGraphElements} from './paseoGraph.js';
import {esc} from '../ui.js';
import {bindSemanticCitations} from './evidencePresentation.js';
import {createCompactFaqLayer,visibleCompactFaqs,toggleCompactFaq,compactGraphLabel,compactFaqControls,compactFaqDetail} from './paseoCompactFaq.js';
import {enrichVisiblePaseo} from './paseoVisibleRelations.js';

const graphStyles=palette=>[
   {selector:'node',style:{shape:'round-rectangle',width:238,height:92,'background-color':palette.node,'border-width':2,'border-color':palette.nodeBorder,label:'data(label)','text-wrap':'wrap','text-max-width':216,'text-valign':'center','text-halign':'center','font-size':13,color:palette.text}},
   {selector:'node.ficha',style:{'background-color':palette.sheet,'border-color':palette.sheetBorder}},
   {selector:'node.faq-parte',style:{'background-color':palette.sheet,'border-color':palette.sheetBorder,'border-style':'dashed',width:166,height:64,'text-max-width':150,'font-size':12}},
   {selector:'node.concepto',style:{shape:'ellipse','background-color':palette.concept,'border-color':palette.conceptBorder,width:166,height:80,'text-max-width':145}},
   {selector:'node.libre',style:{'background-color':palette.free,'border-style':'dashed'}},
   {selector:'edge',style:{width:2,'line-color':palette.edge,'target-arrow-shape':'triangle','target-arrow-color':palette.edge,'curve-style':'bezier',label:'data(label)','font-size':11,'text-wrap':'wrap','text-max-width':200,color:palette.edgeText,'text-background-color':palette.edgeBackground,'text-background-opacity':1,'text-background-padding':3}},
   {selector:'edge.apoyo, edge.documental, edge.identidad, edge.faq-visual',style:{'line-style':'dotted','target-arrow-shape':'none'}},
   {selector:'edge.faq-secuencia',style:{'line-style':'dashed','line-color':palette.sheetEdge,'target-arrow-color':palette.sheetEdge}},
   {selector:'edge.ficha-relacion',style:{'line-color':palette.sheetEdge,'target-arrow-color':palette.sheetEdge}},
   {selector:'edge.libre',style:{'line-style':'dashed','line-color':palette.freeEdge,'target-arrow-color':palette.freeEdge}},
   {selector:'node:selected',style:{'border-color':palette.selected,'border-width':4}},
   {selector:'edge.visible-enriched',style:{'line-style':'dashed','line-color':palette.sheetEdge,'target-arrow-color':palette.sheetEdge}},
   {selector:'edge:selected',style:{'line-color':palette.selected,'target-arrow-color':palette.selected,width:4}}
  ];

export function mountPaseoGraph(root,graph,renderTurn,{load=cargarCytoscape,exploration=null,onResume=()=>{},queryData=null,onCurationQuota=()=>{},profiles=[]}={}){
 let closed=false,cy=null,selected=null,themeObserver=null;
 const doubleTap=createGraphDoubleTap();
 const q=s=>root.querySelector(s),canvas=q('[data-paseo-canvas]'),detail=q('[data-paseo-detail]'),status=q('[data-paseo-graph-status]');
 const queryPanel=mountPaseoCypher(root,queryData,{load,styles:canvas=>graphStyles(graphThemePalette(getComputedStyle(canvas).backgroundColor))});
 const items=exploration?new Map([...exploration.nodes,...exploration.edges]):new Map([...graph.nodes,...graph.edges].map(x=>[x.id,x]));
 const faqLayer=createCompactFaqLayer(exploration),editorialFaqOpened=new Set(),curatedFaqOpened=new Set();
 for(const [id,item] of faqLayer.items)items.set(id,item);
 const editorialOpened=new Map(),curatedOpened=new Map(),editorialPages=new Map(),curatedPages=new Map(),positions=new Map();
 let opened=editorialOpened,pages=editorialPages,curatedSelection=null;
 const enrichment={editorial:true,curated:false};let addedRelations=new Set();
 const enrichmentControl=q('[data-graph-enrich]'),enrichmentStatus=q('[data-graph-enrich-status]');
 const perspective=()=>curatedSelection?'curated':'editorial';
 if(enrichmentControl){enrichmentControl.disabled=!exploration;enrichmentControl.checked=enrichment.editorial;}
 const faqOpened=()=>curatedSelection?curatedFaqOpened:editorialFaqOpened;
 const baseElements=paseoGraphElements(graph),baseById=new Map(baseElements.map(e=>[e.data.id,e]));
 let visible={nodes:new Set(graph.nodes.map(n=>n.id)),edges:new Set(graph.edges.map(e=>e.id))};
 const panel=root.querySelector('.paseo-cypher')??root.ownerDocument.createElement('details');
 if(!queryPanel){
  panel.className='paseo-cypher';
  const summary=root.ownerDocument.createElement('summary');summary.textContent='Investigar con Cypher · solo lectura';
  panel.append(summary);q('.paseo-graph-workspace').before(panel);
 }
 const playground=mountVisiblePlayground(panel,{
  origin:'paseos',items,identity:graph,load,catalog:!!queryPanel,
  snapshot:()=>({visible,perspective:perspective(),added:addedRelations}),
  selected:()=>selected,reveal:select
 });
 const e=x=>esc(String(x??'—'));
 const button=(id,group)=>{if(!exploration||curatedSelection)return '';const es=group==='fichas'?sheetBranch(exploration,id):branchEdges(exploration,id,group);if(!es.length)return '';const k=JSON.stringify([id,group]),active=opened.has(k);return `<button type="button" data-graph-branch="${e(group)}" data-branch-id="${e(id)}" aria-expanded="${active}">${active?'− Colapsar':'+ Desplegar'} ${group==='fichas'?'fichas relacionadas':'conceptos relacionados'} (${es.length} vínculos)</button>${active&&opened.get(k).length<es.length?`<button type="button" data-graph-more="${e(group)}" data-branch-id="${e(id)}">Mostrar más</button>`:''}`;};
 function extraControls(item){if(!exploration||!exploration.nodes.has(item.id))return '';return `<div class="paseo-branch-controls">${button(item.id,'fichas')}${button(item.id,'conceptos')}<button type="button" data-graph-horizon="phusis">Buscar camino hacia φύσις</button><button type="button" data-graph-horizon="theion">Buscar camino hacia τὸ θεῖον</button></div>`;}
 function sync(){
  if(!exploration)return;
  const underlying=curatedSelection?curatedVisibility(exploration,opened,curatedSelection):visiblePaseoExploration(exploration,opened);
  const enriched=enrichVisiblePaseo(exploration,underlying,enrichment[perspective()]);addedRelations=enriched.added;
  const next=visibleCompactFaqs(enriched,faqLayer,faqOpened());visible=next;playground.refresh();
  if(enrichmentControl)enrichmentControl.checked=enrichment[perspective()];
  if(enrichmentStatus)enrichmentStatus.textContent=addedRelations.size+' relaciones adicionales registradas'+(curatedSelection?' · fuera de la selección original de IA':'');
  if(cy){
   cy.nodes().forEach(n=>positions.set(n.id(),{...n.position()}));
   cy.batch(()=>{
    cy.edges().filter(n=>!next.edges.has(n.id())).remove();cy.nodes().filter(n=>!next.nodes.has(n.id())).remove();
    let i=0;for(const id of next.nodes){if(cy.getElementById(id).length)continue;const n=items.get(id),anchor=n.parentId||[...(exploration.links.get(id)||[])].map(k=>items.get(k)).map(v=>v.source===id?v.target:v.source).find(k=>cy.getElementById(k).length);const p=anchor?cy.getElementById(anchor).position():{x:0,y:0};const position=positions.get(id)||{x:p.x+320+Math.floor(i/6)*260,y:p.y+(i%6)*120};i++;cy.add(baseById.get(id)||{group:'nodes',data:{id,label:compactGraphLabel(n)},classes:n.kind,position});}
    for(const id of next.edges){if(cy.getElementById(id).length)continue;const v=items.get(id);cy.add(baseById.get(id)||{group:'edges',data:{id,source:v.source,target:v.target,label:v.label},classes:v.kind});}
    cy.edges().forEach(edge=>{if(addedRelations.has(edge.id()))edge.addClass('visible-enriched');else edge.removeClass('visible-enriched');});
   });
  }
  const list=q('[data-graph-extras]');if(list)list.innerHTML=[...next.nodes,...next.edges].filter(id=>!baseById.has(id)).map(id=>`<button type="button" data-graph-item="${e(id)}" aria-pressed="false">${next.nodes.has(id)?'':'↳ '}${e(compactGraphLabel(items.get(id)))}</button>`).join('');
  if(!next.nodes.has(selected)&&!next.edges.has(selected))selected=next.nodes.has(items.get(selected)?.parentId)?items.get(selected).parentId:graph.nodes.at(-1).id;
  select(selected);
 }
 function toggle(id,group,more=false){if(!exploration||!visible.nodes.has(id))return;const k=JSON.stringify([id,group]),es=group==='fichas'?sheetBranch(exploration,id):branchEdges(exploration,id,group);if(!more&&opened.has(k)){opened.delete(k);pages.delete(k);}else{const n=more?(pages.get(k)||18)+18:group==='fichas'&&exploration.base.has(id)?es.length:18;pages.set(k,n);opened.set(k,es.slice(0,n).map(e=>e.id));}sync();[...root.querySelectorAll('[data-graph-branch]')].find(b=>b.dataset.branchId===id&&b.dataset.graphBranch===group)?.focus();}

 function select(id){
  if(closed||!items.has(id)||(!visible.nodes.has(id)&&!visible.edges.has(id)))return;
  selected=id;const item=items.get(id);
  root.querySelectorAll('[data-graph-item]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.graphItem===id)));
  if(cy){cy.elements().unselect();cy.getElementById(id).select();}
  const e=x=>esc(String(x??'—'));
  if(Number.isInteger(item.index)){
   detail.innerHTML=`<h3>${e(item.label)}</h3>${renderTurn(item.index)}<details open><summary>Conceptos del núcleo ${e(item.focus)}</summary><p>${e(item.formulation)}</p><p class="paseo-note">Función argumentativa: ${e(item.argumentativeFunction)} · ${e(item.limit)}</p>${item.concepts.length?`<ul>${item.concepts.map(c=>`<li><strong>${e(c.label)}</strong>${c.sense?' · '+e(c.sense):''}${c.candidate?' · sentido candidato: '+e(c.candidate):''} ${c.anchor?`<span lang="grc">${e(c.anchor)}</span>`:''}<p>${e(c.determination)}${c.express?'':' · manifestación no expresa'}</p></li>`).join('')}</ul>`:'<p>No hay manifestaciones registradas.</p>'}<p class="paseo-note">Anclas del núcleo: ${e([...new Set(item.evidence.map(v=>v.reference))].join('; '))}</p></details>`;
   detail.querySelectorAll('.paseo-turn').forEach(bindSemanticCitations);
  }else if(faqLayer.items.has(id)){
   detail.innerHTML=compactFaqDetail(item,items);
  }else if(item.kind==='ficha'){
   detail.innerHTML=`<h3>${e(item.label)}</h3><p class="paseo-note">Ficha · ${e(item.state)}</p>${item.intro.slice(0,1).map(p=>`<p>${e(p)}</p>`).join('')}${item.intro.length>1?`<details><summary>Introducción completa</summary>${item.intro.slice(1).map(p=>`<p>${e(p)}</p>`).join('')}</details>`:''}<p>${e(item.references.join('; '))}</p><a href="${e(item.url)}" target="_blank" rel="noopener noreferrer">Abrir ficha y grafo ↗</a>`;
  }else if(item.kind==='concepto'){
   detail.innerHTML=`<h3>${e(item.label)} ${e(item.gr||'')}</h3><p>${e(item.uid)} · ${e(item.type)}</p>${typeof item.source?.definicion==='string'?`<p>${e(item.source.definicion)}</p>`:''}<details><summary>Propiedades registradas</summary><pre>${e(JSON.stringify(item.source,null,2))}</pre></details>`;
  }else if(!baseById.has(id)){
   detail.innerHTML=`<h3>${e(item.label)}</h3><p>${e(items.get(item.source)?.label)} → ${e(items.get(item.target)?.label)}</p><p>${e(item.justification||item.provenance||'Relación registrada')}</p><p>Tipo: ${e(item.type||item.kind)} · Voz: ${e(item.voice)} · Estado: ${e(item.state)} · Referencia: ${e(item.reference)} · Procedencia: ${e(item.provenance)}</p>${item.original?`<details><summary>Propiedades originales</summary><pre>${e(JSON.stringify(item.original,null,2))}</pre></details>`:''}<p class="paseo-note">Exploración de la base; no es un paso del paseo ni una deducción.</p>`;
  }else if(item.kind==='libre'){
   detail.innerHTML=`<h3>Pregunta propia</h3><p>Continuidad del recorrido sobre el núcleo ${e(item.to)}. No constituye una relación editorial ni una inferencia filosófica.</p><p>${e(item.antecedent)}.</p>`;
  }else{
   detail.innerHTML=`<h3>${e(item.label)}</h3><p><strong>${e(item.from)} → ${e(item.to)}</strong> · ${e(item.type)}</p><p>${e(item.justification)}</p>${item.note?`<p>${e(item.note.nota)}</p>`:''}<p class="paseo-note">Voz: ${e(item.voice)} · Estado: ${e(item.state)} · Orientaciones: ${e(item.orientations.join(', '))}</p><p class="paseo-note">Continuación editorial registrada; no equivale a una deducción.</p>`;
  }
  if(curatedSelection&&item.kind==='ficha'){const reason=curatedSelection.sheets.find(s=>s.id===id)?.reason;if(reason){const p=document.createElement('p');p.className='paseo-note';p.textContent='Pertinencia sugerida por IA: '+reason;detail.prepend(p);}}
  if(addedRelations.has(id)){const note=root.ownerDocument.createElement('p');note.className='paseo-note';note.textContent='Relación registrada entre nodos visibles, añadida por la vista; no es una arista nueva ni una selección de IA.';detail.prepend(note);}
  detail.insertAdjacentHTML('afterbegin',extraControls(item));
  detail.insertAdjacentHTML('afterbegin',compactFaqControls(item,faqLayer,faqOpened()));
  queryPanel?.selectItem(faqLayer.items.has(id)?null:item);
  if(queryPanel&&!faqLayer.items.has(id)){const control=document.createElement('button');control.type='button';control.textContent='Preparar consulta Cypher';control.addEventListener('click',()=>{playground.showCatalog();queryPanel.prepareSelected();});detail.prepend(control);}
 }
 function toggleFaq(id){
  if(!toggleCompactFaq(faqLayer,faqOpened(),id,visible))return false;
  selected=id;sync();
  detail.querySelector('[data-faq-expand]')?.focus();
  status.textContent=faqOpened().has(id)?'Subnodos de la ficha desplegados.':'Subnodos de la ficha colapsados.';
  return true;
 }
 const click=event=>{if(!canvas.contains(event.target))doubleTap.reset();const button=event.target.closest('[data-graph-item]'),branch=event.target.closest('[data-graph-branch]'),more=event.target.closest('[data-graph-more]'),horizon=event.target.closest('[data-graph-horizon]');if(button&&root.contains(button))select(button.dataset.graphItem);else if(branch)toggle(branch.dataset.branchId,branch.dataset.graphBranch);else if(more)toggle(more.dataset.branchId,more.dataset.graphMore,true);else if(horizon&&exploration){const result=fundamentalPath(exploration,selected,horizon.dataset.graphHorizon);if(result.status==='encontrado'){const k='horizonte:'+horizon.dataset.graphHorizon;opened.set(k,[...new Set([...(opened.get(k)||[]),...result.edges])]);sync();select(result.target);status.textContent='Camino registrado localizado (se admite recorrer aristas en ambos sentidos). No es una demostración.';}else status.textContent=result.status==='ausente'?'El concepto fundamental no se localizó por identidad exacta en el catálogo.':'No hay un camino registrado desde esta selección.';}else if(event.target.closest('[data-graph-collapse]')){opened.clear();pages.clear();sync();}else if(event.target.closest('[data-graph-fit]')&&cy)cy.fit(undefined,24);};
 const faqClick=event=>{const target=event.target.closest('[data-faq-expand]');if(target&&root.contains(target)){doubleTap.reset();toggleFaq(target.dataset.faqExpand);}else if(event.target.closest('[data-graph-collapse]'))faqOpened().clear();};
 root.addEventListener('click',faqClick,true);
 const changeEnrichment=()=>{if(closed||!exploration)return;enrichment[perspective()]=enrichmentControl.checked;sync();};
 enrichmentControl?.addEventListener('change',changeEnrichment);
 root.addEventListener('click',click);select(graph.nodes.at(-1).id);
 const curation=mountPaseoCuration(root,graph,exploration,{onQuota:onCurationQuota,profiles,getEditorialVisibility:()=>exploration?visiblePaseoExploration(exploration,editorialOpened):null,onSwitch(selection){curatedSelection=selection;opened=selection?curatedOpened:editorialOpened;pages=selection?curatedPages:editorialPages;doubleTap.reset();sync();}});
 const ready=Promise.resolve().then(load).then(cytoscape=>{
  if(closed||!root.isConnected)return;
  cy=cytoscape({container:canvas,elements:paseoGraphElements(graph),layout:{name:'preset',fit:true,padding:24},minZoom:.15,maxZoom:2.5,wheelSensitivity:1.6,boxSelectionEnabled:false,autoungrabify:false,style:graphStyles(graphThemePalette(getComputedStyle(canvas).backgroundColor))});
  // Un tap inspecciona; dos taps próximos sobre el mismo nodo alternan ramas locales.
  cy.on('tap',evt=>{
   const target=evt.target;
   if(target===cy||!target.isNode?.()){doubleTap.reset();if(target!==cy&&target.isEdge?.())select(target.id());return;}
   const id=target.id();select(id);
   if(doubleTap.tap(id,evt.renderedPosition,performance.now())&&exploration&&visible.nodes.has(id)){
    if(toggleFaq(id))return;
    if(curatedSelection)return;
    const result=toggleLocalGraphBranches(exploration,id,opened,pages);
    if(result.changed){sync();status.textContent=result.expanded?'Ramas locales desplegadas.':'Ramas locales colapsadas. Los caminos a los fundamentos se conservan.';}
   }
  });
  cy.on('drag','node',()=>doubleTap.reset());
  cy.on('pan zoom',()=>doubleTap.reset());
  const refreshTheme=()=>{if(!closed&&cy)cy.style(graphStyles(graphThemePalette(getComputedStyle(canvas).backgroundColor))).update();};
  if(typeof MutationObserver==='function'){
   themeObserver=new MutationObserver(refreshTheme);
   for(const target of [document.documentElement,document.body])if(target)themeObserver.observe(target,{attributes:true,attributeFilter:['class','style','data-theme','data-mode','data-color-scheme']});
  }
  sync();cy.getElementById(selected).select();status.textContent='N1-U.22.2.3 · Un clic inspecciona; doble clic en una ficha despliega sus subnodos, en otros nodos alterna ramas locales.';
  q('[data-graph-fit]').disabled=false;
 }).catch(()=>{if(!closed){cy?.destroy();cy=null;canvas.hidden=true;status.textContent='Visor gráfico no disponible. El camino y sus relaciones siguen accesibles en la lista.';}});
 const cancel=event=>{event.preventDefault();onResume();};root.addEventListener('cancel',cancel);
 return {ready,manualSnapshot(){return {perspective:perspective(),nodes:[...visible.nodes].map(id=>{const n=items.get(id),v=cy?.getElementById(id),p=v?.length?v.position():null;return {id,label:compactGraphLabel(n),kind:n.kind,...(Number.isFinite(p?.x)&&Number.isFinite(p?.y)?{x:p.x,y:p.y}:{})};}),edges:[...visible.edges].map(id=>{const e=items.get(id);return {id,source:e.source,target:e.target,kind:e.kind,label:e.label??'',justification:e.justification,reference:e.reference};})};},reviewSnapshot(){return {perspective:perspective(),enrichment:enrichment[perspective()],nodes:[...visible.nodes].map(id=>({id,label:compactGraphLabel(items.get(id)),kind:items.get(id)?.kind})),edges:[...visible.edges].map(id=>{const v=items.get(id);return {id,source:v?.source,target:v?.target,label:v?.label,kind:v?.kind,added:addedRelations.has(id)};})};},destroy(){closed=true;curation?.destroy();playground.destroy();queryPanel?.destroy();doubleTap.reset();themeObserver?.disconnect();enrichmentControl?.removeEventListener('change',changeEnrichment);root.removeEventListener('click',faqClick,true);root.removeEventListener('click',click);root.removeEventListener('cancel',cancel);cy?.destroy();cy=null;}};
}
export function paseoGraphHtml(graph,exploration=null){
 return `<dialog class="paseo-graph paseo-graph-modal" data-paseo-graph aria-labelledby="paseo-graph-title"><header class="paseo-graph-header"><button type="button" data-resume>Cerrar y retomar paseo</button><button type="button" data-graph-collapse>Colapsar exploración</button></header><h2 id="paseo-graph-title" tabindex="-1" data-paseo-focus>El camino recorrido</h2><p>${graph.nodes.length} ${graph.nodes.length===1?'pregunta':'preguntas'} · ${graph.edges.filter(e=>e.kind==='guiado').length} continuaciones editoriales · ${graph.edges.filter(e=>e.kind==='libre').length} preguntas propias</p><p class="paseo-note">Arrastrá los nodos. Doble clic en un nodo: desplegar o colapsar fichas y conceptos relacionados. Un clic abre el inspector, que conserva los controles por separado y las búsquedas de fundamentos. Las líneas discontinuas de preguntas propias no son relaciones del catálogo. Las fichas y conceptos explorados no cuentan como pasos. La exploración editorial no genera contenido; la selección con IA es voluntaria.</p>${exploration?.sheetWarning?`<p role="alert">${esc(exploration.sheetWarning)} Podés explorar conceptos.</p>`:''}<p role="status" data-paseo-graph-status>Cargando el visor…</p><div class="paseo-graph-workspace"><div class="paseo-graph-visual"><div data-paseo-canvas class="paseo-canvas" aria-hidden="true"></div><button type="button" data-graph-fit disabled>Encuadrar grafo</button><div class="paseo-note"><label><input type="checkbox" data-graph-enrich checked> Relaciones registradas entre nodos visibles</label><p data-graph-enrich-status role="status"></p></div></div><aside class="paseo-graph-inspector"><details><summary>Preguntas y relaciones del recorrido</summary><div class="paseo-graph-index">${graph.nodes.map((n,i)=>`${i?`<button type="button" class="paseo-edge-choice" data-graph-item="${esc(graph.edges[i-1].id)}" aria-pressed="false">↓ ${esc(graph.edges[i-1].label)}</button>`:''}<button type="button" data-graph-item="${esc(n.id)}" aria-pressed="false">${esc(n.label)}</button>`).join('')}</div></details><details open><summary>Fichas y conceptos desplegados</summary><div data-graph-extras class="paseo-graph-index"></div></details><section data-paseo-detail aria-label="Detalle del paso o relación"></section></aside></div><p class="paseo-note">El grafo existe durante esta visita. Podés incorporar su copia visible al manual personal y generar una edición PDF; eso no guarda automáticamente el recorrido completo.</p><div class="paseo-actions"><button type="button" data-resume>Retomar este paseo</button><button type="button" data-restart>Elegir otro tema</button></div></dialog>`;
}
