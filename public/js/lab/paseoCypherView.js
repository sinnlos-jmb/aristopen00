// Panel independiente dentro del modal: no modifica el grafo ni el paseo.
import {queriesForGraphItem,executePaseoQuery,SEMANTIC_EXAMPLES} from './paseoCypher.js';
import {esc} from '../ui.js';
export function mountPaseoCypher(root,data,{load,styles}={}){
 if(!data)return null;
 const panel=document.createElement('details');panel.className='paseo-cypher';panel.style.marginBlock='1rem';
 panel.innerHTML=`<summary>Investigar con Cypher · solo lectura</summary><p class="paseo-note">Prepará una consulta a partir de un nodo, editála o elegí un ejemplo. El intérprete admite únicamente los patrones del catálogo semántico y LIMIT 1–50. No consulta Neo4j, no modifica datos ni llama a la IA.</p><div data-cypher-focus></div><label>Ejemplos <select data-cypher-example><option value="">Elegir ejemplo</option>${SEMANTIC_EXAMPLES.map(([name],i)=>`<option value="${i}">${esc(name)}</option>`).join('')}</select></label><form data-cypher-form><label>Consulta Cypher<textarea rows="4" maxlength="1500" required data-cypher-query></textarea></label><button type="submit">Ejecutar consulta</button></form><p role="status" data-cypher-status></p><div hidden data-cypher-canvas class="paseo-canvas" aria-hidden="true"></div><button type="button" data-cypher-fit hidden>Encuadrar resultado</button><details data-cypher-results hidden><summary>Nodos y relaciones recuperados</summary><div data-cypher-index class="paseo-graph-index"></div></details><pre data-cypher-detail style="white-space:pre-wrap;overflow-wrap:anywhere"></pre>`;
 root.querySelector('.paseo-graph-workspace').before(panel);
 const q=s=>panel.querySelector(s),input=q('[data-cypher-query]'),status=q('[data-cypher-status]'),canvas=q('[data-cypher-canvas]'),fit=q('[data-cypher-fit]'),index=q('[data-cypher-index]'),detail=q('[data-cypher-detail]'),results=q('[data-cypher-results]');
 let selectedQueries=[],resultItems=[],cy=null,closed=false,epoch=0,observer=null;
 function clear(){++epoch;cy?.destroy();cy=null;observer?.disconnect();observer=null;canvas.hidden=true;fit.hidden=true;results.hidden=true;index.replaceChildren();detail.textContent='';resultItems=[];}
 function prepare(query){if(!query)return;panel.open=true;input.value=query;input.focus();status.textContent='Consulta preparada. Ejecutala explícitamente para recuperar resultados.';}
 function selectItem(item){selectedQueries=queriesForGraphItem(item);q('[data-cypher-focus]').innerHTML=selectedQueries.map(([label],i)=>`<button type="button" data-cypher-template="${i}">${esc(label)} del elemento seleccionado</button>`).join('');}
 function inspect(i){const item=resultItems[i];if(!item)return;detail.textContent=JSON.stringify(item.record,null,2);const qs=queriesForGraphItem(item);if(qs.length)selectItem(item);cy?.elements().unselect();cy?.getElementById(item.id).select();}
 async function execute(){clear();const seq=epoch;let projection;
  try{({projection}=executePaseoQuery(data,input.value));}catch(error){status.textContent=error.message;return;}
  status.textContent=`${projection.total} filas disponibles · ${projection.nodes.length} nodos · ${projection.edges.length} aristas${projection.truncated?' · resultado limitado':''}. Relaciones recuperadas, no inferencias.`;
  resultItems=[...projection.nodes,...projection.edges];if(!resultItems.length)return;
  results.hidden=false;results.open=true;index.innerHTML=resultItems.map((x,i)=>`<button type="button" data-cypher-item="${i}">${esc(x.label)}</button>`).join('');
  try{const cytoscape=await load();if(closed||seq!==epoch)return;canvas.hidden=false;
   const elements=[...projection.nodes.map(n=>({group:'nodes',data:{id:n.id,label:n.label.length>100?n.label.slice(0,97)+'…':n.label},classes:n.kind==='concepto'?'concepto':n.kind==='evidencia'?'ficha':''})),...projection.edges.map(e=>({group:'edges',data:{id:e.id,source:e.source,target:e.target,label:e.label}}))];
   cy=cytoscape({container:canvas,elements,style:styles(canvas),layout:{name:'breadthfirst',directed:true,padding:25,spacingFactor:1.5},minZoom:.1,maxZoom:2.5,autoungrabify:false,boxSelectionEnabled:false});
   cy.on('tap','node, edge',event=>inspect(resultItems.findIndex(x=>x.id===event.target.id())));fit.hidden=false;
   if(typeof MutationObserver==='function'){observer=new MutationObserver(()=>{if(cy)cy.style(styles(canvas)).update();});for(const target of [document.documentElement,document.body])observer.observe(target,{attributes:true,attributeFilter:['class','style','data-theme','data-mode','data-color-scheme']});}
  }catch{if(!closed&&seq===epoch){cy?.destroy();cy=null;canvas.hidden=true;fit.hidden=true;status.textContent+=' Visor no disponible; consultá la lista.';}}
 }
 const click=event=>{const t=event.target.closest('button');if(!t)return;if(t.hasAttribute('data-cypher-template'))prepare(selectedQueries[Number(t.dataset.cypherTemplate)]?.[1]);else if(t.hasAttribute('data-cypher-item'))inspect(Number(t.dataset.cypherItem));else if(t.hasAttribute('data-cypher-fit'))cy?.fit(undefined,25);};
 const change=event=>{if(event.target.matches('[data-cypher-example]')&&event.target.value!=='')prepare(SEMANTIC_EXAMPLES[Number(event.target.value)]?.[1]);};
 const submit=event=>{if(event.target.matches('[data-cypher-form]')){event.preventDefault();execute();}};
 panel.addEventListener('click',click);panel.addEventListener('change',change);panel.addEventListener('submit',submit);
 return {selectItem,prepareSelected(){if(selectedQueries.length)prepare(selectedQueries[0][1]);else{panel.open=true;input.focus();status.textContent='Este elemento no tiene una plantilla directa en la gramática actual. Podés editar la consulta o elegir un ejemplo.';}},destroy(){closed=true;clear();panel.removeEventListener('click',click);panel.removeEventListener('change',change);panel.removeEventListener('submit',submit);panel.remove();}};
}
