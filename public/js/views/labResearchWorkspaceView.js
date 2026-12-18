import {mountVisiblePlayground} from '../lab/visibleGraphCypher.js';
import {esc} from '../ui.js';
import {fetchLabJSON,loadLabCorpus} from '../lab/labCorpus.js';
import {buildTagTrees} from '../lab/tagTreesGraph.js';
import {inspectNuclei,anchorMarkup} from '../lab/semanticNuclei.js';
import {inspectSemanticContract,inspectProposedSenses} from '../lab/semanticContract.js';
import {inspectHorizons} from '../lab/semanticHorizon.js';
import {semanticHashStatus} from '../lab/semanticDialogueReadiness.js';
import {thematicReadings} from '../lab/thematicRoutes.js';
import {buildResearchWorkspace} from '../lab/researchWorkspaceCatalog.js';
import {workspaceSelection,changeWorkspace,workspaceVisible,workspaceNeighbors,searchWorkspace,workspaceSnapshot,MAX_WORKSPACE_NODES} from '../lab/researchWorkspace.js';
import {createCompactFaqLayer,visibleCompactFaqs,compactGraphLabel,compactFaqControls,compactFaqDetail,toggleCompactFaq} from '../lab/paseoCompactFaq.js';
import {cargarCytoscape} from '../lab/cytoscapeLoader.js';
import {createGraphDoubleTap,graphThemePalette} from '../lab/paseoGraphInteraction.js';
import {downloadJSON} from '../lab/session.js';
import {landmarkInventory,landmarkSenses,findWorkspacePath,acceptWorkspacePath,retainedWorkspacePaths} from '../lab/researchWorkspacePaths.js';
import {PILOT_NODES,MODES,articulationPilot,projectArticulation,modalEmphasis,modeDescription,pilotLegends,graphSignature,researchLabel} from '../lab/researchArticulation.js';
import {restoreWorkspace,readCollection,writeCollection,appendVariant,IMPORT_LIMIT} from '../lab/researchWorkspaceCollection.js';
import {centeredPan,additionDelta} from '../lab/researchWorkspaceLayout.js';
import {mountResearchExplanation} from '../lab/researchGraphExplanationView.js';
import {mountResearchArchive} from '../lab/researchArchiveView.js';
import {mountResearchDialogue} from '../lab/researchGraphDialogueView.js';
import {mountResearchNotes} from '../lab/researchNotesView.js';
import {mountPersonalManual} from '../lab/personalManualView.js';
import {collectManualMaterials} from '../lab/personalManualSources.js';
import {answerMaterial,noteMaterial} from '../lab/personalManual.js';
import {mountPersonalCards} from '../lab/researchPersonalCardsView.js';
import {mountWorkspaceCypher} from '../lab/researchWorkspaceCypherView.js';
import {TRANSITION_NOTES} from '../lab/semanticReview.js';
const kindLabel={nucleo:'Núcleo',concepto:'Concepto',ficha:'FAQ','faq-parte':'Apoyo breve'};
const button=(attr,id,label)=>`<button type="button" ${attr}="${esc(id)}">${esc(label)}</button>`;
function styles(p){return [
 {selector:'node',style:{shape:'round-rectangle',width:180,height:68,'background-color':p.node,'border-width':2,'border-color':p.nodeBorder,label:'data(label)','text-wrap':'wrap','text-max-width':166,'text-valign':'center','text-halign':'center','font-size':13,color:p.text}},
 {selector:'node.concepto',style:{shape:'ellipse','background-color':p.concept,'border-color':p.conceptBorder,width:150,height:70,'text-max-width':136}},
 {selector:'node.ficha, node.faq-parte',style:{'background-color':p.sheet,'border-color':p.sheetBorder}},
 {selector:'node.faq-parte',style:{'border-style':'dashed',width:146,height:56,'text-max-width':134,'font-size':11}},
 {selector:'edge',style:{width:1.6,'line-color':p.edge,'target-arrow-shape':'triangle','target-arrow-color':p.edge,'curve-style':'bezier',label:'data(label)','font-size':10,'text-wrap':'wrap','text-max-width':145,color:p.edgeText,'text-background-color':p.edgeBackground,'text-background-opacity':1,'text-background-padding':2}},
 {selector:'edge.apoyo, edge.documental, edge.identidad, edge.faq-visual',style:{'line-style':'dotted','target-arrow-shape':'none'}},
 {selector:'edge.faq-secuencia',style:{'line-style':'dashed','line-color':p.sheetEdge,'target-arrow-color':p.sheetEdge}},
 {selector:'node.esencial',style:{'border-width':5,'border-style':'double','border-color':p.nodeBorder}},
 {selector:'node.nexo',style:{'border-width':4,'border-style':'double','border-color':p.freeEdge}},
 {selector:'edge.rw-route',style:{width:3,'line-color':p.sheetEdge,'target-arrow-color':p.sheetEdge}},
 {selector:'edge.articulacion-visual',style:{'line-style':'dashed','line-color':p.sheetEdge,'target-arrow-color':p.sheetEdge,width:3}},
 {selector:'node.rw-active',style:{'border-width':6,'border-color':p.nodeBorder,'background-color':p.node}},
 {selector:'edge.rw-active',style:{width:4,'line-color':p.nodeBorder,'target-arrow-color':p.nodeBorder}},
 {selector:'node.rw-potential',style:{'border-width':6,'border-color':p.sheetBorder,'background-color':p.sheet}},
 {selector:'edge.rw-potential',style:{width:4,'line-color':p.sheetBorder,'target-arrow-color':p.sheetBorder}},
 {selector:'node:selected',style:{'border-color':p.selected,'border-width':4}},
 {selector:'edge:selected',style:{'line-color':p.selected,'target-arrow-color':p.selected,width:4}}
 ];}
