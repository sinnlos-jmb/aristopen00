// 21.4c · Una selección explícita. Alternar no vuelve a llamar al proveedor.
import {curationPacket,validateCuration,CURATION_VERSION} from './paseoCuration.js';
import {mountCurationEvaluation} from './paseoCurationEvaluationView.js';
import {mountTaskProfileSelect,taskProfiles} from './paseoTaskProfiles.js';
export function mountPaseoCuration(root,graph,exploration,{onSwitch,onQuota=()=>{},fetchImpl=globalThis.fetch,getEditorialVisibility=()=>null,profiles=[]}={}){
 const header=root.querySelector('.paseo-graph-header');if(!header||!exploration)return null;
 const doc=root.ownerDocument,bar=doc.createElement('section');bar.className='paseo-curation';header.after(bar);
 bar.innerHTML='<div role="group" aria-label="Perspectiva del grafo"><button type="button" data-curation-editorial aria-pressed="true">Grafo editorial</button> <button type="button" data-curation-ia aria-pressed="false">Seleccionar fichas con IA</button></div><p class="paseo-note" data-curation-status role="status">Solo se consulta a OpenAI al solicitar una selección nueva. Puede consumir una generación del cupo y generar cargos de API. Los caminos a los fundamentos son independientes.</p>';
 const q=s=>bar.querySelector(s),editorial=q('[data-curation-editorial]'),ia=q('[data-curation-ia]'),status=q('[data-curation-status]');
 const modelSelect=mountTaskProfileSelect(ia,profiles,''),results=new Map();
 let result=null,closed=false,busy=false,controller=null,evaluation=null;
 let packet;try{packet=curationPacket(graph,exploration);}catch{ia.disabled=true;status.textContent='No hay fichas de una revisión compatible para seleccionar.';return {destroy(){bar.remove();}};}
 if(!packet.sheets.length||graph.nodes.length>24){ia.disabled=true;status.textContent=!packet.sheets.length?'No hay fichas candidatas para seleccionar.':'La selección experimental admite hasta 24 pasos.';return {destroy(){bar.remove();}};}
 function show(curated){editorial.setAttribute('aria-pressed',String(!curated));ia.setAttribute('aria-pressed',String(curated));onSwitch(curated?result.selection:null);status.textContent=curated?`${result.selection.sheets.length} fichas seleccionadas · ${result.reportedModel||result.requestedModel||'sin generación'}${result.reused?' · recuperado de la sesión':''}${Number.isFinite(result.latencyMs)?' · latencia original '+result.latencyMs+' ms':''}${result.usage?' · tokens originales entrada/salida '+(result.usage.prompt_tokens??'—')+'/'+(result.usage.completion_tokens??'—'):''}. Las razones de pertinencia son propuestas de IA, no relaciones nuevas.`:'Grafo editorial. Podés volver a la selección ya obtenida sin otra llamada.';}
 function showResult(){ia.textContent='Grafo seleccionado por IA';show(true);if(!evaluation)try{evaluation=mountCurationEvaluation(bar,packet,result,{getEditorialVisibility});}catch{const p=doc.createElement('p');p.className='paseo-note';p.textContent='No se pudo preparar la evaluación local. La selección sigue disponible.';bar.append(p);}}
 modelSelect.addEventListener('change',()=>{if(closed||busy)return;evaluation?.destroy();evaluation=null;result=results.get(modelSelect.value)||null;show(false);ia.textContent=result?'Ver selección guardada':'Seleccionar fichas con IA';status.textContent+=' Exportá las evaluaciones antes de cambiar de modelo.';});
 editorial.addEventListener('click',()=>{if(!closed)show(false);});
 ia.addEventListener('click',async()=>{
  if(closed||busy)return;if(result){showResult();return;}
  busy=true;ia.disabled=true;editorial.disabled=true;modelSelect.disabled=true;const profile=modelSelect.value;controller=new AbortController();status.textContent='El modelo está seleccionando fichas del catálogo…';
  try{
   const response=await fetchImpl('/api/llm/paseo/curation',{method:'POST',credentials:'same-origin',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({...(profile?{profile}:{}),revision:graph.revision,semanticHash:graph.textHash,themeId:graph.themeId,steps:graph.nodes.map(n=>({focus:n.focus,kind:n.kind,question:n.question}))})});
   const body=await response.json();if(closed)return;if(Number.isInteger(body.remaining)&&body.remaining>=0)onQuota(body.remaining);
   if(!response.ok)throw Error(body.error||`HTTP ${response.status}`);
   if(body.schema!==CURATION_VERSION||!/^[a-f0-9]{64}$/.test(body.contextHash||''))throw Error('La respuesta de selección no tiene la identidad esperada.');
   const expected=taskProfiles(profiles).find(p=>p.id===profile);if(expected&&!body.noCandidates&&body.requestedModel!==expected.model)throw Error('El servidor no confirmó el modelo elegido.');
   const selection=validateCuration(packet,body.selection);result={...body,selection};results.set(profile,result);showResult();
  }catch(e){if(!closed)status.textContent=`No se obtuvo una selección: ${e.message}. El grafo editorial sigue disponible.`;}
  finally{busy=false;if(!closed){ia.disabled=false;editorial.disabled=false;modelSelect.disabled=false;}}
 });
 return {destroy(){closed=true;controller?.abort();evaluation?.destroy();bar.remove();}};
}
