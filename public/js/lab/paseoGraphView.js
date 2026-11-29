// Visor de cierre. El índice de botones funciona aun sin Cytoscape y con teclado.
import {cargarCytoscape} from './cytoscapeLoader.js';
import {paseoGraphElements} from './paseoGraph.js';
import {esc} from '../ui.js';
import {bindSemanticCitations} from './evidencePresentation.js';

export function mountPaseoGraph(root,graph,renderTurn,{load=cargarCytoscape}={}){
 let closed=false,cy=null,selected=null;
 const q=s=>root.querySelector(s),canvas=q('[data-paseo-canvas]'),detail=q('[data-paseo-detail]'),status=q('[data-paseo-graph-status]');
 const items=new Map([...graph.nodes,...graph.edges].map(x=>[x.id,x]));
 function select(id){
  if(closed||!items.has(id))return;
  selected=id;const item=items.get(id);
  root.querySelectorAll('[data-graph-item]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.graphItem===id)));
  if(cy){cy.elements().unselect();cy.getElementById(id).select();}
  const e=x=>esc(String(x??'—'));
  if(Number.isInteger(item.index)){
   detail.innerHTML=`<h3>${e(item.label)}</h3>${renderTurn(item.index)}<details open><summary>Conceptos del núcleo ${e(item.focus)}</summary><p>${e(item.formulation)}</p><p class="paseo-note">Función argumentativa: ${e(item.argumentativeFunction)} · ${e(item.limit)}</p>${item.concepts.length?`<ul>${item.concepts.map(c=>`<li><strong>${e(c.label)}</strong>${c.sense?' · '+e(c.sense):''}${c.candidate?' · sentido candidato: '+e(c.candidate):''} ${c.anchor?`<span lang="grc">${e(c.anchor)}</span>`:''}<p>${e(c.determination)}${c.express?'':' · manifestación no expresa'}</p></li>`).join('')}</ul>`:'<p>No hay manifestaciones registradas.</p>'}<p class="paseo-note">Anclas del núcleo: ${e([...new Set(item.evidence.map(v=>v.reference))].join('; '))}</p></details>`;
   detail.querySelectorAll('.paseo-turn').forEach(bindSemanticCitations);
  }else if(item.kind==='libre'){
   detail.innerHTML=`<h3>Pregunta propia</h3><p>Continuidad del recorrido sobre el núcleo ${e(item.to)}. No constituye una relación editorial ni una inferencia filosófica.</p><p>${e(item.antecedent)}.</p>`;
  }else{
   detail.innerHTML=`<h3>${e(item.label)}</h3><p><strong>${e(item.from)} → ${e(item.to)}</strong> · ${e(item.type)}</p><p>${e(item.justification)}</p>${item.note?`<p>${e(item.note.nota)}</p>`:''}<p class="paseo-note">Voz: ${e(item.voice)} · Estado: ${e(item.state)} · Orientaciones: ${e(item.orientations.join(', '))}</p><p class="paseo-note">Continuación editorial registrada; no equivale a una deducción.</p>`;
  }
 }
 const click=event=>{const button=event.target.closest('[data-graph-item]');if(button&&root.contains(button))select(button.dataset.graphItem);else if(event.target.closest('[data-graph-fit]')&&cy)cy.fit(undefined,24);};
 root.addEventListener('click',click);select(graph.nodes.at(-1).id);
 const ready=Promise.resolve().then(load).then(cytoscape=>{
  if(closed||!root.isConnected)return;
  cy=cytoscape({container:canvas,elements:paseoGraphElements(graph),layout:{name:'preset',fit:true,padding:24},minZoom:.15,maxZoom:2.5,boxSelectionEnabled:false,autoungrabify:true,style:[
   {selector:'node',style:{shape:'round-rectangle',width:238,height:92,'background-color':'#28584f','border-width':2,'border-color':'#83b8a8',label:'data(label)','text-wrap':'wrap','text-max-width':216,'text-valign':'center','text-halign':'center','font-size':13,color:'#ffffff'}},
   {selector:'node.libre',style:{'background-color':'#4b536e','border-style':'dashed'}},
   {selector:'edge',style:{width:2,'line-color':'#7c928f','target-arrow-shape':'triangle','target-arrow-color':'#7c928f','curve-style':'bezier',label:'data(label)','font-size':11,'text-wrap':'wrap','text-max-width':200,color:'#ffffff','text-background-color':'#39474b','text-background-opacity':1,'text-background-padding':3}},
   {selector:'edge.libre',style:{'line-style':'dashed','line-color':'#9b93c4','target-arrow-color':'#9b93c4'}},
   {selector:'node:selected',style:{'border-color':'#f3c365','border-width':4}},
   {selector:'edge:selected',style:{'line-color':'#f3c365','target-arrow-color':'#f3c365',width:4}}
  ]});
  cy.on('tap','node, edge',evt=>select(evt.target.id()));
  cy.getElementById(selected).select();status.textContent='Seleccioná una pregunta o una arista para examinarla.';
  q('[data-graph-fit]').disabled=false;
 }).catch(()=>{if(!closed){cy?.destroy();cy=null;canvas.hidden=true;status.textContent='Visor gráfico no disponible. El camino y sus relaciones siguen accesibles en la lista.';}});
 return {ready,destroy(){closed=true;root.removeEventListener('click',click);cy?.destroy();cy=null;}};
}
export function paseoGraphHtml(graph){
 return `<section class="paseo-graph" data-paseo-graph><h2 tabindex="-1" data-paseo-focus>El camino recorrido</h2><p>${graph.nodes.length} ${graph.nodes.length===1?'pregunta':'preguntas'} · ${graph.edges.filter(e=>e.kind==='guiado').length} continuaciones editoriales · ${graph.edges.filter(e=>e.kind==='libre').length} preguntas propias</p><p class="paseo-note">Solo pasos recorridos. Las líneas discontinuas indican preguntas propias; no son relaciones del catálogo. No se genera contenido.</p><p role="status" data-paseo-graph-status>Cargando el visor…</p><div data-paseo-canvas class="paseo-canvas" aria-hidden="true"></div><button type="button" data-graph-fit disabled>Encuadrar grafo</button><details open><summary>Preguntas y relaciones del recorrido</summary><div class="paseo-graph-index">${graph.nodes.map((n,i)=>`${i?`<button type="button" class="paseo-edge-choice" data-graph-item="${esc(graph.edges[i-1].id)}" aria-pressed="false">↓ ${esc(graph.edges[i-1].label)}</button>`:''}<button type="button" data-graph-item="${esc(n.id)}" aria-pressed="false">${esc(n.label)}</button>`).join('')}</div></details><section data-paseo-detail aria-label="Detalle del paso o relación"></section><p class="paseo-note">El grafo existe durante esta visita. Todavía no se guardan recorridos completos ni se exportan a PDF.</p><div class="paseo-actions"><button type="button" data-resume>Retomar este paseo</button><button type="button" data-restart>Elegir otro tema</button></div></section>`;
}