export function createLabResearchWorkspaceView({load=cargarCytoscape}={}){
 const el=document.createElement('div');el.className='view-lab scrollable has-scroll';
 const abort=new AbortController(),doubleTap=createGraphDoubleTap(),positions=new Map(),opened=new Set();
 let disposed=false,model,check,layer,items,cy,selected=new Set(),focus=null,visible,themeObserver;
 let pilot=null,pilotEnabled=false,mode='neutral',documentary=true,explanation=null,dialogue=null,archive=null,noteView=null,manual=null,cardsView=null,cypherView=null,playground=null;
 let records=[],parentVariant=null,collectionAvailable=true,importEpoch=0;
 const panels={left:true,right:true};
 let landmarks=[],landmarkRoles=new Map(),candidate=null,acceptedPaths=[];
 const pathDraft={target:'',sense:'',end:'',structural:false};
 el.innerHTML=`<style>
 .research-workspace{padding:1rem;max-width:1800px;margin:auto}.rw-tools{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:.6rem 0}.rw-grid{display:grid;grid-template-columns:minmax(210px,1fr) minmax(0,3fr) minmax(240px,1.3fr);gap:.75rem;align-items:start}.rw-panel{border:1px solid #8885;border-radius:8px;padding:.75rem;min-width:0;overflow-wrap:anywhere}.rw-panel h2{font-size:1rem;margin:.2rem 0 .6rem}.rw-list{max-height:21rem;overflow:auto;display:grid;gap:.3rem}.rw-list button{text-align:left;white-space:normal}.rw-canvas{height:clamp(350px,64vh,740px);width:100%;border:1px solid #8886;border-radius:8px;background:var(--bg-card,#fff)}.rw-graph-wrap{border:1px solid #8885;border-radius:8px;padding:.4rem}.rw-legends{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.4rem;margin:.4rem 0}.rw-legends[hidden]{display:none}.rw-legend{border:1px solid #8886;border-radius:6px;padding:.45rem;font-size:.88rem}.rw-legend p{margin:.25rem 0}.rw-panel p{white-space:pre-wrap}.rw-panel input,.rw-panel select{width:100%;box-sizing:border-box;margin-bottom:.45rem}.rw-panel details{margin:.5rem 0}.rw-panel input[type=checkbox]{width:auto;margin:0 .25rem 0 0}.rw-path-preview{max-height:19rem;overflow:auto;padding-right:.5rem}.rw-panel mark{color:#222;background:#f5d77e}.rw-panel [lang=grc]{font-size:1.08em}.rw-panel button[aria-current=true]{outline:2px solid currentColor}.rw-inspector{max-height:75vh;overflow:auto}@media(max-width:1100px){.rw-grid{grid-template-columns:minmax(200px,1fr) minmax(0,2.5fr)}.rw-inspector{grid-column:1/-1;max-height:none}}@media(max-width:680px){.rw-grid{grid-template-columns:minmax(0,1fr)}.rw-inspector{grid-column:auto}.rw-list{max-height:12rem}}

 /* Las áreas conservan el orden de lectura. Los controles quedan fuera de los paneles. */
 .rw-grid{grid-template-areas:"left graph right"}.rw-grid>[data-rw-left]{grid-area:left}.rw-grid>[data-rw-graph]{grid-area:graph;min-width:0}.rw-grid>[data-rw-right]{grid-area:right}.rw-grid>[hidden],.rw-addition[hidden]{display:none!important}
 .rw-grid[data-panels="right"]{grid-template-columns:minmax(0,3fr) minmax(240px,1.3fr);grid-template-areas:"graph right"}
 .rw-grid[data-panels="left"]{grid-template-columns:minmax(210px,1fr) minmax(0,3fr);grid-template-areas:"left graph"}
 .rw-grid[data-panels="none"]{grid-template-columns:minmax(0,1fr);grid-template-areas:"graph"}
 .rw-panel-tools button[aria-expanded="false"]{opacity:.85}.rw-addition{border:1px solid #8885;border-radius:6px;padding:.4rem;margin:.4rem 0}.rw-addition summary{cursor:pointer}.rw-addition ul{max-height:12rem;overflow:auto;padding-left:1.2rem}.rw-addition button{white-space:normal;text-align:left}
 @media(max-width:1100px){.rw-grid[data-panels="both"]{grid-template-columns:minmax(200px,1fr) minmax(0,2.5fr);grid-template-areas:"left graph" "right right"}.rw-grid[data-panels="right"]{grid-template-columns:minmax(0,1fr);grid-template-areas:"graph" "right"}.rw-grid[data-panels="left"]{grid-template-columns:minmax(200px,1fr) minmax(0,2.5fr);grid-template-areas:"left graph"}}
 @media(max-width:680px){.rw-grid[data-panels="both"]{grid-template-columns:minmax(0,1fr);grid-template-areas:"left" "graph" "right"}.rw-grid[data-panels="left"]{grid-template-columns:minmax(0,1fr);grid-template-areas:"left" "graph"}}
 .rw-manual textarea{width:100%;box-sizing:border-box}.rw-manual p{white-space:pre-wrap;overflow-wrap:anywhere}.rw-manual select{max-width:100%}.rw-note-stage{position:relative;min-width:0}.rw-note-overlay{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2}.rw-note-overlay[hidden]{display:none}.rw-note-links{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.rw-note-links line{stroke:#a07824;stroke-width:1.5;stroke-dasharray:4 4}.rw-sticky{box-sizing:border-box;position:absolute;width:200px;max-width:90%;padding:.45rem;border:1px solid #a78333;border-radius:5px;background:#fff3bd;color:#3d3117;box-shadow:0 2px 6px #0003;pointer-events:auto;font-size:.82rem;overflow-wrap:anywhere}.rw-sticky .rw-note-handle{display:block;width:100%;text-align:left;cursor:grab;touch-action:none;font-weight:bold;background:#f5df89;color:#3d3117;border:1px solid #b99b4b;border-radius:3px;padding:.2rem}.rw-sticky .rw-note-handle:active{cursor:grabbing}.rw-sticky p{white-space:pre-wrap;max-height:108px;overflow:auto;margin:.35rem 0}.rw-sticky small{display:block;margin-top:.25rem}.rw-note-row{border-top:1px solid #8885;margin-top:.5rem;padding-top:.35rem}.rw-note-row p{white-space:pre-wrap;overflow-wrap:anywhere}.rw-notes-panel textarea{width:100%;box-sizing:border-box}.rw-notes-panel form[hidden]{display:none}
 </style><main class="research-workspace"><header><p class="hint">Laboratorio · N1-U.22.6a · Manual personal</p><h1>Trayectos de investigación filosófica</h1><p>Construí tu propio grafo. Las conexiones proceden del catálogo activo; una coincidencia documental no equivale a una inferencia.</p><p class="hint">Modalidades experimentales · IA solo a pedido. <a href="#/lab/trayectos-tematicos">Trayecto temático anterior</a> · <a href="#/lab/paseos">Paseos</a></p></header><p role="status" data-status>Verificando el corpus activo…</p><section data-work hidden><div class="rw-tools"><button type="button" data-action="pilot">Cargar recorte R.2.1 (sustituye selección)</button><button type="button" data-action="seed">Hilo de enérgeia</button><button type="button" data-action="clear">Vaciar grafo</button><button type="button" data-action="fit">Encuadrar grafo</button><button type="button" data-action="export">Exportar selección JSON</button><button type="button" data-action="manual">Mi manual personal</button><button type="button" data-action="cypher">Investigar con Cypher</button><span data-count></span></div><div data-workspace-cypher></div><details class="rw-panel"><summary>Mis grafos · colección de la sesión</summary><p class="hint">Guardado voluntario en esta pestaña del navegador. Cada guardado crea una variante nueva, sin sobrescribir el original. Exportá JSON para conservarlo fuera de la sesión.</p><div class="rw-tools"><label>Importar selección JSON <input data-import type="file" accept=".json,application/json"></label><label>Nombre de variante <input data-variant-title maxlength="120" placeholder="Función y lógos"></label><button type="button" data-action="save-variant">Guardar variante</button></div><p class="hint" data-variant-origin></p><div class="rw-list" data-collection></div><p role="status" data-collection-status></p></details><details class="rw-panel" open><summary>Conectar con nodos esenciales y nexos</summary><div data-path-panel></div></details><div class="rw-tools rw-panel-tools" aria-label="Distribución del espacio gráfico"><button type="button" data-action="toggle-left" aria-expanded="true" aria-controls="rw-left-panel">Ocultar buscador</button><button type="button" data-action="toggle-right" aria-expanded="true" aria-controls="rw-right-panel">Ocultar inspector</button><button type="button" data-action="toggle-panels">Solo grafo</button></div><div class="rw-grid" data-panels="both"><aside class="rw-panel" id="rw-left-panel" data-rw-left><h2>Agregar nodos</h2><label>Buscar por nombre, griego o ID<input data-search type="search" autocomplete="off" placeholder="alma, bien, n04…"></label><label>Tipo<select data-kind><option value="all">Todos</option><option value="nucleo">Núcleos</option><option value="concepto">Conceptos</option><option value="ficha">FAQ</option></select></label><p class="hint" data-search-count></p><div class="rw-list" data-results></div><h2>Nodos seleccionados</h2><div class="rw-list" data-selected></div></aside><section data-rw-graph><div class="rw-graph-wrap"><div class="rw-tools"><label>Modalidad <select data-mode><option value="neutral">Neutra</option><option value="active">Activa</option><option value="potential">Potencial</option></select></label><label><input type="checkbox" data-legends checked> Leyendas del recorte</label><button type="button" data-action="new-note">Nueva nota personal</button><label><input type="checkbox" data-documentary checked> Apoyos documentales y jerarquías</label></div><p class="hint" data-mode-note></p><div class="rw-legends" data-legends-box hidden></div><div class="rw-note-stage"><div class="rw-canvas" data-canvas aria-label="Grafo de investigación"></div><div class="rw-note-overlay" data-note-overlay></div></div><div data-notes-panel></div><details class="rw-addition" data-addition hidden></details></div><p class="hint">Arrastrá los nodos, acercá con la rueda. Un clic inspecciona; doble clic en una FAQ despliega sus apoyos. Las líneas punteadas son apoyos documentales o de presentación. La arista discontinua con flecha del recorte R.2.1 es una proyección editorial desplegable, no una nueva relación del catálogo.</p></section><aside class="rw-panel rw-inspector" id="rw-right-panel" data-rw-right data-detail aria-label="Inspector"></aside></div><div data-manual></div><div data-explanation></div><p class="hint" data-identity></p></section></main>`;
 const $=s=>el.querySelector(s),canvas=$('[data-canvas]'),status=$('[data-status]');
 const say=s=>{status.textContent=s;};
 const label=id=>researchLabel(items.get(id))||compactGraphLabel(items.get(id));
 function setPanels(left,right){
  const before={width:cy.width(),height:cy.height()},pan={...cy.pan()};
  panels.left=left;panels.right=right;
  $('[data-rw-left]').hidden=!left;$('[data-rw-right]').hidden=!right;
  $('.rw-grid').dataset.panels=left?(right?'both':'left'):(right?'right':'none');
  for(const [side,shown,name] of [['left',left,'buscador'],['right',right,'inspector']]){const b=$('[data-action="toggle-'+side+'"]');b.setAttribute('aria-expanded',String(shown));b.textContent=(shown?'Ocultar ':'Mostrar ')+name;}
  $('[data-action="toggle-panels"]').textContent=left||right?'Solo grafo':'Mostrar ambos paneles';
  cy.resize();const next=centeredPan(pan,before,{width:cy.width(),height:cy.height()});if(next)cy.pan(next);
 }
 function clearAddition(){const box=$('[data-addition]');box.hidden=true;box.open=false;box.replaceChildren();}
 function showAddition(before,id){
  const delta=additionDelta(before,visible,id,items);if(!delta)return;
  const box=$('[data-addition]'),count=delta.incident.length+delta.other.length;
  const list=ids=>ids.map(k=>{const e=items.get(k);return `<li>${button('data-graph-item',k,`${label(e.source)} → ${e.label||'Apoyo'} → ${label(e.target)}`)}</li>`;}).join('');
  box.innerHTML=`<summary>Última incorporación: ${esc(label(id))} · ${count} conexiones nuevas visibles</summary><p class="hint">Comparación con la selección anterior. No es una evaluación del valor filosófico de las relaciones.</p>${delta.incident.length?`<ul>${list(delta.incident)}</ul>`:'<p>No aparecieron conexiones incidentes visibles con esta presentación.</p>'}${delta.other.length?`<p>Otras conexiones que ahora se muestran:</p><ul>${list(delta.other)}</ul>`:''}${delta.removed.length?`<p class="hint">${delta.removed.length} conexiones dejaron de mostrarse al cambiar la proyección (por ejemplo, al desplegar una mediación).</p>`:''}${button('data-remove',id,'Quitar esta incorporación')}`;
  box.hidden=false;box.open=false;
 }
 function remember(){cy?.nodes().forEach(n=>positions.set(n.id(),{...n.position()}));}
 function nextPosition(id){
  if(positions.has(id))return positions.get(id);
  const other=items.get(id)?.parentId||[...visible.edges].map(e=>items.get(e)).find(e=>(e.source===id&&cy.getElementById(e.target).length)||(e.target===id&&cy.getElementById(e.source).length));
  const anchor=typeof other==='string'?other:other?(other.source===id?other.target:other.source):null;
  const p=anchor&&cy.getElementById(anchor).length?cy.getElementById(anchor).position():{x:0,y:0};
  const used=cy.nodes().map(n=>n.position());
  if(!used.length)return {x:0,y:0};
  for(let i=0;i<300;i++){const q={x:p.x+240+Math.floor(i/5)*220,y:p.y+((i%5)-2)*110};if(used.every(v=>Math.abs(v.x-q.x)>185||Math.abs(v.y-q.y)>76))return q;}
  return {x:p.x+240,y:p.y+used.length*110};
 }
 function search(){const matches=searchWorkspace(model,selected,$('[data-search]').value,$('[data-kind]').value);$('[data-search-count]').textContent=matches.length+' disponibles'+(matches.length>60?' · primeros 60; afiná la búsqueda':'');$('[data-results]').innerHTML=matches.slice(0,60).map(n=>button('data-add',n.id,`${kindLabel[n.kind]||n.kind} · ${n.label} (${n.uid||n.focus||n.fichaId})`)).join('')||'<p>Sin resultados.</p>';}
 function renderOrientation(){
  const emphasized=[...visible.nodes,...visible.edges].filter(id=>modalEmphasis(id,mode));
  $('[data-mode-note]').textContent=modeDescription(mode)+(mode!=='neutral'?' · Énfasis ('+(mode==='active'?'verde':'azul')+'): '+(emphasized.map(label).join(' · ')||'ningún elemento de esta selección tiene prioridad editorial registrada')+'. No cambia los nodos ni las relaciones; la explicación LLM sigue esta orientación.':' · Sin resaltado diferencial.');
  const box=$('[data-legends-box]');box.hidden=!pilotEnabled||!pilot||!$('[data-legends]').checked;box.innerHTML=pilotEnabled?pilotLegends(visible,pilot,mode).map(l=>`<article class="rw-legend"><b>${esc(l.title)}</b><p>${esc(l.text)}</p>${l.enigma?`<p><i>${esc(l.enigma)}</i></p><small>Pregunta editorial de investigación</small>`:''}</article>`).join(''):'';
  cy.elements().forEach(e=>{e.removeClass('rw-active rw-potential');if(modalEmphasis(e.id(),mode))e.addClass(mode==='active'?'rw-active':'rw-potential');});explanation?.refresh();dialogue?.refresh();
 }
 function sync(){
  clearAddition();candidate=null;acceptedPaths=retainedWorkspacePaths(model,selected,acceptedPaths);
  remember();for(const id of opened)if(!selected.has(id))opened.delete(id);
  visible=projectArticulation(visibleCompactFaqs(workspaceVisible(model,selected),layer,opened),items,pilot,{enabled:pilotEnabled,documentary});
  playground?.refresh();
  cy.batch(()=>{cy.edges().filter(e=>!visible.edges.has(e.id())).remove();cy.nodes().filter(n=>!visible.nodes.has(n.id())).remove();
   for(const id of visible.nodes){if(cy.getElementById(id).length)continue;const n=items.get(id);cy.add({group:'nodes',data:{id,label:label(id)},classes:[n.kind,landmarkRoles.get(id)].filter(Boolean).join(' '),position:nextPosition(id)});}
   for(const id of visible.edges){if(cy.getElementById(id).length)continue;const e=items.get(id);cy.add({group:'edges',data:{id,source:e.source,target:e.target,label:e.label},classes:e.kind});}
   const routeEdges=new Set(acceptedPaths.flatMap(p=>p.edgeIds));cy.edges().forEach(e=>{if(routeEdges.has(e.id()))e.addClass('rw-route');else e.removeClass('rw-route');});
  });
  if(!visible.nodes.has(focus)&&!visible.edges.has(focus))focus=[...selected][0]||null;
  $('[data-count]').textContent=`${selected.size}/${MAX_WORKSPACE_NODES} nodos principales · ${visible.nodes.size} visibles · ${visible.edges.size} conexiones`;
  search();inspect();renderOrientation();noteView?.refresh();cardsView?.refresh();
 }
 function renderPaths(){
  const panel=$('[data-path-panel]');if(!panel||!model)return;
  if(candidate&&candidate.start!==focus)candidate=null;
  const targets=landmarks.flatMap(l=>l.candidates.map(n=>({l,n})));
  if(!targets.some(v=>v.n.id===pathDraft.target)){pathDraft.target=targets[0]?.n.id||'';pathDraft.sense='';}
  const current=targets.find(v=>v.n.id===pathDraft.target),senses=current?.l.role==='nexo'?landmarkSenses(model,pathDraft.target):[];
  if(!senses.some(s=>s.id===pathDraft.sense))pathDraft.sense='';
  const ends=[...selected].filter(id=>id!==focus&&id!==pathDraft.target);
  if(!ends.includes(pathDraft.end))pathDraft.end='';
  const opt=(value,title,active)=>`<option value="${esc(value)}" ${active?'selected':''}>${esc(title)}</option>`;
  const ready=selected.has(focus)&&pathDraft.target&&focus!==pathDraft.target;
  const missing=landmarks.filter(l=>!l.candidates.length).map(l=>l.label);
  const ambiguous=landmarks.filter(l=>l.candidates.length>1).map(l=>l.label);
  const result=candidate?.status==='found'?`<div class="rw-path-preview"><p><b>Camino propuesto:</b> ${candidate.nodeIds.map(id=>esc(label(id))).join(' · ')}</p><ol>${candidate.steps.map(s=>{const e=model.edges.get(s.id);return `<li>${esc(label(s.from))} — ${esc(e.label||e.kind)} — ${esc(label(s.to))}<p class="hint">${esc(s.type)} · ${s.reversed?'recorrido inverso a la arista registrada':'dirección registrada'}${e.justification?' · '+esc(e.justification):''}${e.reference?' · '+esc(e.reference):''}</p>${s.proof.map(p=>`<p class="hint">Sentido ${esc(p.sense)} · ${esc(p.kind)} · ${esc(p.reference||p.source||'')}${p.determination?' · '+esc(p.determination):''}</p>`).join('')}</li>`;}).join('')}</ol></div><p class="hint">Se incorporan ${candidate.nodeIds.filter(id=>!selected.has(id)).length} nodos nuevos. Aparecerán también las demás conexiones registradas entre los nodos visibles. El camino es una opción de lectura, no una demostración.</p><button type="button" data-action="accept-path">Incorporar camino</button>`:candidate?`<p role="status">${esc(candidate.reason)}</p>`:'';
  panel.innerHTML=`<p class="hint">Origen: ${selected.has(focus)?esc(label(focus)):'seleccioná un nodo principal del grafo'}. Los esenciales orientan la investigación; los nexos permiten pasar por una determinación concreta.</p><div class="rw-tools"><label>Objetivo<select data-path-target>${targets.map(({l,n})=>opt(n.id,`${l.role==='esencial'?'Esencial':'Nexo'} · ${l.label} (${n.uid})`,n.id===pathDraft.target)).join('')||opt('','Sin objetivos registrados',true)}</select></label><label>Sentido del nexo<select data-path-sense ${senses.length?'':'disabled'}>${opt('','Sin restricción de sentido',!pathDraft.sense)}${senses.map(s=>opt(s.id,`${s.label} (${s.id})`,s.id===pathDraft.sense)).join('')}</select></label><label>Continuar hasta<select data-path-end>${opt('','Terminar en el objetivo',!pathDraft.end)}${ends.map(id=>opt(id,label(id),id===pathDraft.end)).join('')}</select></label><label><input type="checkbox" data-path-structural ${pathDraft.structural?'checked':''}> Admitir jerarquías</label><button type="button" data-action="preview-path" ${ready?'':'disabled'}>Buscar camino</button></div>${missing.length?`<p class="hint">Sin identidad localizada: ${esc(missing.join('; '))}. No se fabrican nodos.</p>`:''}${ambiguous.length?`<p class="hint">Más de una identidad posible: ${esc(ambiguous.join('; '))}. Elegí la identidad explícita.</p>`:''}<p class="hint">Preferencia: relaciones argumentativas antes que editoriales, remisiones, apoyos y jerarquías. El sentido elegido exige evidencia en cada enlace que toca el nexo; no se propaga a todo el camino.</p>${result}${acceptedPaths.length?`<p class="hint">${acceptedPaths.length} caminos incorporados aún íntegros en el catálogo (aristas visibles destacadas). Se conservan en la exportación.</p>`:''}`;
 }
 function inspect(){
  cypherView?.refresh();
  renderPaths();
  $('[data-selected]').innerHTML=[...selected].map(id=>`<div class="rw-tools">${button('data-graph-item',id,label(id))}${button('data-remove',id,'Quitar')}</div>`).join('')||'<p>Grafo vacío.</p>';
  for(const b of el.querySelectorAll('[data-selected] [data-graph-item]'))b.setAttribute('aria-current',String(b.dataset.graphItem===focus));
  cy.elements().unselect();if(focus)cy.getElementById(focus).select();
  const n=items.get(focus),detail=$('[data-detail]');if(!n){detail.innerHTML='<h2>Inspector</h2><p>Seleccioná o agregá un nodo.</p>';return;}
  if(n.kind.startsWith('faq-')){detail.innerHTML=compactFaqDetail(n,items);return;}
  if(n.kind==='articulacion-visual'){detail.innerHTML=`<h2>${esc(n.label)}</h2><p>${esc(n.justification)}</p><p>${esc(n.reference)}</p><p>${esc(n.limit)}</p><p class="hint">Proyección visual propuesta; no es una nueva arista del catálogo.</p><ol>${n.path.map(id=>{const e=model.edges.get(id);return `<li>${esc(label(e.source))} → ${esc(e.label)} → ${esc(label(e.target))}<p>${esc(e.justification)}</p></li>`;}).join('')}</ol>${button('data-action','expand-articulation','Desplegar mediación en el grafo')}`;return;}
  if(visible.edges.has(focus)){detail.innerHTML=`<h2>${esc(n.label)}</h2><p>${esc(label(n.source))} → ${esc(label(n.target))}</p><p>${esc(n.justification||n.reference||'')}</p><p class="hint">${esc(n.kind)} · ${esc(n.state||'')} · ${esc(n.voice||'')} · ${esc(typeof n.provenance==='string'?n.provenance:'')}</p>${button('data-graph-item',n.source,'Origen')} ${button('data-graph-item',n.target,'Destino')} ${n.kind==='transicion'?button('data-action','cypher','Consultar transición con Cypher'):''}<p>Relación registrada; no supone aprobación filosófica.</p>`;return;}
  let content='';
  if(n.kind==='nucleo'){
   content=`<p>${esc(n.formulation)}</p><p class="hint">${esc(n.state)} · ${esc(n.voice)}</p><details><summary>Límite de interpretación</summary><p>${esc(n.limit)}</p></details><details><summary>Apoyos bilingües</summary>${thematicReadings(check,n.focus).map(r=>`<details><summary>${esc(r.id)} · ${esc([...new Set(r.evidences.map(e=>e.subunidad))].join('; '))}</summary><p>${esc(r.es)}</p><p lang="grc">${anchorMarkup(r.gr,r.evidences[0].gr_ancla,esc)}</p><p class="hint">Párrafo completo de la edición activa.</p></details>`).join('')}</details>`;
  }else if(n.kind==='ficha')content=`<p>${esc(n.intro.join('\n\n'))}</p>${compactFaqControls(n,layer,opened)} <a href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">Leer ficha completa ↗</a><p class="hint">${esc(n.state)}</p>`;
  else if(n.kind==='concepto'){const senses=Array.isArray(n.source?.sentidos)?n.source.sentidos:[];content=`<p lang="grc">${esc(n.gr)}</p><p class="hint">${esc(n.uid)} · ${esc(n.tree||'')}</p>${senses.length?`<details><summary>Sentidos registrados (${senses.length})</summary>${senses.map(s=>`<p><b>${esc(s.label||s.id)}</b> · ${esc(s.def||s.descripcion||'')}</p>`).join('')}</details>`:''}`;}
  const neighbors=workspaceNeighbors(model,selected,n.id);
  const adjacent=[...visible.edges].map(id=>items.get(id)).filter(e=>e.source===n.id||e.target===n.id);
  detail.innerHTML=`<h2>${esc(label(n.id))}</h2><p class="hint">${esc(kindLabel[n.kind]||n.kind)} · ${esc(n.id)}</p>${content}<p>${button('data-remove',n.id,'Quitar del grafo')} ${['nucleo','concepto'].includes(n.kind)?button('data-action','cypher','Consultar con Cypher'):''}</p><details><summary>Conexiones visibles (${adjacent.length})</summary>${adjacent.map(e=>button('data-graph-item',e.id,`${label(e.source)} → ${e.label||'Apoyo'} → ${label(e.target)}`)).join(' ')||'<p>Ninguna.</p>'}</details><h3>Ampliar desde este nodo</h3><p class="hint">Vecinos por relaciones registradas; se admite explorar ambos sentidos sin invertir la arista.</p><div class="rw-list">${neighbors.map(v=>button('data-add',v.id,`${label(v.id)} · ${v.edges.map(e=>e.label).join('; ')}`)).join('')||'<p>No hay vecinos adicionales registrados.</p>'}</div>`;
 }
 function offerManual(build){try{manual?.offer(build());}catch(e){say(e.message);}}
 function capture(){
  remember();const base=workspaceSnapshot(model,selected,model.identity,{opened,positions,focus,viewport:{zoom:cy.zoom(),pan:cy.pan()}});
  return {...base,annotations:noteView?.getState(),personalCards:cardsView?.getState(),mode,focus:visible.nodes.has(focus)||visible.edges.has(focus)?focus:null,positions:[...visible.nodes].flatMap(id=>{const p=positions.get(id);return p?[{id,x:p.x,y:p.y}]:[];}),presentation:{pilot:pilotEnabled?'r2.1-ergon':null,documentary,legends:$('[data-legends]').checked,visibleEdgeIds:[...visible.edges],projectedEdge:visible.edges.has(pilot?.id)?pilot:null},connections:retainedWorkspacePaths(model,selected,acceptedPaths)};
 }
 const collectionStatus=s=>{$('[data-collection-status]').textContent=s;};
 function renderCollection(){
  $('[data-variant-origin]').textContent=parentVariant?'Variante de origen: '+(records.find(r=>r.id===parentVariant)?.title||'sin copia local'):'Sin variante de origen.';
  $('[data-collection]').innerHTML=records.map(r=>`<div class="rw-tools"><strong>${esc(r.title)}</strong><small>${esc(r.snapshot.mode||'')} · ${Array.isArray(r.snapshot.nodeIds)?r.snapshot.nodeIds.length:0} nodos${r.parent?' · variante derivada':''}</small>${button('data-open-variant',r.id,'Abrir')}${button('data-export-variant',r.id,'Exportar')}${button('data-delete-variant',r.id,'Quitar copia')}</div>`).join('')||'<p>Sin variantes guardadas.</p>';
  $('[data-action=save-variant]').disabled=!collectionAvailable;
 }
 function loadSnapshot(raw,origin=null){
  const v=restoreWorkspace(raw,{model,items,layer,pilot,expand:visibleCompactFaqs}); // validar antes de modificar
  cy.elements().remove();positions.clear();for(const [id,p] of v.positions)positions.set(id,p);
  selected=v.selected;opened.clear();for(const id of v.opened)opened.add(id);acceptedPaths=v.connections;mode=v.mode;focus=v.focus;pilotEnabled=v.pilotEnabled;documentary=v.documentary;
  $('[data-mode]').value=mode;$('[data-documentary]').checked=documentary;$('[data-legends]').checked=v.legends;parentVariant=origin;sync();
  noteView?.restoreState(v.annotations);cardsView?.restoreState(v.personalCards);
  if(v.viewport){cy.zoom(v.viewport.zoom);cy.pan(v.viewport.pan);}else if(cy.nodes().length)cy.fit(undefined,32);
  renderCollection();say('Grafo recuperado y editable; identidades verificadas contra la revisión activa.');
 }
 async function importFile(file){
  if(!file)return;const ticket=++importEpoch;try{if(file.size>IMPORT_LIMIT)throw Error('Archivo mayor de 512 KiB.');const raw=JSON.parse(await file.text());if(disposed||ticket!==importEpoch)return;loadSnapshot(raw);$('[data-variant-title]').value='';collectionStatus('Importación validada. Guardá una variante si querés conservarla en la sesión.');}catch(e){if(!disposed&&ticket===importEpoch)collectionStatus(e.message);}
 }
 function click(event){const b=event.target.closest('button');if(!b||!model||!cy)return;try{
  if(b.dataset.action==='new-note'){noteView?.newNote();}
  else if(b.dataset.action==='toggle-left'){setPanels(!panels.left,panels.right);}
  else if(b.dataset.action==='toggle-right'){setPanels(panels.left,!panels.right);}
  else if(b.dataset.action==='toggle-panels'){const show=!panels.left&&!panels.right;setPanels(show,show);}
  else if(b.dataset.action==='save-variant'){const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''),snapshot=capture();restoreWorkspace(snapshot,{model,items,layer,pilot,expand:visibleCompactFaqs});const next=appendVariant(records,{id,title:$('[data-variant-title]').value,parent:parentVariant,snapshot,created:new Date().toISOString()});writeCollection(sessionStorage,next);records=next;parentVariant=id;renderCollection();collectionStatus('Variante guardada en esta pestaña.');}
  else if(b.hasAttribute('data-open-variant')){const r=records.find(r=>r.id===b.dataset.openVariant);if(!r)return;loadSnapshot(r.snapshot,r.id);$('[data-variant-title]').value=r.title;collectionStatus('Variante abierta; los cambios no se guardan automáticamente.');}
  else if(b.hasAttribute('data-export-variant')){const r=records.find(r=>r.id===b.dataset.exportVariant);if(r)downloadJSON(r.snapshot,'agora-variante-'+r.id+'.json');}
  else if(b.hasAttribute('data-delete-variant')){const id=b.dataset.deleteVariant;const next=records.filter(r=>r.id!==id);writeCollection(sessionStorage,next);records=next;if(parentVariant===id)parentVariant=null;renderCollection();collectionStatus('Copia local quitada; grafo actual intacto.');}
  else if(b.hasAttribute('data-add')){const before=visible,id=b.dataset.add;selected=changeWorkspace(model,selected,'add',[id]);focus=id;sync();showAddition(before,id);say('Nodo incorporado; conexiones registradas actualizadas.');}
  else if(b.hasAttribute('data-remove')){selected=changeWorkspace(model,selected,'remove',[b.dataset.remove]);sync();say('Nodo quitado de esta selección, no del catálogo.');}
  else if(b.hasAttribute('data-graph-item')){const id=b.dataset.graphItem;if(visible.nodes.has(id)||visible.edges.has(id)){focus=id;inspect();}}
  else if(b.hasAttribute('data-faq-expand')){if(toggleCompactFaq(layer,opened,b.dataset.faqExpand,visible))sync();}
  else if(b.dataset.action==='preview-path'){candidate=findWorkspacePath(model,{start:focus,target:pathDraft.target,sense:pathDraft.sense,end:pathDraft.end||null,structural:pathDraft.structural});renderPaths();say(candidate.status==='found'?'Camino localizado. Revisalo antes de incorporarlo.':candidate.reason);}
  else if(b.dataset.action==='accept-path'){const result=acceptWorkspacePath(model,selected,candidate);selected=result.selected;acceptedPaths=[...acceptedPaths.filter(p=>JSON.stringify(p.edgeIds)!==JSON.stringify(result.path.edgeIds)||p.sense!==result.path.sense),result.path];focus=result.path.target;sync();say('Camino incorporado; se conservaron sus aristas y direcciones originales.');}
  else if(b.dataset.action==='pilot'){if(!pilot)throw Error('No se verificaron las transiciones del recorte.');parentVariant=null;renderCollection();selected=workspaceSelection(model,PILOT_NODES);opened.clear();acceptedPaths=[];pilotEnabled=true;documentary=false;$('[data-documentary]').checked=false;focus=pilot.id;positions.set(PILOT_NODES[0],{x:0,y:0});positions.set(PILOT_NODES[1],{x:360,y:0});sync();cy.fit(undefined,32);say('Recorte R.2.1 activo. La selección previa fue sustituida por el piloto; las notas personales se conservan.');}
  else if(b.dataset.action==='expand-articulation'){if(!pilot||!visible.edges.has(pilot.id))return;selected=changeWorkspace(model,selected,'add',[pilot.middle]);focus=pilot.middle;sync();say('Mediación desplegada mediante dos transiciones registradas. Quitar el nodo intermedio vuelve a condensarlas.');}
  else if(b.dataset.action==='fit'){if(cy.nodes().length)cy.fit(undefined,32);}
  else if(b.dataset.action==='seed'){pilotEnabled=false;selected=changeWorkspace(model,selected,'add',model.seed);focus=model.seed[0];sync();say('Hilo de enérgeia añadido, sin eliminar otros nodos.');}
  else if(b.dataset.action==='clear'){selected=workspaceSelection(model);focus=null;sync();say('Grafo vacío; catálogo y notas personales intactos.');}
  else if(b.dataset.action==='manual'){manual?.open();}
   else if(b.dataset.action==='cypher'){playground?.open();}
  else if(b.dataset.action==='export'){downloadJSON(capture(),'agora-trayecto-investigacion.json');say('Descarga solicitada. No se guarda en MariaDB.');}
 }catch(e){say(e.message);if(b.dataset.action==='save-variant'||b.hasAttribute('data-open-variant')||b.hasAttribute('data-delete-variant'))collectionStatus(e.message);}}
 function filter(e){if(!model||!cy)return;if(e.target.matches('[data-search], [data-kind]'))search();
  if(e.type!=='change')return;
  const field=e.target;if(field.matches('[data-import]')){const file=field.files?.[0];field.value='';void importFile(file);return;}if(field.matches('[data-mode]')){if(Object.hasOwn(MODES,field.value)){mode=field.value;renderOrientation();}return;}if(field.matches('[data-legends]')){renderOrientation();return;}if(field.matches('[data-documentary]')){documentary=field.checked;sync();return;}if(field.matches('[data-path-target]')){pathDraft.target=field.value;pathDraft.sense='';}else if(field.matches('[data-path-sense]'))pathDraft.sense=field.value;else if(field.matches('[data-path-end]'))pathDraft.end=field.value;else if(field.matches('[data-path-structural]'))pathDraft.structural=field.checked;else return;candidate=null;renderPaths();
 }
 el.addEventListener('click',click);el.addEventListener('input',filter);el.addEventListener('change',filter);
 const optional=url=>fetchLabJSON(url,abort.signal).catch(()=>null);
 Promise.all([fetchLabJSON('/lab/n1u1935e-nucleos-semanticos.json',abort.signal),loadLabCorpus(abort.signal),Promise.all(['n1u5-fichas-explicativas.json','n1u6-puentes-explicativos.json','n1u7-fichas-red-piloto.json'].map(f=>optional('/lab/'+f))),optional('/lab/n1u3-relaciones-proemio.json'),load()]).then(([catalog,{lectura,book},sheetFiles,proemioRelations,cytoscape])=>{
  if(disposed)return;const graph=buildTagTrees(lectura),subs=new Set((lectura.tags?.unidades||[]).flatMap(u=>(u.subunidades||[]).map(s=>`${u.id}/${s.id}`)));check=inspectNuclei(catalog,graph,book,subs);
  const issues=[...check.issues,...graph.issues,...inspectSemanticContract(catalog),...inspectHorizons(catalog),...inspectProposedSenses(catalog,graph).filter(s=>s.estado!=='propuesto')];if(issues.length)throw Error('Incidencias de integridad del catálogo activo.');const hashError=semanticHashStatus({pilot:catalog,options:{textHash:lectura.sha256_texto}});if(hashError)throw Error(hashError);
  model=buildResearchWorkspace({pilot:catalog,check,lectura,sheetFiles,proemioRelations});landmarks=landmarkInventory(model);landmarkRoles=new Map(landmarks.flatMap(l=>l.candidates.map(n=>[n.id,l.role])));layer=createCompactFaqLayer(model);items=new Map([...model.nodes,...model.edges,...layer.items]);pilot=articulationPilot(model);if(pilot)items.set(pilot.id,pilot);selected=workspaceSelection(model,model.seed);focus=model.seed[0];
  $('[data-work]').hidden=false;$('[data-identity]').textContent='Revisión '+model.identity.revision+' · Selección local temporal; exportá antes de salir. '+(model.sheetWarning?'FAQ no disponibles: '+model.sheetWarning:'');
  cy=cytoscape({container:canvas,elements:[],layout:{name:'preset',fit:false},minZoom:.12,maxZoom:2.8,wheelSensitivity:1.6,style:styles(graphThemePalette(getComputedStyle(canvas).backgroundColor))});
  dialogue=mountResearchDialogue($('[data-explanation]'),()=>({visible,items,identity:model.identity,mode,check,pilot,pilotEnabled}),()=>graphSignature(visible,mode,pilotEnabled),capture,{signal:abort.signal,onManual:t=>offerManual(()=>answerMaterial(t,'dialogue'))});
  explanation=mountResearchExplanation($('[data-explanation]'),()=>({visible,items,identity:model.identity,mode,check,pilot,pilotEnabled}),()=>graphSignature(visible,mode,pilotEnabled),{signal:abort.signal,capture,onManual:t=>offerManual(()=>answerMaterial(t,'explanation'))});
  cy.on('tap','node, edge',evt=>{const id=evt.target.id();focus=id;inspect();if(evt.target.isNode()&&doubleTap.tap(id,evt.renderedPosition,Date.now())&&toggleCompactFaq(layer,opened,id,visible))sync();});
  cy.on('drag','node',()=>doubleTap.reset());cy.on('pan zoom',()=>doubleTap.reset());
  const refresh=()=>{if(!disposed&&cy)cy.style(styles(graphThemePalette(getComputedStyle(canvas).backgroundColor))).update();};themeObserver=new MutationObserver(refresh);themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class','data-theme','style']});
  // Colocación del hilo inicial; no modificar zoom en operaciones posteriores.
  model.seed.forEach((id,i)=>positions.set(id,{x:(i%3)*260,y:Math.floor(i/3)*180}));sync();cy.fit(undefined,32);noteView=mountResearchNotes($('[data-notes-panel]'),$('[data-note-overlay]'),{cy,getFocus:()=>focus,getVisible:()=>visible,items,label,onCard:n=>cardsView?.fromNote(n),onManual:n=>offerManual(()=>noteMaterial(n,model.identity,n.target===null?'Grafo entero':label(n.target))),onFocus(id){if(visible.nodes.has(id)||visible.edges.has(id)){focus=id;inspect();}}});try{records=readCollection(sessionStorage);}catch(e){collectionAvailable=false;collectionStatus('Colección no disponible: '+e.message+' · La importación y exportación JSON siguen disponibles.');}renderCollection();archive=mountResearchArchive($('[data-explanation]'),{capture,loadGraph:loadSnapshot,dialogue,explanation,verifyGraph(raw){const v=restoreWorkspace(raw,{model,items,layer,pilot,expand:visibleCompactFaqs});const projected=projectArticulation(visibleCompactFaqs(workspaceVisible(model,v.selected),layer,v.opened),items,pilot,{enabled:v.pilotEnabled,documentary:v.documentary});return {visible:projected,signature:graphSignature(projected,v.mode,v.pilotEnabled)};}});
  manual=mountPersonalManual($('[data-manual]'),{getMaterials(){const n=items.get(focus);return collectManualMaterials({args:{visible,items,identity:model.identity,mode,check,pilot,pilotEnabled},snapshot:capture(),focus,readings:n?.kind==='nucleo'?thematicReadings(check,n.focus):[],notes:noteView.getState().notes,explanation:explanation.getState(),dialogue:dialogue.getState(),label});}});say('Grafo listo. '+(model.sheetWarning?'FAQ no disponibles; ver detalle al pie.':'Elegí un nodo para investigar.'));
  cypherView=mountWorkspaceCypher($('[data-workspace-cypher]'),{data:{pilot:catalog,check,options:{revision:lectura.revision,textHash:lectura.sha256_texto,contractIssues:issues,graphIssues:graph.issues,transitionNotes:TRANSITION_NOTES}},model,getFocus:()=>focus,getSelected:()=>selected,items,label,project:s=>projectArticulation(visibleCompactFaqs(workspaceVisible(model,s),layer,opened),items,pilot,{enabled:pilotEnabled,documentary}),onAdd(plan){const before=visible;selected=plan.next;focus=plan.addedNodes[0];sync();if(plan.addedNodes.length===1)showAddition(before,focus);say('Consulta incorporada: '+plan.addedNodes.length+' nodos nuevos; solo relaciones registradas y proyecciones existentes.');}});
  playground=mountVisiblePlayground($('[data-workspace-cypher] .rw-panel'),{
   origin:'investigacion',items,identity:model.identity,load,
   snapshot:()=>({visible}),selected:()=>focus,
   reveal(id){if(visible.nodes.has(id)){focus=id;inspect();}}
  });
  cardsView=mountPersonalCards($('[data-notes-panel]'),$('[data-note-overlay]').parentElement,{cy,getNotes:()=>noteView.getState().notes,getFocus:()=>focus,getVisible:()=>visible,label,identity:model.identity,onManual:m=>offerManual(()=>m)});
 }).catch(e=>{if(!disposed){playground?.destroy();cypherView?.destroy();cardsView?.destroy();manual?.destroy();noteView?.destroy();cy?.destroy();cy=null;themeObserver?.disconnect();$('[data-work]').hidden=true;say('No se pudo abrir el espacio: '+e.message);}});
 return {el,destroy(){disposed=true;abort.abort();themeObserver?.disconnect();explanation?.destroy();dialogue?.destroy();archive?.destroy();playground?.destroy();cypherView?.destroy();cardsView?.destroy();manual?.destroy();noteView?.destroy();cy?.destroy();cy=null;el.removeEventListener('click',click);el.removeEventListener('input',filter);el.removeEventListener('change',filter);}};
}
