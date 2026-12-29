import {montarNotas} from '../lab/notasLaterales.js';
// Piloto de interacción mínima. El motor semántico y el cupo son los existentes.
import {esc} from '../ui.js';
import {fetchLabJSON,loadLabCorpus} from '../lab/labCorpus.js';
import {buildTagTrees} from '../lab/tagTreesGraph.js';
import {inspectNuclei} from '../lab/semanticNuclei.js';
import {inspectSemanticContract,inspectProposedSenses} from '../lab/semanticContract.js';
import {inspectHorizons} from '../lab/semanticHorizon.js';
import {TRANSITION_NOTES} from '../lab/semanticReview.js';
import {semanticHashStatus} from '../lab/semanticDialogueReadiness.js';
import {renderLLMMarkdown} from '../lab/llmMarkdown.js';
import {renderSemanticSource,bindSemanticCitations} from '../lab/evidencePresentation.js';
import {controlesTamanoLector,actualizarLectura,cambiarTamanoLector} from '../reader/fontPreferences.js';
import {PASEO_THEMES,startPaseo,checkPaseoStep,paseoChoices,nextPaseoStep,freePaseoStep,editorialPaseo,visitedPaseoContexts,suggestPaseoContext} from '../lab/paseos.js';
import {PASEO_MODES,paseoCapabilities,canGenerate,defaultPaseoMode,availablePaseoMode,paseoRequest,receivedPaseoTurn,activePaseoProfile,setPaseoProfile} from '../lab/paseoPresentation.js';
import {buildPaseoGraph} from '../lab/paseoGraph.js';
import {buildPaseoExploration} from '../lab/paseoExploration.js';
import {mountPaseoGraph,paseoGraphHtml} from '../lab/paseoGraphView.js';
import {mountPaseoConclusion} from '../lab/paseoConclusionView.js';
import {mountPaseoReviewExport} from '../lab/paseoReviewExport.js';
import {createPaseoPassport,freeArchiveDescriptor} from '../lab/paseoPassport.js';
import {createManualAccess} from '../lab/personalManualAccess.js';
import {collectPaseoMaterials,paseoStepMaterial,paseoReadingMaterial,paseoGraphMaterial} from '../lab/personalManualExternalSources.js';
export function createLabPaseosView(){
 const el=document.createElement('div');el.className='scrollable has-scroll nuc-view semantic-query-view paseo-view';
 const abort=new AbortController();let disposed=false,data=null,history=[],theme=null,pending=null,busy=false,mode='editorial',cap=paseoCapabilities(null),attemptMode=null,error='',loading=true,stale=false,freeOpen=false,freeDraft='',freeContext='auto';
 if(!document.querySelector('link[data-paseos-styles]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/css/lab-paseos-n1u21.css';css.dataset.paseosStyles='1';document.head.appendChild(css);}
 let finishedGraph=null,graphHandle=null,exploration=null,passportStatus='pending';
 const manualIdentity=()=>data?{revision:data.options.revision,textHash:data.options.textHash,catalogRevision:data.pilot.revision_catalogo}:{};
 const manualAccess=createManualAccess({getMaterials:()=>collectPaseoMaterials({history,identity:manualIdentity(),themeId:theme?.id,themeTitle:theme?.title,snapshot:graphHandle?.manualSnapshot(),conclusion:graphHandle?.getConclusion()})});
 const passport=createPaseoPassport({signal:abort.signal,onStatus:s=>{passportStatus=s.archiveEnabled?s.decision:'disabled';if(Number.isInteger(s.remaining)&&s.remaining>=0)cap.remaining=s.remaining;const b=el.querySelector('[data-passport]');if(b)b.textContent=passportLabel();}});
 const passportLabel=()=>({pending:'Pasaporte de investigación',accepted:'Pasaporte autorizado',denied:'Pasaporte: sin archivo personal',disabled:'Pasaporte: archivo deshabilitado'}[passportStatus]);
 if(!document.querySelector('link[data-paseo-graph-styles]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/css/lab-paseos-grafo-n1u214.css';css.dataset.paseoGraphStyles='1';document.head.appendChild(css);}
 const $=s=>el.querySelector(s);const last=()=>history.at(-1);
 const focus=()=>{const h=$('[data-paseo-focus]');h?.focus({preventScroll:true});h?.scrollIntoView({block:'nearest'});};
 function turnHtml(t,i){return `<article class="paseo-turn" aria-label="Paso ${i+1}"><div class="agora-semantic-turn"><div class="agora-semantic-question">${esc(t.step.question)}</div><div class="agora-semantic-answer" data-semantic-answer-text>${t.editorial?`<p>${esc(t.text)}</p><p class="paseo-note">${esc(t.limit)}</p>`:renderLLMMarkdown(t.text)}</div></div><p class="paseo-note">${t.editorial?'Lectura editorial · no es una respuesta de IA.':t.reused?`Explicación recuperada · sin generación nueva · ${t.memoryState==='aprobado'?'aprobada editorialmente':'propuesta, pendiente de revisión'} · ${esc(t.provider||'')} ${esc(t.model||'')}`:`Explicación generada · ${esc(t.provider||'')} ${esc(t.model||'OpenRouter')} · no validada editorialmente.${t.incomplete?' Respuesta incompleta.':''}${t.memoryStored?' Guardada para reutilizar.':''}${t.freeArchive?.status==='stored'?' Pregunta archivada en MariaDB para revisión.':t.freeArchive?.status==='error'?' No se confirmó el archivo; podés reintentar desde el cierre.':t.freeArchive?.status==='incomplete'?' Respuesta incompleta: no archivada.':t.freeArchive?.status==='denied'?' Sin archivo personal.':t.freeArchive?.status==='disabled'?' Archivo deshabilitado.':''}`}</p>${t.step.kind==='libre'?`<p class="paseo-note">Contexto consultado: ${esc(t.step.focus)} · ${esc(data.check.nodes.get(t.step.focus)?.formulacion||'')}</p>`:''}${t.providerProfile?`<details><summary>Datos de generación</summary><p class="paseo-note">Modelo solicitado: ${esc(t.requestedModel||'—')} · Modelo informado: ${esc(t.reportedModel||'no informado')} · Latencia: ${t.providerLatencyMs==null?'—':esc(t.providerLatencyMs)+' ms'} · Tokens de entrada / salida: ${esc(t.usage?.promptTokens??'—')} / ${esc(t.usage?.completionTokens??'—')}</p></details>`:''}<details><summary>Leer los pasajes (${t.sources.length})</summary>${t.sources.map((s,j)=>renderSemanticSource(s).replace(/<\/details>$/,`<button type="button" data-paseo-manual-source="${i}:${j}">Agregar lectura al manual</button></details>`)).join('')}</details><button type="button" data-paseo-manual-turn="${i}">Agregar paso al manual</button></article>`;}
 function profileHtml(){if(!cap.profiles)return '';return `<label class="paseo-profile">Proveedor y modelo para nuevas explicaciones<select data-profile ${busy||stale||!cap.profiles.length?'disabled':''}>${!activePaseoProfile(cap)?'<option value="" selected disabled>Elegí un modelo habilitado</option>':''}${['openai','openrouter','dit','nvidia'].map(provider=>{const group=cap.profiles.filter(p=>p.provider===provider);return group.length?`<optgroup label="${esc({openai:'OpenAI directo',openrouter:'OpenRouter',dit:'DIT',nvidia:'NVIDIA'}[provider])}">${group.map(p=>`<option value="${esc(p.id)}" ${cap.profile===p.id?'selected':''}>${esc(p.label)} · ${esc(p.model)}</option>`).join('')}</optgroup>`:'';}).join('')}</select></label><p class="paseo-note">Solo para generar; la memoria conserva el proveedor original. Configurado no significa que el proveedor esté disponible. Sin cambio automático ante un error.</p>`;}
 function modeHtml(){return `<details class="paseo-modes"><summary>Modo: ${esc(PASEO_MODES[mode])}${mode==='generate'&&activePaseoProfile(cap)?' · '+esc(activePaseoProfile(cap).label):''}${Number.isInteger(cap.remaining)?` · ${cap.remaining} generaciones disponibles`:''}</summary><p class="paseo-note">Elegí cómo avanzar. Solo se llama a la IA si elegís generar. La memoria no consume créditos.</p><div role="group" aria-label="Modo del paseo">${Object.entries(PASEO_MODES).map(([key,label])=>`<button type="button" data-mode="${key}" aria-pressed="${mode===key}" ${busy||stale||!availablePaseoMode(key,cap)?'disabled':''}>${esc(label)}</button>`).join('')}</div>${!cap.memory?'<p class="paseo-note">Memoria no habilitada o no confirmada por el servidor.</p>':''}${!canGenerate(cap)?'<p class="paseo-note">Generación no disponible: verificá la configuración o el cupo de IA.</p>':''}</details>${profileHtml()}`;}
 function pendingHtml(){return `<section class="paseo-actions"><h2 tabindex="-1" data-paseo-focus>${attemptMode==='reuse'?'Elegí cómo continuar este paso':'No se completó este paso'}</h2><p>${esc(pending.question)}</p>${canGenerate(cap)?`<button type="button" data-retry>${attemptMode==='generate'?'Reintentar con IA':'Generar este paso con IA'}${activePaseoProfile(cap)?' · '+esc(activePaseoProfile(cap).label):''}</button>`:''}${pending.kind!=='libre'?`${cap.memory&&attemptMode!=='reuse'?'<button type="button" data-reuse>Buscar explicación guardada</button>':''}<button type="button" data-read>Leer este paso sin IA</button>`:''}<button type="button" data-cancel>Volver</button></section>`;}
 function render(){
  if(disposed)return;
  graphHandle?.destroy();graphHandle=null;
  const t=last();let choices=null;if(t&&!pending&&!busy&&!stale&&!finishedGraph)try{choices=paseoChoices(data,t,history);}catch(e){error=e.message;}
  el.innerHTML=`<main class="paseo-inner"><header class="paseo-head"><div><p class="paseo-note">Laboratorio · N1-U.21.4e.2c · piloto</p><h1>Paseos</h1><p>Una pregunta, un paso, un nuevo camino.</p><button type="button" data-passport ${busy?'disabled':''}>${passportLabel()}</button> <button type="button" data-paseo-manual-open>Mi manual personal</button></div>${controlesTamanoLector()}</header>
  ${loading?'<p role="status">Preparando el texto de Aristóteles…</p>':!data?`<p role="alert">${esc(error)}</p>`:`${modeHtml()}<p class="paseo-note">${mode==='reuse'?'Se buscan explicaciones compatibles ya guardadas. Si faltan, vos decidís cómo seguir.':mode==='editorial'?'Lectura del catálogo · sin IA.':'Las explicaciones se generan con IA. Tu pregunta, las fuentes y los antecedentes afines de esta sesión, si los hay, se envían al proveedor; pueden registrarse si está habilitada la auditoría.'}</p>
  ${!theme?`<h2 tabindex="-1" data-paseo-focus>¿Por dónde te gustaría empezar?</h2><div class="paseo-themes">${botonesEdicion(data.edicion)}${PASEO_THEMES.map(x=>`<button type="button" data-theme-id="${esc(x.id)}" ${busy?'disabled':''}><strong>${esc(x.title)}</strong><span>${esc(x.question)}</span></button>`).join('')}</div>`:`<div class="paseo-path"><strong>${esc(theme.title)}</strong><span>${history.length} ${history.length===1?'paso':'pasos'}</span><button type="button" data-restart ${busy||stale?'disabled':''}>Elegir otro tema</button></div>
  ${history.length>1?`<details class="paseo-history"><summary>Camino recorrido · ${history.length-1} pasos anteriores</summary>${history.slice(0,-1).map(turnHtml).join('')}</details>`:''}
  ${t?turnHtml(t,history.length-1):''}
  ${t?.trace?.interpretiveMemory?`<details class="paseo-note"><summary>Memoria interpretativa · ${t.trace.interpretiveMemory.status==='found'?'material recuperado':t.trace.interpretiveMemory.status==='error'?'no disponible':'sin coincidencias'}</summary>${(t.trace.interpretiveMemory.items||[]).map(m=>`<p>${m.scope==='sesion'?(m.kind==='respuesta'?'Respuesta anterior de esta sesión':'Cuaderno anterior de esta sesión'):'Conclusión '+esc(m.id)} · ${esc(m.model)} · ${esc(m.state)} · ${esc(m.sourceIds.join(', '))}</p>`).join('')}<p>Material secundario; no sustituye el texto de Aristóteles. Las coincidencias de sesión no se comparten.</p></details>`:''}
  ${busy?`<p role="status" data-paseo-focus tabindex="-1">${attemptMode==='reuse'?'Buscando una explicación guardada…':'Preparando la explicación…'}</p>`:''}
  ${error?`<p role="alert">${esc(error)}</p>`:''}
  ${pending&&!busy&&!stale?pendingHtml():''}
  ${choices?`<section class="paseo-actions"><h2 tabindex="-1" data-paseo-focus>¿Por dónde seguimos?</h2>${choices.choices.map(c=>`<button type="button" data-next="${esc(c.to)}">${esc(c.question)}</button>`).join('')}${choices.free?`<button type="button" data-free ${!canGenerate(cap)?'disabled':''}>Hacer mi propia pregunta</button>${!canGenerate(cap)?'<p class="paseo-note">La pregunta libre requiere una generación disponible.</p>':''}`:''}${freeOpen?`<form data-free-form><label>Tu pregunta sobre el camino recorrido<textarea name="question" maxlength="1000" rows="3" required>${esc(freeDraft)}</textarea></label><label>Contexto de la pregunta<select name="context"><option value="auto" ${freeContext==='auto'?'selected':''}>Sugerir un núcleo visitado por sus conceptos</option>${visitedPaseoContexts(data,history).map(c=>`<option value="${esc(c.focus)}" ${freeContext===c.focus?'selected':''}>${esc(c.question)} (${esc(c.focus)})${c.focus===t.step.focus?' · actual':''}</option>`).join('')}</select></label><p class="paseo-note" data-free-context-preview></p><p class="paseo-note">Esta pregunta usa IA y puede consumir un crédito. ${activePaseoProfile(cap)?'Modelo: '+esc(activePaseoProfile(cap).label)+'. ':''}No se busca en la memoria compartida.</p><button type="submit" ${canGenerate(cap)?'':'disabled'}>Preguntar con IA</button><button type="button" data-close-free>Volver a las alternativas</button></form>`:''}${choices.horizons.length?`<details><summary>Más allá de este paseo</summary><p>Preguntas para otros textos, todavía pendientes de verificación.</p>${choices.horizons.map(h=>`<p>${esc(h.pregunta)} · ${esc(h.referencias.join('; '))}</p>`).join('')}</details>`:''}</section>`:''}${history.length&&!busy&&!pending&&!stale&&!finishedGraph?'<button type="button" class="paseo-finish" data-finish>Concluir paseo y ver el grafo</button>':''}`}`}</main>`;
  previewFreeContext();actualizarLectura(el);el.querySelectorAll('.paseo-turn').forEach(bindSemanticCitations);
  if(finishedGraph){el.insertAdjacentHTML('beforeend',paseoGraphHtml(finishedGraph,exploration));const dialog=$('[data-paseo-graph]');dialog.showModal();const graphView=mountPaseoGraph(dialog,finishedGraph,i=>turnHtml(history[i],i),{exploration,onResume:resume,queryData:data,profiles:cap.profiles,onCurationQuota:remaining=>{cap.remaining=remaining;}});const conclusionView=mountPaseoConclusion(dialog,finishedGraph,history,{onQuota:remaining=>{cap.remaining=remaining;},profiles:cap.profiles,ensurePassport:force=>passport.ensure(force)});const reviewExport=mountPaseoReviewExport(dialog,finishedGraph,history,()=>conclusionView?.result??null,()=>graphView.reviewSnapshot());graphHandle={manualSnapshot:()=>graphView.manualSnapshot(),getConclusion:()=>conclusionView?.result??null,destroy(){reviewExport.destroy();conclusionView?.destroy();graphView.destroy();}};dialog.querySelector('.paseo-graph-header')?.insertAdjacentHTML('beforeend','<button type="button" data-paseo-manual-graph>Agregar grafo visible al manual</button> <button type="button" data-paseo-manual-open>Mi manual · materiales y cierre</button>');}
 }
 function resume(){finishedGraph=null;exploration=null;render();$('[data-finish]')?.focus();
 }
 async function walk(step,selectedMode=mode){
  if(busy||disposed||stale||finishedGraph)return;
  try{if(!availablePaseoMode(selectedMode,cap))throw Error('Este modo no está disponible.');checkPaseoStep(data,step);}catch(e){error=e.message;render();return;}
  pending=step;attemptMode=selectedMode;busy=true;error='';freeOpen=false;render();focus();
  try{
   if(selectedMode==='editorial'){if(step.kind==='libre')throw Error('La pregunta libre requiere IA.');history.push(editorialPaseo(data,step));}
   else{
    const permission=selectedMode==='generate'?await passport.ensure():null;if(disposed)return;if(selectedMode==='generate'&&!permission){error='Operación cancelada. Podés retomar este paso.';return;}
    const requestId=globalThis.crypto?.randomUUID?.()||`paseo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const payload=paseoRequest(data,step,selectedMode,cap,requestId);
    if(step.kind==='libre'&&permission?.decision==='accepted'&&permission.archiveEnabled){try{payload.paseoArchive=freeArchiveDescriptor(data,theme.id,history,step,requestId);}catch{error='Este recorrido supera el límite del archivo inmediato.';}}
    const response=await fetch('/api/llm/chat',{method:'POST',credentials:'same-origin',signal:abort.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const answer=await response.json();if(disposed)return;if(Number.isInteger(answer.remaining)&&answer.remaining>=0)cap.remaining=answer.remaining;
    if(!response.ok){if(response.status===409){stale=true;pending=null;throw Error((answer.error||'El contexto ya no es válido.')+' Recargá Paseos antes de continuar.');}throw Error(answer.error||`No se pudo generar la explicación (HTTP ${response.status}).`);}
    history.push({...receivedPaseoTurn(data,step,answer,selectedMode,requestId,cap),freeArchive:answer.freeArchive});
   }
   pending=null;freeDraft='';freeContext='auto';
  }catch(e){if(!disposed)error=e.message;}finally{busy=false;if(mode==='generate'&&!canGenerate(cap))mode=defaultPaseoMode(cap);if(!disposed){render();focus();}}
 }
 function choose(event){
  if(event.target.closest('[data-abrir-cierre]')&&data&&!busy){const paseo=data.edicion?.paseos.find(p=>p.id===event.target.closest("[data-abrir-cierre]").dataset.abrirCierre);if(!paseo)return;cierreUno(el,{...data,paseo},render,controlesTamanoLector,abort.signal,n=>{cap.remaining=n;if(mode==='generate'&&!canGenerate(cap))mode=defaultPaseoMode(cap)});return;}
  const b=event.target.closest('button');if(!b||!el.contains(b))return;
  if(b.matches('[data-paseo-manual-open],[data-paseo-manual-turn],[data-paseo-manual-source],[data-paseo-manual-graph]')){try{el.querySelector('[data-paseo-manual-error]')?.remove();if(b.hasAttribute('data-paseo-manual-open'))manualAccess.open();else if(b.hasAttribute('data-paseo-manual-graph'))manualAccess.offer(paseoGraphMaterial(graphHandle?.manualSnapshot(),manualIdentity(),theme?.id,theme?.title));else if(b.hasAttribute('data-paseo-manual-turn')){const i=Number(b.dataset.paseoManualTurn);manualAccess.offer(paseoStepMaterial(history[i],i,manualIdentity(),theme?.id));}else{const [i,j]=b.dataset.paseoManualSource.split(':').map(Number);manualAccess.offer(paseoReadingMaterial(history[i]?.sources[j],manualIdentity()));}}catch(e){const p=document.createElement('p');p.dataset.paseoManualError='1';p.setAttribute('role','alert');p.textContent=e.message;b.after(p);}return;}
  if(b.hasAttribute('data-reader-font-step')){cambiarTamanoLector(el,Number(b.dataset.readerFontStep));return;}
  if(b.hasAttribute('data-passport')&&!busy){passport.ensure(true).catch(e=>{if(!disposed){error=e.message;render();}});return;}
  if(busy||!data||stale)return;
  try{
   if(b.dataset.themeId){const step=startPaseo(data,b.dataset.themeId);theme=PASEO_THEMES.find(x=>x.id===b.dataset.themeId);walk(step);}
   else if(b.hasAttribute('data-finish')&&history.length&&!pending&&!finishedGraph){const completed=buildPaseoGraph(data,theme.id,history);exploration=buildPaseoExploration(completed,data,data.lectura,data.sheetFiles);finishedGraph=completed;freeOpen=false;error='';render();$('[data-paseo-graph] h2')?.focus();}
   else if(b.hasAttribute('data-resume')&&finishedGraph){resume();}
   else if(b.hasAttribute('data-restart')){finishedGraph=null;exploration=null;theme=null;history=[];pending=null;error='';freeOpen=false;freeDraft='';freeContext='auto';render();focus();}
   else if(b.hasAttribute('data-mode')){if(!availablePaseoMode(b.dataset.mode,cap))return;mode=b.dataset.mode;freeOpen=false;if(!pending)error='';render();focus();}
   else if(b.dataset.next)walk(nextPaseoStep(data,last(),history,b.dataset.next));
   else if(b.hasAttribute('data-free')){freeOpen=true;render();$('[data-free-form] textarea')?.focus();}
   else if(b.hasAttribute('data-retry')&&pending){walk(pending,'generate');}
   else if(b.hasAttribute('data-reuse')&&pending){walk(pending,'reuse');}
   else if(b.hasAttribute('data-read')&&pending){walk(pending,'editorial');}
   else if(b.hasAttribute('data-close-free')){freeOpen=false;render();focus();}
   else if(b.hasAttribute('data-cancel')){pending=null;error='';if(!history.length)theme=null;render();focus();}
  }catch(e){error=e.message;render();focus();}
 }
 function submit(event){if(!event.target.matches('[data-free-form]'))return;event.preventDefault();if(busy||!canGenerate(cap))return;freeDraft=event.target.elements.question.value;try{freeContext=event.target.elements.context.value;const target=freeContext==='auto'?suggestPaseoContext(data,history,freeDraft).focus:freeContext;walk(freePaseoStep(data,last(),history,freeDraft,target),'generate');}catch(e){error=e.message;render();}}
 function change(event){if(event.target.matches('[data-free-form] select[name=context]')){freeContext=event.target.value;previewFreeContext();return;}if(!event.target.matches('[data-profile]')||busy||stale||!data)return;if(setPaseoProfile(cap,event.target.value)){if(!pending)error='';render();const m=$('.paseo-modes');if(m)m.open=true;$('[data-profile]')?.focus();}}
 function previewFreeContext(){const p=$('[data-free-context-preview]');if(!p||!history.length)return;try{const suggestion=suggestPaseoContext(data,history,freeDraft),target=freeContext==='auto'?suggestion.focus:freeContext,c=visitedPaseoContexts(data,history).find(x=>x.focus===target);p.textContent=c?`${freeContext==='auto'?'Contexto sugerido':'Contexto elegido'}: ${c.question} (${c.focus}). ${freeContext==='auto'?(suggestion.score?'Coincidencia de conceptos registrados.':'Sin coincidencia inequívoca: se mantiene el contexto actual.'):'Selección manual.'}`:'';}catch{p.textContent='No se pudo comprobar el contexto.';}}
 function input(event){if(event.target.matches('[data-free-form] textarea')){freeDraft=event.target.value;previewFreeContext();}}
 const font=e=>actualizarLectura(el,e.detail?.value);
 el.addEventListener('click',choose);el.addEventListener('submit',submit);el.addEventListener('input',input);el.addEventListener('change',change);document.addEventListener('agora:reader-font-change',font);render();
 Promise.all([fetchLabJSON('/lab/n1u1935e-nucleos-semanticos.json',abort.signal),loadLabCorpus(abort.signal),Promise.all(['n1u5-fichas-explicativas.json','n1u6-puentes-explicativos.json','n1u7-fichas-red-piloto.json'].map(file=>fetchLabJSON('/lab/'+file,abort.signal))).catch(()=>null),fetchLabJSON('/lab/n1u3-relaciones-proemio.json',abort.signal).catch(()=>null),fetch('/api/labo/paseos',{signal:abort.signal,cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)]).then(async([pilot,{lectura,book},sheetFiles,proemioRelations,publicacion])=>{
  if(disposed)return;const graph=buildTagTrees(lectura),subs=new Set((lectura.tags?.unidades||[]).flatMap(u=>(u.subunidades||[]).map(s=>`${u.id}/${s.id}`)));const check=inspectNuclei(pilot,graph,book,subs);
  const contractIssues=[...inspectSemanticContract(pilot),...inspectHorizons(pilot),...inspectProposedSenses(pilot,graph).filter(s=>s.estado!=='propuesto')];
  const candidate={edicion:publicacion?.edicion,pilot,check,lectura,sheetFiles,proemioRelations,options:{revision:lectura.revision,textHash:lectura.sha256_texto,contractIssues,graphIssues:graph.issues,transitionNotes:TRANSITION_NOTES}};
  if(check.issues.length||contractIssues.length||graph.issues.length)throw Error('Hay incidencias de integridad del corpus. Paseos no está disponible.');
  const hashError=semanticHashStatus(candidate);if(hashError)throw Error(hashError);
  for(const t of PASEO_THEMES)startPaseo(candidate,t.id);
  // No se genera contenido al abrir. Consultar el cupo no consume crédito.
  try{const status=await fetchLabJSON('/api/llm/session',abort.signal);cap=paseoCapabilities(status);mode=defaultPaseoMode(cap);try{await passport.refresh();}catch{/* Servidor anterior o pasaporte no disponible. */}}catch{/* Sin confirmación de capacidades, solo lectura editorial. */}
  if(disposed)return;data=candidate;loading=false;render();
 }).catch(e=>{if(!disposed){data=null;loading=false;error=e.message;render();}});
 return {el,destroy(){disposed=true;manualAccess.destroy();passport.destroy();graphHandle?.destroy();graphHandle=null;abort.abort();el.removeEventListener('click',choose);el.removeEventListener('submit',submit);el.removeEventListener('input',input);el.removeEventListener('change',change);document.removeEventListener('agora:reader-font-change',font);}};
}

// M2.6d · Motor editorial M2.7. La sesión vive solo mientras se recorre un paseo.
function botonesEdicion(edicion){
 if(!edicion?.paseos?.length)return '<p role="status">La edición de Cierre libro uno no está disponible. Podés seguir con los demás temas.</p>'
 return edicion.paseos.map(p=>`<button type="button" data-abrir-cierre="${esc(p.id)}"><strong>${esc(p.coleccion)}</strong><span>${esc(p.titulo)} · ${p.paradas.length} ${p.paradas.length===1?'parada':'paradas'}</span></button>`).join('')
}
function cierreUno(el,data,volver,herramientas=controlesTamanoLector,signal,actualizarCupo){
 const {edicion,paseo}=data
 const {episodios}=edicion
 const {paradas,recursos:r}=paseo
 const {consultasFedro,vueltaFedro,nodos,claves}=r||{}
 const repasoFedro=r?.repasoFedro??paseo.repaso?.map((g,i)=>({tema:g.tema,fichas:[i]}))
 const fichasFedro=r?.fichasFedro??paseo.repaso
 const formatoFedro='agora/fedro/19-30/v1'
 const hitosFedro=r?r.historia.nodos.map(n=>[n.destino,paradas.findIndex(p=>p.id===n.parada)]):paradas.map((p,k)=>[p.id,k])
 function planoDeParadas(){
   const nodos=paradas.map((p,k)=>({id:'p'+k,titulo:p.breve,sub:'§'+p.parrafo,refs:[p.parrafo],texto:p.resumen||p.titulo,pregunta:p.pregunta||''}))
   const enlaces=paradas.slice(1).map((p,k)=>({id:'a'+k,de:'p'+k,a:'p'+(k+1),titulo:paradas[k].breve+' → '+p.breve,texto:p.transicion||p.titulo,pregunta:p.pregunta||'',refs:[paradas[k].parrafo,p.parrafo]}))
   return [{nodos,enlaces,titulo:paseo.titulo,escena:'Elegí una parada o una flecha para explorar el paseo.'}]
 }
 function historiaFedro(){
   const h=r.historia
   return {nodos:h.nodos.map(n=>({id:n.id,...episodios[n.episodio].perspectivas[n.destino]})),enlaces:[...h.enlaces]}
 }
 function redFedro(){
   return {...r.red,nodes:new Map(r.red.nodes),edges:new Map(r.red.edges)}
 }
 const sesionFedro=repasoFedro&&estadoConsultaFedro(data),mini=r&&estadoFedro(),estadoPlano={}
 const lucha=r&&episodios['fedro-lucha']
 const frases=lucha?.alternativas.map(a=>a[0])
 const escenas=[],indices=new Map()
 // Una aparición conserva sus propias respuestas, aunque el relato se comparta.
 function indexar(xs){
   const locales=[]
   for(const b of xs){
     if(b.tipo==='episodio' && episodios[b.id].alternativas.length && !(r&&b.id==='fedro-lucha')){
       indices.set(b,escenas.length)
       locales.push(escenas.length)
       escenas.push({...episodios[b.id],id:r?b.id.replace(/^fedro-/,''):'caso-'+escenas.length,opciones:episodios[b.id].alternativas})
     }
     if(Array.isArray(b.contenido))indexar(b.contenido)
   }
   locales.forEach((n,k)=>{escenas[n].numero=k+1;escenas[n].total=locales.length})
 }
 indexar(paseo.presentacion)
 paradas.forEach(p=>indexar(p.bloques))
 function bloques(xs){
   return xs.map(b=>{
     if(typeof b==='string')return esc(b)
     switch(b.tipo){
       case 'episodio':return indices.has(b)?escena(indices.get(b)):bloques(episodios[b.id].relato)
       case 'tabla':return tabla(b.cabecera,b.filas)
       case 'lectura':return fuente(b.parrafo)
       case 'ficha':return esc(ficha32(b.id)?.[b.campo]||'')
       case 'preguntas':return red32(b.ids)
       case 'extracto':return esc(data.check.paragraphs.get(45).es.match(/El elogio \(ἔπαινος\).*?\(ψυχικῶν\)\./su)?.[0]||'')
       case 'elogio':return '<h3>'+esc(lucha.pregunta)+'</h3><p>Probá las tres respuestas. Podés volver a cualquiera para compararlas.</p>'
       case 'reflexion':return opcionesElogio()
       case 'umbral':return umbral()
       case 'releer':return revisarElogio()
       case 'balance':return cierreFedro(vistos,revision,frases,esc)
       case 'final':return preguntas52(b.grupos)
       case 'br':return '<br>'
     }
     const t=b.tipo
     if(!/^(p|div|figure|figcaption|section|aside|summary|details|span|small|b|i|strong|blockquote|h[234])$/.test(t))throw Error('Bloque desconocido')
     const attrs=['class','lang','aria-hidden','data-episodio'].map(k=>b[k]?' '+k+'="'+esc(b[k])+'"':'').join('')
     return '<'+t+attrs+(b.open?' open':'')+'>'+bloques(b.contenido)+'</'+t+'>'
   }).join('')
 }
 function guia(){
   const titulos=['Planteo',...paradas.map((p,k)=>(k+1)+' · '+p.breve)]
   if(r)titulos.push('Desenlace')
   return '<nav class="itinerario26" aria-label="Paradas">'+titulos.map((t,k)=>
    '<button class="btn" type="button" data-cierre="tramo-'+k+'"'+(i===k-1?' aria-current="step"':'')+'>'+esc(t)+'</button>').join('')+'</nav>'
 }
 const fuente=p=>{const t=data.check.paragraphs.get(p);return '<details><summary>Leer EN I.'+t.chapter+' · §'+p+'</summary><div class="lectura26b"><p lang="es">'+esc(t.es)+'</p><p lang="grc">'+esc(t.gr)+'</p></div></details>'}
 let i=-1,camino=['obra'],respuestas={}
 const vistos=new Set()
 const btn=(k,t)=>'<button type="button" class="btn" data-cierre="'+k+'">'+esc(t)+'</button>'
 function grafo(){
 const k=camino.at(-1),[nombre,p,t,vecinos]=nodos[k]
 return '<small>'+camino.map(v=>esc(nodos[v][0])).join(' → ')+'</small><h3>' +esc(nombre)+'</h3>'+esc(t)+fuente(p)+'<div class="ramas">'+vecinos.split(' ').map(v=>btn('ir-'+v,'↳ '+nodos[v][0])).join('')+'</div>'+(camino.length>1?btn('atras','← Volver un nodo')+btn('raiz','Reiniciar grafo'):'')
 }
 function revisarElogio(){
  const anterior=vistos.values().next().value
  return `<aside><h3>Volvé al lugar del maestro · §45</h3>
  <p>${anterior==null?'En la primera parada el maestro vio a Fedro volver a la lucha.':('Al comenzar exploraste primero esta respuesta. <strong>'+esc(frases[anterior])+'</strong>')}</p>
  <p>${esc(r.relectura)}</p>
  <div class="opciones" role="group" aria-label="Volver a considerar el elogio">${frases.map((t,j)=>`<button type="button" class="btn" data-cierre="releer-${j}" aria-pressed="${revision===j}">${esc(t)}</button>`).join('')}</div>
  <div id="reconsiderar" aria-live="polite">${segundaMirada()}</div>${fuente(45)}</aside>`
 }
 let revision=null
 function segundaMirada(){
  if(revision===null)return ''
return '<p>'+esc(r.textos[revision])+'</p>'
}
 function preguntas52(redFinal){
  return '<details><summary>Dieciséis interrogantes abiertos · ★ Destacados</summary>'+
   redFinal.map(([grupo,ids])=>'<h4>'+esc(grupo)+'</h4>'+ids.map(id=>{
    const q=ficha32('h_'+id)
    if(!q)return '<p>Interrogante no disponible en este catálogo.</p>'
    const variante=id==='verdad'?'¿Qué relación existe entre la verdad de la razón y la rectitud del deseo?':''
    return '<details><summary>'+(q.destacada?'★ ':'')+esc(variante||q.pregunta)+'</summary>'+
     [variante&&'Formulación en la red · '+q.pregunta,q.lectura,q.hipotesis&&'Hipótesis abierta · '+q.hipotesis,q.limite].filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')+
     '<small>'+esc(q.referencias.join(' · '))+'</small></details>'
   }).join('')).join('')+'</details>'
 }
 const elecciones=escenas.map(()=>({actual:null,vistas:new Set()}))
 function opinion(n){
  const {actual,vistas}=elecciones[n],op=escenas[n].opciones
  if(actual===null)return ''
  const previas=[...vistas].filter(j=>j!==actual)
  return '<aside><p>'+esc(op[actual][1])+'</p><small>'+vistas.size+' de '+op.length+' respuestas exploradas</small></aside>'+
   (previas.length?'<details><summary>Comparar con las otras respuestas que exploraste</summary>'+previas.map(j=>'<p><strong>'+esc(op[j][0])+'</strong></p><p>'+esc(op[j][1])+'</p>').join('')+'</details>':'')
 }
 function escena(n){
  const e=escenas[n]
  return `<article data-episodio="${e.id}"><small>Escena ${e.numero} de ${e.total} · Ejemplo nuestro</small>
   <h3>${esc(e.titulo)}</h3>${bloques(e.relato)}<h4 id="preg-${e.id}">${esc(e.pregunta)}</h4>
   <div class="opciones" role="group" aria-labelledby="preg-${e.id}">${e.opciones.map(([t],j)=>`<button type="button" class="btn" data-cierre="caso-${n}-${j}" aria-pressed="${elecciones[n].actual===j}">${esc(t)}</button>`).join('')}</div>
   <div id="respuesta-${n}" aria-live="polite">${opinion(n)}</div></article>`
 }
 const ficha32=id=>data.pilot.horizontes_abiertos.find(q=>q.id===id)
 function red32(lista){
  let eje=''
  return lista.map(id=>{
   const q=ficha32(id)
   if(!q)return ''
   const titulo=eje===q.eje_candidato?'':'<h4>'+esc(q.eje_candidato)+'</h4>'
   eje=q.eje_candidato
   return titulo+'<details><summary>'+(q.destacada?'★ ':'')+esc(q.pregunta)+'</summary>'+
    [q.lectura,q.hipotesis&&('Hipótesis abierta · '+q.hipotesis),q.paralelo,q.limite].filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')+
    '<small>'+esc(q.referencias.join(' · '))+'</small></details>'
  }).join('')
 }
 function tabla(cab,filas){
  return '<div class="tabla32" role="region" tabindex="0" aria-label="'+esc(cab.join(' · '))+'"><table><thead><tr>'+cab.map(t=>'<th scope="col">'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+
   filas.map(([t,...v])=>'<tr><th scope="row">'+esc(t)+'</th>'+v.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 }
 let clave=-1,abierta=false
 function umbral(){
  return `<section class="umbral51"><small>Mini-enigma · De los signos a las razones</small>
  <h3>${esc(r.umbralTitulo)}</h3>
  <div class="opciones" role="group" aria-label="Interpretaciones de la sonrisa">${claves.map(([t],j)=>`<button class="btn" type="button" aria-controls="pasaje51" data-cierre="clave-${j}" aria-pressed="${j===clave}">${esc(t)}</button>`).join('')}</div>
  <div id="pista51" aria-live="polite">${clave<0?'':esc(claves[clave][1])}</div>
  <div id="pasaje51" ${abierta?'':'hidden'}>${bloques(r.pasaje)}  </div></section>`
 }
function opcionesElogio(){return ` <div class="opciones" role="group" aria-label="Respuestas">${frases.map((t,j)=>`<button type="button" class="btn" data-cierre="op${j}" aria-pressed="${respuestas[i]===j}">${esc(t)}</button>`).join('')}</div>
 <div aria-live="polite" id="reflexion">${reflexion()}</div>
`}
 function pintar(){
 const s=paradas[i]
 el.innerHTML=`<main class="paseo-inner ci26"><style>
 .ci26{max-width:920px;margin:auto;padding:1rem;line-height:1.6;overflow-wrap:anywhere}.ci26 h1,.ci26 h2{line-height:1.2}.ci26 button{white-space:normal;height:auto;margin:.3rem;padding:.65rem;cursor:pointer}.ci26 details,.ci26 section,.ci26 aside{margin:1em 0;padding:1em;border:1px solid color-mix(in srgb,currentColor 24%,transparent);border-radius:12px}.ci26 summary{cursor:pointer;font-weight:bold}.ci26 .doble,.ci26 .ramas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,215px),1fr));gap:1rem}.ci26 .doble p{white-space:pre-line}.ci26 [lang=grc]{font-family:Georgia,serif}.ci26 aside{border-left:4px solid #b18b4c}.ci26 .flujo{text-align:center;padding:.6rem}.ci26 .flujo b{display:block;border:1px solid currentColor;border-radius:8px;padding:.55rem;max-width:30em;margin:auto}.ci26 .ramas{border-top:1px solid currentColor;margin-top:1em;padding-top:.7rem}
 .ci26 .esquema{text-align:center;margin:1.2rem 0;padding:1rem;background:color-mix(in srgb,currentColor 4%,transparent);border-radius:12px}
 .ci26 .opciones{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:.7rem;margin:.8rem auto}
 .ci26 .opciones>*{padding:.7rem;border:1px solid currentColor;border-radius:9px}
 .ci26 button[aria-pressed=true]{box-shadow:inset 0 0 0 3px currentColor}
 .ci26 .opciones button{margin:0;width:100%;line-height:1.45}
 .ci26 .opciones button small{display:block;font-weight:400}
 .ci26 blockquote{margin:1em .2em;padding-left:1em;border-left:3px solid #b18b4c}
 .ci26 h2{scroll-margin-top:6rem}
 .ci26{max-width:1080px;container-type:inline-size}
 .ci26 .lectura26b{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:1.2rem;align-items:start}
 .ci26 .lectura26b p{white-space:pre-line;margin:1rem 0 0;line-height:1.65;text-align:left;min-width:0}
 .ci26 .lectura26b [lang=es]{font-size:var(--agora-reader-font-size,18px)}
 .ci26 .lectura26b [lang=grc]{font-size:calc(var(--agora-reader-font-size,18px) - 1pt)}
 .ci26 article{padding:.6em 0}
 .ci26 h3,.ci26 h4{line-height:1.35}
 .ci26 .tabla32{overflow:auto;margin:1rem 0}
 .ci26 .tabla32 table{width:100%;border-collapse:collapse;line-height:1.5;table-layout:fixed}
 .ci26 .tabla32 th,.ci26 .tabla32 td{text-align:left;padding:.7em;vertical-align:top;border-bottom:1px solid color-mix(in srgb,currentColor 25%,transparent)}
 .ci26 .tabla32 thead{background:color-mix(in srgb,currentColor 8%,transparent)}
 .ci26 .tabla32 th:first-child{width:24%}
 .ci26 .ciclo32{margin:1.4rem auto;max-width:43rem;text-align:center}
 .ci26 .ciclo32 figcaption{font-weight:bold;margin-bottom:.9rem}
 .ci26 .etapa32{padding-bottom:.6em}
 .ci26 .vuelta32{--trazo:color-mix(in srgb,#b18b4c 68%,currentColor);padding:1em 0}
 .ci26 .vuelta32 strong{display:block;padding:.75em 1em;background:color-mix(in srgb,#b18b4c 13%,transparent);border:2px solid var(--trazo);border-radius:1.4em}
 .ci26 .arcos32{display:grid;grid-template-columns:1fr 1fr;gap:.6em;position:relative;margin:0 1.6em;border-left:3px solid var(--trazo);border-right:3px dashed var(--trazo);padding:.4em 1.2em}
 .ci26 .arcos32:before,.ci26 .arcos32:after{content:'';position:absolute;border:solid transparent;border-width:12px 8px}
 .ci26 .arcos32:before{bottom:-2px;left:-9.5px;border-top-color:var(--trazo);border-bottom:0}
 .ci26 .arcos32:after{top:-2px;right:-9.5px;border-bottom-color:var(--trazo);border-top:0}
 .ci26 .arcos32 details{margin:.6em 0;padding:.5em;font-size:.96em;align-self:start}
 .ci26 .arcos32 summary span{font-size:1.3em}
 .ci26 .arcos32 p{text-align:left}
 .ci26 .ciclo32>p{margin:0 0 .6em}
 @container (max-width:690px){
 .ci26 .lectura26b{grid-template-columns:minmax(0,1fr);gap:.3em}
 .ci26 .lectura26b [lang=grc]{border-top:1px solid currentColor;padding-top:.7em}
 .ci26 .tabla32 table{min-width:31rem}
 .ci26 .arcos32{grid-template-columns:1fr;gap:0;margin:0 .9em;padding:.3em .8em}
 .ci26 section,.ci26 aside,.ci26 details{padding:.75em}
 }
 .ci26 .indagacion51 .vuelta32{--trazo:color-mix(in srgb,#419788 75%,currentColor)}
 .ci26 .indagacion51 strong{background:color-mix(in srgb,#419788 12%,transparent)}
 .ci26 #pasaje51[hidden]{display:none}
 .ci26 #pista51:not(:empty){margin:1rem 0;padding:.8rem;border-left:4px solid #b18b4c}
 .ci26 .triada51{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,208px),1fr));gap:.7em;align-items:start}
 .ci26 .triada51 details{margin:0;padding:.8rem}
 .ci26 .retorno51{font-weight:600;text-align:center}
 .ci26 .tabla32 table:has(th:nth-child(4)){min-width:35rem}
 .ci26 .ciclo-f,.ci26 .ciclo-i{padding:.4em 1em;border-left:4px solid #b18b4c}
 .ci26 .ciclo-i{border-color:#419788}
 .ci26 .final52{margin:1.4em 0;border-top:3px solid #b18b4c}
 .ci26 .itinerario26{display:flex;flex-wrap:wrap;gap:5px;margin:.7rem 0 1rem}
 .ci26 .itinerario26 button{font-size:.89rem;padding:.42rem .68rem;margin:0}
 .ci26 .itinerario26 [aria-current=step]{box-shadow:inset 0 -3px currentColor;font-weight:bold}
 .ci26 [data-episodio]{scroll-margin-block:1.2rem}
 </style>${btn('salir','← Paseos')} <small>${esc(paseo.coleccion)} · Edición Ágora</small>
 ${btn("plano","Diagrama del paseo ↗")} ${r?btn("minired","Minigrafo ↗"):''} ${sesionFedro?btn("consultas","Consultas IA ↗"):''}
 <h1 tabindex="-1">${esc(paseo.titulo)}</h1>
 ${guia()}${herramientas()}
 ${i<0?bloques(paseo.presentacion)+btn('sig',paseo.inicio):`<section>
 <small>Parada ${i+1} de ${paradas.length} · §${s.parrafo}</small><h2 tabindex="-1" data-episodio="${esc(s.id)}">${esc(s.titulo)}</h2>
 ${bloques(s.bloques)}
 ${btn('ant','← Anterior')}${i+1<paradas.length?btn('sig','Siguiente · §'+paradas[i+1].parrafo+' →'):btn('inicio','Volver al comienzo')}</section>`}
 ${r?pie():''}</main>`
 const tituloNotas=el.querySelector(i<0?'h1':'[data-episodio]');
 if(tituloNotas){
  const soporte=document.createElement('div');tituloNotas.after(soporte);
  montarNotas(soporte,i<0?'paseo:'+paseo.id:'parada:'+paseo.id+':'+s.id)
 }
 el.querySelector(i<0?'h1':'h2').focus()
 }
 function pie(){
 const h=r.hipotesis
 return `<details><summary>Hipótesis abierta · ${esc(h.titulo)}</summary><p>${esc(h.pregunta)}</p><p>${esc(h.texto)}</p><small>${esc(h.limite)}</small></details>
 ${btn("plano","El paseo de un vistazo · Diagrama SVG ↗")}<details><summary>Hipótesis abierta · ${esc(vueltaFedro.titulo)}</summary><p>${esc(vueltaFedro.texto)}</p><ul>${vueltaFedro.cambios.map(c=>"<li>"+esc(c)+"</li>").join("")}</ul><p><strong>${esc(vueltaFedro.limite)}</strong></p>${btn("consultas","Discutir la hipótesis · Consultas IA")}</details><details><summary>Versión textual · Hipótesis de formación</summary>${bloques(r.flujo)}</details>
 <details><summary>Explorar las conexiones · Versión por enlaces</summary>${btn("minired","Minigrafo · 19 conceptos y Cypher ↗")}<p>Elegí un nodo vecino. Las conexiones son caminos de lectura. La virtud permite preguntar por la calidad de la actividad en cada caso.</p><div id="red26" aria-live="polite">${grafo()}</div></details>`
}
 function reflexion(){
  const j=respuestas[i]
  if(j==null)return ''
  const ideas=lucha.alternativas.map(a=>a[1])
  const anteriores=[...vistos].filter(k=>k!==j)
  const card=k=>'<p><strong>'+esc(r.reflexiones[k])+'</strong></p><p>'+esc(ideas[k])+'</p>'
  return '<aside>'+card(j)+'<small>'+vistos.size+' de 3 respuestas exploradas</small></aside>'+
   (anteriores.length?'<details><summary>Comparar con lo que exploraste</summary>'+anteriores.map(card).join('')+'</details>':'')
 }
 function irAEpisodio(id){
  const destino=hitosFedro[Number(id.slice(1))]
  if(!destino)return
  const [nombre,parada]=destino
  i=parada;pintar()
  const texto=el.querySelector('[data-episodio="'+nombre+'"]')
  texto.tabIndex=-1;texto.focus({preventScroll:true});texto.scrollIntoView({block:'start'})
 }
 function click(e){
 const b=e.target.closest('[data-cierre]');if(!b)return
 const k=b.dataset.cierre
 if(/^tramo-\d+$/.test(k)){
  const n=Number(k.slice(6))
  if(n>paradas.length){if(r)irAEpisodio(r.historia.nodos.find(n=>n.destino===r.desenlace).id);return}
  i=n-1;pintar();return
 }
 if(k==='consultas'){abrirConsultaFedro(el,data,fuente,esc,sesionFedro,signal,actualizarCupo);return}
 if(k==='plano'){abrirPlanoFedro(el,data,fuente,esc,estadoPlano,signal,irAEpisodio);return}
 if(k==='minired'){abrirFedro(el,data,fuente,esc,mini,signal);return}
 if(k==='salir'){el.removeEventListener('click',click);volver();return}
 if(r&&i===2&&/^clave-[012]$/.test(k)){
  clave=Number(k.at(-1))
  el.querySelectorAll('[data-cierre^="clave-"]').forEach((b,t)=>b.setAttribute('aria-pressed',String(t===clave)))
  el.querySelector('#pista51').textContent=claves[clave][1]
  if(clave===2){abierta=true;el.querySelector('#pasaje51').hidden=false}
  return
 }
 if(r&&i===3&&/^releer-[012]$/.test(k)){
  revision=Number(k.at(-1))
  el.querySelectorAll('[data-cierre^="releer-"]').forEach((boton,t)=>boton.setAttribute('aria-pressed',String(t===revision)))
  el.querySelector('#reconsiderar').innerHTML=segundaMirada()
  const balanceFinal=el.querySelector('.balance26'),estabaAbierto=balanceFinal.open
  balanceFinal.outerHTML=cierreFedro(vistos,revision,frases,esc)
  el.querySelector('.balance26').open=estabaAbierto
  return
 }
 if(/^caso-\d+-\d+$/.test(k)){
  const [,n,j]=k.split('-').map(Number)
  if(!escenas[n]||j>=escenas[n].opciones.length)return
  const estado=elecciones[n]
  estado.actual=j
  estado.vistas.add(j)
  el.querySelectorAll('[data-cierre^="caso-'+n+'-"]').forEach((b,t)=>b.setAttribute('aria-pressed',String(j===t)))
  el.querySelector('#respuesta-'+n).innerHTML=opinion(n)
  return
 }
 if(i===0&&/^op[012]$/.test(k)){
 respuestas[i]=Number(k[2])
 el.querySelectorAll('[data-cierre^="op"]').forEach((a,j)=>a.setAttribute('aria-pressed',String(j===respuestas[i])))
 if(i===0){vistos.add(respuestas[i])}
 el.querySelector('#reflexion').innerHTML=reflexion();return}
 if(['sig','ant','inicio'].includes(k)){i=k==='inicio'?-1:i+(k==='sig'?1:-1);pintar();return}
 if(k==='raiz')camino=['obra'];else if(k==='atras')camino.pop();else camino.push(k.slice(3))
 const panel=el.querySelector('#red26');panel.innerHTML=grafo();panel.querySelector('h3').tabIndex=-1;panel.querySelector('h3').focus()
 }
 el.addEventListener('click',click);pintar()
function guardarFedro(g,s,cy){
 const pan=cy.pan(),zoom=cy.zoom()
 return {
  formato:formatoFedro,
  nodos:[...g.nodes.keys()].map(id=>({id,...cy.getElementById(id).position()})),
  relaciones:[...g.edges.keys()],
  camara:{zoom,x:(cy.width()/2-pan.x)/zoom,y:(cy.height()/2-pan.y)/zoom},
  modo:s.modo,centro:s.centro,abiertos:[...s.abiertos],seleccion:s.id,
  recorrido:s.ruta,circuito:s.ciclo,paso:s.paso,
  cypher:{texto:s.consulta,ejecutada:s.ejecutada!==null&&s.ejecutada===s.consulta}
 }
}
function leerFedro(g,archivo){
 const validar=(ok,parte)=>{if(!ok)throw Error('Archivo incompatible. Revisá '+parte+'.')}
 validar(archivo?.formato===formatoFedro,'el formato del paseo de Fedro')
 const {nodos,relaciones,camara,modo,centro,abiertos,seleccion,recorrido,circuito,paso,cypher}=archivo
 const conjunto=(xs,map,completo)=>Array.isArray(xs)&&xs.length<=map.size&&(!completo||xs.length===map.size)&&new Set(xs).size===xs.length&&xs.every(k=>map.has(k))
 const finito=n=>Number.isFinite(n)&&Math.abs(n)<=1e7
 validar(Array.isArray(nodos)&&nodos.length===g.nodes.size&&conjunto(nodos.map(t=>t?.id),g.nodes,true)&&nodos.every(t=>finito(t.x)&&finito(t.y)),'las posiciones de los conceptos')
 validar(conjunto(relaciones,g.edges,true),'las relaciones')
 validar(finito(camara?.x)&&finito(camara.y)&&Number.isFinite(camara.zoom)&&camara.zoom>=.19&&camara.zoom<=3,'el encuadre')
 validar(['libre','ruta','ciclo','cypher'].includes(modo)&&g.nodes.has(centro)&&conjunto(abiertos,g.nodes,false),'el modo de exploración')
 validar(g.nodes.has(seleccion)||g.edges.has(seleccion),'la ficha seleccionada')
 validar(Number.isInteger(recorrido)&&recorrido>=0&&recorrido<5&&Number.isInteger(circuito)&&circuito>=5&&circuito<g.guias.length,'el recorrido o circuito')
 const max=modo==='ruta'?g.guias[recorrido].tramos.length:modo==='ciclo'?g.guias[circuito].tramos.length:0
 validar(Number.isInteger(paso)&&paso>=0&&paso<=max,'el paso seleccionado')
 validar(typeof cypher?.texto==='string'&&cypher.texto.length<=2500&&typeof cypher.ejecutada==='boolean','la consulta Cypher')
 return {modo,centro,abiertos:new Set(abiertos),id:seleccion,ruta:recorrido,ciclo:circuito,paso,
  consulta:cypher.texto,ejecutada:cypher.ejecutada?cypher.texto:null,
  pos:Object.fromEntries(nodos.map(t=>[t.id,{x:t.x,y:t.y}]))}
}


// El estado se conserva dentro del paseo, sin escribir en el perfil.


function estadoFedro(){
 return {intentos:{},centro:'deseo',abiertos:new Set(['deseo']),pos:{},modo:'libre',ruta:0,ciclo:5,paso:0,id:'deseo',consulta:consultasFedro[0][1],ejecutada:null}
}
function visiblesFedro(g,s){
 const seen=new Set([s.centro])
 for(const k of seen){
  if(!s.abiertos.has(k))continue
  for(const e of g.edges.values()){
   if(e.from===k)seen.add(e.to)
   if(e.to===k)seen.add(e.from)
  }
 }
 return seen
}
async function abrirFedro(el,data,fuente,esc,s,signal){
 if(el.querySelector('.fedro26'))return
 const g=redFedro(),{nodes,edges,guias}=g
 const dlg=document.createElement('dialog')
 dlg.className='fedro26'
 dlg.setAttribute('aria-label','Minigrafo de Fedro')
 const $=k=>dlg.querySelector(k)
 const boton=(k,t)=>'<button type="button" data-fed="'+k+'">'+esc(t)+'</button>'
 const opcion=(k,t)=>'<option value="'+k+'">'+esc(t)+'</option>'
 const modos={libre:'Explorar',ruta:'Recorridos',ciclo:'Circuitos',cypher:'Cypher'}
 const todos=[...nodes.values()]
 const lista=todos.slice().sort((a,b)=>a.props.nombre.localeCompare(b.props.nombre,'es'))
 const enlace=(k)=>boton('ver:'+k,nodes.get(k).props.nombre)
 const color=getComputedStyle(el).color.match(/[\d.]+/g)?.slice(0,3).map(Number)||[0,0,0]
 if(color.reduce((a,b)=>a+b,0)>425)dlg.classList.add('noche')
 dlg.innerHTML=`<style>
 .ci26 dialog.fedro26{--papel:#fcfaf5;--tinta:#272e34;--suave:#646760;--linea:#dcdad0;--verde:#14665e;--agua:#e0f0e9;--ocre:#954516;--fondo:#f4f2ea;--borde:#b3b9ac;background:var(--papel);color:var(--tinta);width:min(1420px,96vw);height:min(940px,94dvh);max-height:96dvh;max-width:98vw;border:1px solid var(--linea);border-radius:16px;box-shadow:0 20px 80px #0004;padding:0;margin:auto;font:normal 15px/1.48 system-ui,sans-serif;overflow:auto;overscroll-behavior:contain;container:fedro / inline-size;overflow-wrap:anywhere}
 .ci26 dialog.fedro26.noche{--papel:#20282c;--tinta:#f4f0e7;--suave:#c0c9c8;--linea:#435257;--verde:#86decb;--agua:#223f3e;--ocre:#ffc48c;--fondo:#182125;--borde:#637478;color-scheme:dark}
 .fedro26::backdrop{background:#111e26a8}
 .ci26 .fedro26 *{box-sizing:border-box}
 .ci26 .fedro26 button,.ci26 .fedro26 select,.ci26 .fedro26 textarea{margin:0;padding:7px 11px;font:inherit;font-size:14px;color:inherit;background:var(--papel);border:1px solid var(--borde);border-radius:7px;max-width:100%;min-width:0;line-height:1.32;white-space:normal;height:auto;box-shadow:none}
 .ci26 .fedro26 button:hover,.ci26 .fedro26 button[aria-pressed=true]{color:var(--verde);border-color:var(--verde);background:var(--agua)}
 .ci26 .fedro26 button:disabled{opacity:.45;cursor:default}
 .ci26 .fedro26 button:focus-visible,.ci26 .fedro26 :focus-visible{outline:2px solid var(--ocre);outline-offset:2px}
 .fedro26 .fbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
 .fedro26 .fhead{padding:13px 18px;border-bottom:1px solid var(--linea);position:sticky;top:0;z-index:5;background:var(--papel)}
 .fedro26 .ftitle{font:bold 21px Georgia,serif;margin-right:auto}
 .fedro26 .fhead button[data-fed=salir]{margin-left:auto}
 .fedro26 .fbody{padding:14px 18px;display:grid;grid-template-columns:minmax(0,1fr) clamp(315px,30%,395px);gap:18px}
 .fedro26 .fbody>div{min-width:0}
 .fedro26 .fmap{height:clamp(350px,56dvh,640px);border-radius:12px;background:radial-gradient(var(--linea) .95px,transparent 1px) 0 0 / 17px 17px,var(--fondo);position:relative;overflow:hidden;outline:1px solid var(--linea)}
 .fedro26 .fsketch{position:relative;inset:0;width:100%;height:100%}
 .fedro26 .fcontrols{margin:0 0 11px}
 .fedro26 .fcounter{margin-left:auto;font:13px system-ui;color:var(--suave)}
 .fedro26 .flegend{align-items:center;margin:10px 0;display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--suave)}
 .fedro26 .flegend span:before{content:"";border-top:2px solid;display:inline-block;width:24px;margin:0 6px 4px 0}
 .fedro26 .flegend span:nth-child(2):before{border-top-style:dashed}
 .fedro26 .flegend span:nth-child(3):before{border-top-style:dotted}
 .fedro26 .fguide{margin-bottom:12px;color:var(--verde)}
 .fedro26 .fguide:empty,.fedro26 .fquery[hidden]{display:none}
 .ci26 .fedro26 .fcard{border-left:1px solid var(--linea);padding:4px 0 10px 18px;max-height:calc(94dvh - 108px);overflow:auto;scrollbar-gutter:stable}
 .fedro26 .fcard h3{font:bold 26px/1.15 Georgia,serif;margin:8px 0;color:var(--tinta)}
 .fedro26 .fcard p{margin:10px 0}
 .fedro26 .fcard .fgreek{font:22px Georgia,serif;color:var(--verde)}
 .fedro26 .fmeta{font:bold 12px system-ui;color:var(--ocre);letter-spacing:.055em;text-transform:uppercase}
 .fedro26 .fask{background:var(--agua);border-radius:10px;padding:13px;color:var(--verde);font:18px/1.4 Georgia,serif}
 .fedro26 .fcard .flinks button{width:100%;text-align:left;padding:9px 10px;margin-top:5px}
 .ci26 .fedro26 details{margin:8px 0;padding:9px 11px;border:1px solid var(--linea);border-radius:8px;background:var(--papel);color:inherit}
 .fedro26 .fread{grid-column:1/-1}
 .ci26 .fedro26 .fquery textarea{width:100%;font:14px/1.45 monospace;resize:vertical;height:84px;margin:8px 0}
 .fedro26 .fresults{overflow:auto;max-height:270px}
 .fedro26 .fresults table{font:14px system-ui;border-collapse:collapse;width:100%}
 .fedro26 .fresults td,.fedro26 .fresults th{border-bottom:1px solid var(--linea);text-align:left;padding:6px}
 .fedro26 .fresults .fbar{flex-wrap:wrap}
 .fedro26 .fresults button{font-size:12px;padding:4px 6px}
 .fedro26 .ferr{color:var(--ocre)}
 .fedro26 .fguide .fbar{margin-top:7px}
 .fedro26 .fzoom{justify-content:flex-end;margin-left:auto}
 .fedro26 .fzoom button{padding:5px 10px}
 @container fedro (max-width:840px){
 .fedro26 .fbody{grid-template-columns:minmax(0,1fr);padding:10px;gap:8px}
 .ci26 .fedro26 .fcard{border:0;border-top:1px solid var(--linea);max-height:none;padding:12px 0;overflow:visible}
 .fedro26 .fhead{padding:9px}
 .fedro26 .ftitle{font-size:18px}
 .fedro26 .fhead .fbar{order:3;width:100%;gap:4px}
 .ci26 .fedro26 .fhead button{padding:7px 5px;font-size:13px}
 .fedro26 .fmap{height:clamp(275px,39dvh,440px)}
 }
 .ci26 .fedro26 .fmap .fpregunta{position:absolute;left:10px;bottom:10px;z-index:3;width:42px;height:42px;border:2px solid var(--papel);border-radius:50%;background:var(--verde);color:var(--papel);font:bold 24px Georgia,serif;box-shadow:0 2px 7px #0003;display:grid;place-items:center;padding:0}
 .ci26 .fedro26 .fmap .fpregunta:hover{background:var(--tinta)}
 .ci26 .fedro26 .fayuda{background:var(--papel);color:var(--tinta);width:min(750px,94vw);max-width:96vw;max-height:88dvh;overflow:auto;overscroll-behavior:contain;margin:auto;border-radius:15px;border:1px solid var(--linea);padding:0;box-shadow:0 16px 60px #0004;container:ayuda / inline-size}
 .fedro26 .fayuda::backdrop{background:#101c24a8}
 .fedro26 .ftop{justify-content:space-between;position:sticky;top:0;z-index:2;background:var(--papel);border-bottom:1px solid var(--linea);padding:12px 18px}
 .fedro26 .ftexto{padding:14px clamp(15px,4vw,32px) 25px}
 .ci26 .fedro26 .ftexto h2{font: bold 28px/1.16 Georgia,serif;margin:4px 0 18px;color:var(--tinta)}
 .ci26 .fedro26 .ftexto h3{font:600 17px/1.35 system-ui;margin:18px 0 9px}
 .ci26 .fedro26 .ftexto p{line-height:1.55;margin:10px 0 15px}
 .fedro26 .fsecuencia{color:var(--verde);line-height:1.9;margin-bottom:10px}
 .fedro26 .fsecuencia span[aria-current]{background:var(--agua);border-radius:6px;font-weight:bold;padding:4px}
 .fedro26 .fcaso{font:19px Georgia,serif}
 .fedro26 .freto{margin-top:20px;border:1px solid var(--linea);border-radius:14px;background:var(--fondo);padding:16px}
 .ci26 .fedro26 .freto button{width:100%;text-align:left;margin:4px 0;line-height:1.5}
 .fedro26 .fretorno:not(:empty){padding:10px 0 0;color:var(--verde)}
 .fedro26 .fretorno.frevisar{color:var(--ocre)}
 .ci26 .fedro26 .farchivo,.ci26 .fedro26 [hidden]{display:none!important}
 .ci26 .fedro26 .fnombre{border:1px solid var(--borde);font:14px system-ui;color:var(--tinta);background:var(--papel);border-radius:7px;width:min(100%,14em);padding:8px}
 .fedro26 .fguardar{margin-top:12px;border-top:1px solid var(--linea);padding-top:10px}
 .fedro26 .faviso{display:block;color:var(--verde);font-weight:600}
 @container ayuda (max-width:560px){.ci26 .fedro26 .fayuda .lectura26b{grid-template-columns:1fr}}
 </style>
 <div class="fhead fbar"><span class="ftitle">${esc(paseo.titulo)}</span><div class="fbar">${Object.entries(modos).map(([k,t])=>boton(k,t)).join('')}</div>${boton('salir','Cerrar ×')}</div>
 <div class="fbody"><div>
 <div class="fbar fcontrols"></div><div class="fguide"></div>
 <div class="fquery" hidden>
 <label>Consulta local · Solo lectura<textarea aria-label="Consulta Cypher" spellcheck="false" maxlength="2500"></textarea></label>
 <div class="fbar">${boton('run','Ejecutar')}<small>Ctrl + Enter</small><span class="fstatus" role="status"></span></div>
 <details><summary>Campos y sintaxis</summary>El patrón se aplica a los 19 conceptos y las 30 relaciones, incluso a los ocultos. Usá MATCH con hasta seis relaciones, WHERE con igualdad, RETURN y LIMIT de 1 a 50. Por defecto se muestran 20 filas.<p>Concepto · id, nombre, griego, familia, parrafo, ficha, pregunta.</p><p>Relación · id, tipo, nombre, estado, referencia, ficha, pregunta. Estados «Texto», «Interpretación» e «Hipótesis».</p><small>${g.schema.relations.join(' · ')}</small></details>
 </div>
 <div class="fmap"><div class="fsketch" aria-label="Grafo de conceptos de Fedro"></div><button type="button" class="fpregunta" aria-label="Explicar esta vista" title="Explicar esta vista" aria-haspopup="dialog" data-fed="ayuda">?</button></div>
 <div class="flegend"><span>Apoyo textual</span><span>Interpretación</span><span>Hipótesis abierta</span><div class="fzoom fbar">${boton('menos','−')}${boton('mas','+')}${boton('fit','Encuadrar')}</div></div>
 <div class="fresults"></div>
 <div class="fbar fguardar">
 <input class="fnombre" type="text" maxlength="80" aria-label="Nombre del archivo JSON" placeholder="Nombre de la vista">
 ${boton('guardar','Guardar JSON')}${boton('cargar','Abrir JSON')}
 <input class="farchivo" type="file" accept=".json,application/json" hidden>
 <button type="button" data-fed="deshacer" hidden>Volver a la vista anterior</button>
 </div><small role="status" class="faviso"></small>
 <dialog class="fayuda" aria-labelledby="ftitulo"></dialog>
 <small>Elegí un nodo o una flecha para leer su ficha. Arrastrá para mover, usá la rueda para acercar y hacé doble clic para abrir o cerrar vecinos.</small>
 </div><div class="fcard" tabindex="0" aria-label="Ficha seleccionada"></div>
 <div class="fread"></div></div>`
 el.querySelector('.ci26').append(dlg)
 let cy,observer,resultado,ultima=0,anteriorTap='',cancelado=false
 $('[data-fed=mas]').setAttribute('aria-label','Acercar')
 $('[data-fed=menos]').setAttribute('aria-label','Alejar')
 const panel=$('.fcard'),lienzo=$('.fsketch'),editor=$('textarea')
 editor.value=s.consulta
 function salir(){
  if(cancelado)return
  cancelado=true
  signal?.removeEventListener('abort',salir)
  observer?.disconnect()
  if(cy){s.vista={zoom:cy.zoom(),pan:{...cy.pan()}};cy.destroy()}
  $('.fayuda').close();dlg.close();dlg.remove()
 }
 signal?.addEventListener('abort',salir,{once:true})
 dlg.oncancel=e=>{e.preventDefault();salir()}
 dlg.onclick=e=>{if(e.target.closest('[data-fed=salir]'))salir()}
 dlg.showModal()
 lienzo.textContent='Cargando Cytoscape…'
 try{
 const [{cargarCytoscape},{runGraphQuery}]=await Promise.all([import('../lab/cytoscapeLoader.js'),import('../lab/graphQuery.js')])
 const cytoscape=await cargarCytoscape()
 if(cancelado)return
 const style=getComputedStyle(dlg),tono=k=>style.getPropertyValue('--'+k).trim()
 const oscuro=dlg.classList.contains('noche')
 const verde=tono('verde'),ocre=tono('ocre'),papel=tono('papel'),tinta=tono('tinta')
 const suave=oscuro?'#90a5ab':'#7c888b'
 const nodo=n=>({data:{id:n.key,text:n.props.nombre+'\n'+n.props.griego},position:{...(s.pos[n.key]||n.position)}})
 const arco=e=>({data:{id:e.key,source:e.from,target:e.to,tipo:({Texto:'solid',Interpretación:'dashed',Hipótesis:'dotted'})[e.props.estado]}})
 lienzo.textContent=''
 cy=cytoscape({container:lienzo,elements:[...todos.map(nodo),...[...edges.values()].map(arco)],layout:{name:'preset',fit:false},minZoom:.19,maxZoom:3,boxSelectionEnabled:false,autounselectify:true,style:[
  {selector:'node',style:{shape:'round-rectangle',width:133,height:62,label:'data(text)','font-family':'Georgia, serif','font-size':17,'text-wrap':'wrap','line-height':1.25,'text-valign':'center',color:tinta,'background-color':papel,'border-width':1.6,'border-color':suave,'overlay-opacity':0}},
  {selector:'edge',style:{width:2.5,'line-style':'data(tipo)','curve-style':'bezier','control-point-step-size':64,'target-arrow-shape':'triangle','arrow-scale':1.18,'line-color':suave,'target-arrow-color':suave,'overlay-opacity':0}},
  {selector:'node.pista',style:{'background-color':tono('agua'),'border-color':verde,'border-width':2.6}},
  {selector:'edge.pista',style:{width:3.8,'line-color':verde,'target-arrow-color':verde}},
  {selector:'.tenue',style:{opacity:.19}},
  {selector:'node.actual',style:{opacity:1,'background-color':verde,color:papel,'border-color':verde,'border-width':3}},
  {selector:'edge.actual',style:{opacity:1,width:4.6,'line-color':ocre,'target-arrow-color':ocre}},
  {selector:'.oculto',style:{display:'none'}}
 ]})
 const item=k=>nodes.get(k)||edges.get(k)
 const guia=()=>['ruta','ciclo'].includes(s.modo)?guias[s[s.modo]]:null
 const visibles=()=>cy.elements().not('.oculto')
 const encuadrar=()=>{cy.fit(visibles(),lienzo.clientWidth<500?14:36);if(cy.zoom()>1.3){cy.zoom(1.3);cy.center(visibles())}}
 const texto=k=>nodes.get(k).props.nombre
 function pintar(ajuste=false){
  const ruta=guia(),libre=s.modo==='libre'
  const mostrar=libre?visiblesFedro(g,s):null
  const pista=ruta?new Set([...ruta.pasos,...ruta.tramos]):s.modo==='cypher'&&resultado?.total?new Set([...resultado.nodes,...resultado.edges].map(t=>t.key)):null
  const elegido=item(s.id)
  cy.batch(()=>{
   cy.elements().forEach(t=>{
    const k=t.id(),e=edges.get(k)
    const oculto=!!mostrar&&(e?!(mostrar.has(e.from)&&mostrar.has(e.to)):!mostrar.has(k))
    t.toggleClass('oculto',oculto)
    t.toggleClass('tenue',!!pista&&!pista.has(k)&&![s.id,elegido?.from,elegido?.to].includes(k))
    t.toggleClass('pista',pista?pista.has(k):[elegido?.from,elegido?.to].includes(k))
    t.toggleClass('actual',k===s.id)
   })
  })
  if(ajuste)encuadrar()
  const ayudaNombre=ruta?.nombre||(s.modo==='cypher'?'Cypher':mostrar.size===nodes.size?'Grafo completo':'Exploración libre')
  const pregunta=$('.fpregunta')
  pregunta.title='Explicar · '+ayudaNombre
  pregunta.setAttribute('aria-label',pregunta.title)
  $('.fcounter').textContent=visibles().nodes().length+' / 19 nodos'
  ficha()
 }
 function ficha(){
  const t=item(s.id),p=t.props,esNodo=!!t.label
  const q=data.pilot.horizontes_abiertos.find(x=>x.id===p.pregunta)
  const anclas=esNodo?[p.parrafo]:[...new Set([...p.referencia.matchAll(/§+(\d+)/g)].map(m=>Number(m[1])))]
  const elegir='<select aria-label="Abrir ficha de concepto" class="findice">'+opcion('','Ir a un concepto…')+lista.map(n=>opcion(n.key,n.props.nombre)).join('')+'</select>'
  panel.innerHTML=`<div class="fbar">${elegir}</div><p class="fmeta">${esNodo?p.familia:'Relación · '+(p.estado==='Texto'?'Apoyo textual':p.estado)}</p>
  <h3>${esc(p.nombre)}</h3>
  ${esNodo?'<div class="fgreek" lang="grc">'+p.griego+'</div>':'<div class="fbar">'+enlace(t.from)+' → '+enlace(t.to)+'</div>'}
  <p>${esc(p.ficha)}</p><p class="fask">${esc(q?.pregunta||'Pregunta no disponible')}</p>
  <p><small>${esNodo?'EN I · §'+p.parrafo:esc(p.referencia)}</small></p>
  <div class="fbar">${boton('leer','Leer en paralelo ↓')}${esNodo?boton('expandir',s.modo==='libre'&&s.abiertos.has(s.id)?'Contraer vecinos':'Explorar vecinos'):''}</div>
  ${esNodo?'<h4>Fichas de relaciones</h4><div class="flinks">'+[...edges.values()].filter(e=>[e.from,e.to].includes(s.id)).map(e=>boton('ver:'+e.key,(e.from===s.id?'→ '+texto(e.to):'← '+texto(e.from))+' · '+e.props.nombre)).join('')+'</div>':'<p><small>'+p.tipo+'</small></p>'}`
  panel.scrollTop=0
  $('.fread').innerHTML=anclas.map(fuente).join('')+boton('arriba','↑ Volver al grafo')
 }
 function controles(){
  for(const k in modos)$('[data-fed="'+k+'"]').setAttribute('aria-pressed',String(k===s.modo))
  const r=guia()
  $('.fquery').hidden=s.modo!=='cypher'
  if(s.modo!=='cypher')$('.fresults').replaceChildren()
  $('.fcontrols').innerHTML=(r?
   '<select class="fruta" aria-label="Camino guiado">'+guias.map((t,j)=>(s.modo==='ruta'?j<5:j>=5)?opcion(j,t.nombre):'').join('')+'</select>'+boton('ant','←')+boton('sig','→'):
   s.modo==='cypher'?'<select class="fejemplo" aria-label="Ejemplos de Cypher">'+opcion('','Cargar ejemplo…')+consultasFedro.map(([t],j)=>opcion(j,t)).join('')+'</select>':
   boton('todo','Grafo completo')+boton('centro','Centrar en la selección')+boton('restaurar','Restablecer'))+
   '<span class="fcounter"></span>'
  $('.fguide').textContent=''
  if(!r)return
  $('.fruta').value=String(s[s.modo])
  $('[data-fed=ant]').disabled=!s.paso
  $('[data-fed=sig]').disabled=s.paso===r.tramos.length
  $('[data-fed=ant]').setAttribute('aria-label','Tramo anterior')
  $('[data-fed=sig]').setAttribute('aria-label','Tramo siguiente')
  $('.fguide').innerHTML=esc(r.pregunta)+'<div class="fbar">'+r.pasos.map((k,j)=>(j?' → ':'')+boton('paso:'+j,texto(k))).join('')+'</div>'
  $('[data-fed="paso:'+s.paso+'"]').setAttribute('aria-pressed','true')
 }
 function paso(j){
  s.paso=j
  const r=guia()
  s.id=j?r.tramos[j-1]:r.pasos[0]
  controles();pintar()
 }
 function resultados(query){
  const status=$('.fstatus'),box=$('.fresults')
  box.replaceChildren();resultado=null;s.ejecutada=null
  try{
   resultado=runGraphQuery(query,g);s.ejecutada=query
   const {columns,rows,total,paths}=resultado
   status.className='fstatus'
   status.textContent=total?rows.length+' de '+total+' filas':'Sin coincidencias'
   if(total){
    const str=x=>x===null?'—':typeof x==='object'?x.nombre||JSON.stringify(x):String(x)
    box.innerHTML='<table><thead><tr><th>Fila</th>'+columns.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((row,j)=>{
     const camino=paths[j]
     const botones=camino.nodes.map((k,i)=>(i?boton('ver:'+camino.edges[i-1],edges.get(camino.edges[i-1]).props.tipo):'')+enlace(k)).join(' ')
     return '<tr><td>'+(j+1)+'</td>'+columns.map(c=>'<td>'+esc(str(row[c]))+'</td>').join('')+'</tr><tr><td colspan="'+(columns.length+1)+'"><div class="fbar"><small>Fichas</small>'+botones+'</div></td></tr>'
    }).join('')+'</tbody></table>'
    s.id=paths[0].edges[0]||paths[0].nodes[0]
   }
  }catch(e){status.className='fstatus ferr';status.textContent=e.message}
  pintar()
 }
 function modo(m){
  s.modo=m;s.paso=0
  if(guia())s.id=guia().pasos[0]
  if(m==='libre')s.id=s.centro
  controles()
  if(m==='cypher'&&s.ejecutada!==null)resultados(s.ejecutada)
  pintar(true)
 }
 function centro(k){
  s.centro=k;s.abiertos=new Set([k]);modo('libre')
 }
 function ver(k){
  if(!item(k))return
  if(s.modo==='libre'){
   const visto=visiblesFedro(g,s),e=edges.get(k)
   if(!e&&!visto.has(k)){centro(k);return}
   if(e&&(!visto.has(e.from)||!visto.has(e.to))){
    s.abiertos.add(visto.has(e.from)?e.from:e.to)
    s.id=k;pintar(true);return
   }
  }
  s.id=k;pintar()
  if(cy.getElementById(k).isNode()){
   const p=cy.getElementById(k).renderedPosition()
   if(p.x<10||p.y<10||p.x>cy.width()-10||p.y>cy.height()-10)cy.center(cy.getElementById(k))
  }
 }
 function expandir(k){
  if(s.modo!=='libre')return centro(k)
  if(s.abiertos.size===nodes.size)return centro(k)
  const antes=visiblesFedro(g,s)
  if(s.abiertos.has(k))s.abiertos.delete(k)
  else s.abiertos.add(k)
  const despues=visiblesFedro(g,s)
  for(const t of s.abiertos)if(!despues.has(t))s.abiertos.delete(t)
  s.id=despues.has(k)?k:s.centro
  pintar(false)
  if(despues.size>antes.size){
   const b=visibles().renderedBoundingBox()
   if(b.x1<0||b.y1<0||b.x2>cy.width()||b.y2>cy.height())encuadrar()
  }
 }
 const ayuda=$('.fayuda'),archivo=$('.farchivo'),aviso=$('.faviso')
 let volverA=null,lectura=0
 function claveFicha(){
  if(guia())return s[s.modo]
  if(s.modo==='cypher')return 'cypher'
  return visiblesFedro(g,s).size===nodes.size?'completo':'inicio'
 }
 function explicar(){
  const clave=claveFicha(),f=fichasFedro[clave],r=guia()
  const rotulo=r?(s.modo==='ruta'?'Recorrido '+(clave+1)+' de 5':'Circuito '+(clave-4)+' de 4'):
   clave==='completo'?'Grafo completo':clave==='inicio'?'Exploración libre · El punto de partida':'Cypher local'
  const tramo=r?r.pasos.map((k,i)=>'<span'+(i===s.paso?' aria-current="step"':'')+'>'+esc(texto(k))+'</span>').join(' → '):''
  const [pregunta,correcta,...opciones]=f.quiz||[]
  ayuda.innerHTML=`<div class="fbar ftop"><b class="fmeta">${rotulo}</b><button type="button" data-volver autofocus>Volver al grafo ×</button></div>
    <div class="ftexto"><h2 id="ftitulo">${esc(r?.nombre||f.titulo)}</h2>
    ${r?'<div class="fsecuencia">'+tramo+'</div>':''}
    <p class="fcaso">${esc(f.escena)}</p><h3>Cómo leer las flechas</h3>
    <p>${esc(f.lectura)}</p>
    ${clave==='inicio'&&s.centro!=='deseo'?'<p>Estás explorando la vecindad de '+esc(texto(s.centro))+'. Para volver al deseo sin mover tus nodos, elegilo en la lista de conceptos y centrá la selección.</p>':''}
    ${pregunta?`<div class="freto" role="group" aria-labelledby="fquiz"><span class="fmeta">Mini-enigma · Una respuesta correcta</span>
     <h3 id="fquiz">${esc(pregunta)}</h3>
     ${opciones.map(([t],i)=>'<button type="button" aria-pressed="false" data-opcion="'+i+'">'+esc(t)+'</button>').join('')}
     <div class="fretorno" role="status"></div>
     </div>`:''}
    <h3>Queda abierto</h3><p class="fask">${esc(f.abierta)}</p>
    <h3>Volver a los pasajes</h3>${f.refs.map(fuente).join('')}</div>`
  function responder(i){
   const bien=i===correcta
   s.intentos[clave]=i
   ayuda.querySelectorAll('[data-opcion]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   const respuesta=ayuda.querySelector('.fretorno')
   respuesta.classList.toggle('frevisar',!bien)
   respuesta.innerHTML='<b>'+(bien?'Correcto. ':'Incorrecto. ')+'</b>'+esc(opciones[i][1])+(bien?'':' Podés volver a intentar.')
  }
  ayuda.onclick=e=>{
   if(e.target.closest('[data-volver]')){ayuda.close();return}
   const b=e.target.closest('[data-opcion]')
   if(b)responder(+b.dataset.opcion)
  }
  if(pregunta&&Object.hasOwn(s.intentos,clave))responder(s.intentos[clave])
  ayuda.showModal();ayuda.scrollTop=0
 }
 function descargar(){
  const doc=guardarFedro(g,s,cy)
  const blob=new Blob([JSON.stringify(doc,null,2)],{type:'application/json'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  const nombre=$('.fnombre').value.trim().replace(/\.json$/i,'').replace(/[\\/:*?"<>|]/g,'-')
  link.download=(nombre||'fedro-'+s.modo)+'.json'
  dlg.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  aviso.textContent='Descarga solicitada · '+link.download
 }
 function aplicarVista(doc){
  const estado=leerFedro(g,doc)
  const vista=visiblesFedro(g,estado),edge=edges.get(estado.id)
  if(estado.modo==='libre'&&!(edge?vista.has(edge.from)&&vista.has(edge.to):vista.has(estado.id)))throw Error('La selección está fuera de la vista.')
  if(estado.ejecutada!==null)runGraphQuery(estado.ejecutada,g)
  Object.assign(s,estado)
  anteriorTap='';resultado=null
  editor.value=s.consulta
  $('.fresults').replaceChildren()
  $('.fstatus').textContent=''
  $('.fstatus').className='fstatus'
  cy.batch(()=>cy.nodes().forEach(n=>n.position({...s.pos[n.id()]})))
  controles()
  if(s.modo==='cypher'&&s.ejecutada!==null){
   resultados(s.ejecutada)
   s.id=estado.id
  }
  pintar()
  const {zoom,x,y}=doc.camara
  cy.viewport({zoom,pan:{x:cy.width()/2-x*zoom,y:cy.height()/2-y*zoom}})
  dlg.scrollTop=0
 }
 function cargarVista(doc){
  const previa=guardarFedro(g,s,cy)
  aplicarVista(doc)
  volverA=previa
  $('[data-fed=deshacer]').hidden=false
 }
 archivo.onchange=async()=>{
  const file=archivo.files[0];archivo.value=''
  if(!file)return
  const turno=++lectura
  try{
   if(file.size>131072)throw Error('El archivo supera los 128 KB.')
   const contenido=await file.text()
   if(cancelado||turno!==lectura)return
   cargarVista(JSON.parse(contenido))
   aviso.textContent='Vista abierta · '+file.name
  }catch(e){
   if(!cancelado&&turno===lectura)aviso.textContent=e instanceof SyntaxError?'No se pudo leer el JSON. Revisá el archivo.':e.message
  }
 }
 cy.on('dragfree','node',e=>{s.pos[e.target.id()]={...e.target.position()}})
 cy.on('tap','node,edge',e=>{
  const k=e.target.id(),ahora=performance.now()
  if(e.target.isNode()&&anteriorTap===k&&ahora-ultima<360){anteriorTap='';expandir(k)}
  else{ver(k);anteriorTap=k;ultima=ahora}
 })
 dlg.onchange=e=>{
  const t=e.target
  if(t.value==='')return
  if(t.matches('.fruta')){s[s.modo]=+t.value;paso(0);encuadrar()}
  if(t.matches('.findice'))ver(t.value)
  if(t.matches('.fejemplo')){
   editor.value=s.consulta=consultasFedro[+t.value][1]
   t.value='';resultados(s.consulta)
  }
 }
 editor.oninput=()=>{s.consulta=editor.value;s.ejecutada=null;resultado=null;$('.fstatus').textContent='Consulta sin ejecutar';$('.fresults').replaceChildren();pintar()}
 editor.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();resultados(editor.value)}}
 dlg.onclick=e=>{
  const b=e.target.closest('[data-fed]')
  if(!b)return
  const [k,arg]=b.dataset.fed.split(':')
  if(k==='salir')return salir()
  if(k==='ayuda')return explicar()
  if(k==='guardar')return descargar()
  if(k==='cargar')return archivo.click()
  if(k==='deshacer'&&volverA){
   lectura++;aplicarVista(volverA);volverA=null;b.hidden=true;aviso.textContent='Vista anterior recuperada';return
  }
  if(Object.hasOwn(modos,k)){modo(k);dlg.scrollTop=0;return}
  if(k==='paso')paso(+arg)
  if(k==='ant'||k==='sig')paso(s.paso+(k==='ant'?-1:1))
  if(k==='ver')ver(arg)
  if(k==='run')resultados(editor.value)
  if(k==='leer'){
   const d=$('.fread details')
   d.open=true;d.scrollIntoView({block:'start'});dlg.scrollTop-=$('.fhead').offsetHeight
  }
  if(k==='arriba')dlg.scrollTop=0
  if(k==='expandir')expandir(s.id)
  if(k==='todo'){s.abiertos=new Set(nodes.keys());pintar(true)}
  if(k==='centro')centro(edges.get(s.id)?.from||s.id)
  if(k==='restaurar'){
   s.pos={};cy.nodes().forEach(n=>n.position({...nodes.get(n.id()).position}));centro('deseo')
  }
  if(k==='fit')encuadrar()
  if(k==='mas'||k==='menos')cy.zoom({level:cy.zoom()*(k==='mas'?1.23:1/1.23),renderedPosition:{x:cy.width()/2,y:cy.height()/2}})
 }
 controles()
 const elegido=s.id
 if(s.modo==='cypher'&&s.ejecutada!==null){resultados(s.ejecutada);s.id=elegido}
 pintar(!s.vista)
 if(s.vista)cy.viewport(s.vista)
 let ancho=lienzo.clientWidth,alto=lienzo.clientHeight
 observer=new ResizeObserver(()=>{
  if(cancelado||ancho===lienzo.clientWidth&&alto===lienzo.clientHeight)return
  ancho=lienzo.clientWidth;alto=lienzo.clientHeight;cy.resize();encuadrar()
 })
 observer.observe(lienzo)
 }catch(err){
  if(cancelado)return
  cy?.destroy();cy=null
  lienzo.textContent='No se pudo abrir el minigrafo. '+err.message+' Podés cerrar y usar los enlaces de «Explorar las conexiones».'
 }
}

// M2.6f · Diagrama de Fedro
// Una lectura de las escenas. Las correspondencias con los pasajes son editoriales.
function planosFedro(g,fichas,pendientes){
 const historia=historiaFedro()
 const preguntas=new Map(pendientes.map(p=>[p.id,p.pregunta]))
 const vueltas=r.vueltas
 const planos=g.guias.slice(5).map((r,j)=>{
  const intro=fichas[5+j], [de,a,retorno]=vueltas[j]
  historia.enlaces.push({id:'v'+j,de:'p'+de,a:'p'+a,titulo:r.nombre,texto:intro.lectura,pregunta:r.pregunta,refs:intro.refs,retorno,circuito:j+1})
  const nodos=r.pasos.slice(0,-1).map(id=>{
   const p=g.nodes.get(id).props
   return {id,titulo:p.nombre,sub:p.griego,refs:[p.parrafo],texto:p.ficha,pregunta:preguntas.get(p.pregunta)}
  })
  const enlaces=r.tramos.map((id,i)=>{
   const e=g.edges.get(id),p=e.props
   const refs=[...new Set(Array.from(p.referencia.matchAll(/§+([\d y,–]+)/g),m=>m[1].match(/\d+/g)).flat().map(Number))]
   return {id,de:e.from,a:e.to,titulo:p.nombre,sub:p.estado==='Texto'?'Apoyo textual':p.estado,referencia:p.referencia,refs,texto:p.ficha,pregunta:preguntas.get(p.pregunta),retorno:i===r.tramos.length-1?retorno:null,circuito:j+1}
  })
  return {titulo:r.nombre,escena:intro.escena,pregunta:r.pregunta,nodos,enlaces}
 })
 return [{...historia,titulo:'El paseo de un vistazo',escena:'Seguí las nueve escenas. Elegí una flecha de color para descubrir qué cambia al volver.',pregunta:'¿Cómo llega Fedro a juzgar por sí mismo?'},...planos]
}


function abrirPlanoFedro(el,data,fuente,esc,mem,signal,irAEpisodio){
 if(signal?.aborted||el.querySelector('.mapa26'))return
 const planos=r?planosFedro(redFedro(),fichasFedro,data.pilot.horizontes_abiertos):planoDeParadas()
 const dlg=document.createElement('dialog')
 dlg.className='mapa26'
 dlg.setAttribute('aria-label','Diagrama del paseo '+paseo.titulo)
 const oscuro=(getComputedStyle(el).color.match(/\d+/g)||[]).slice(0,3).reduce((a,v)=>a+Number(v),0)>425
 if(oscuro)dlg.classList.add('m26noche')
 const $=sel=>dlg.querySelector(sel)
 const colores=oscuro?['#92a6ae','#7ddcc2','#ffbc80','#acb8ff','#f49fbb']:['#73868a','#0b7467','#a65118','#56569d','#9d355d']
 const accion=(k,t)=>'<button type="button" data-mapa="'+k+'">'+esc(t)+'</button>'
 dlg.innerHTML=`<style>
 .ci26 dialog.mapa26{--fondo:#fbfaf6;--tinta:#202d30;--suave:#55666a;--borde:#d4d9d6;--mar:#0e685e;--base:#f1f1e9;background:var(--fondo);color:var(--tinta);width:min(1470px,96vw);height:min(980px,95dvh);max-height:97dvh;max-width:99vw;border:1px solid var(--borde);border-radius:16px;padding:0;margin:auto;overflow:auto;overscroll-behavior:contain;font:15px/1.5 system-ui,sans-serif;box-shadow:0 18px 80px #0004;container:mapa / inline-size}
 .ci26 dialog.mapa26.m26noche{--fondo:#172329;--base:#203138;--tinta:#f1f2ec;--suave:#bdcacc;--borde:#405257;--mar:#91e2cd}
 .ci26 .mapa26::backdrop{background:#121e26aa}
 .mapa26 *{box-sizing:border-box}
 .mapa26 .mbarra{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
 .mapa26 .mcab{position:sticky;top:0;background:var(--fondo);padding:12px 18px;border-bottom:1px solid var(--borde);z-index:2}
 .mapa26 .mcab strong{font:bold 22px Georgia,serif;margin-right:auto}
 .ci26 .mapa26 button,.ci26 .mapa26 select{color:inherit;background:var(--fondo);font:inherit;font-size:14px;line-height:1.3;border:1px solid var(--borde);border-radius:7px;margin:0;padding:8px 11px;min-height:36px;min-width:0;max-width:100%;width:auto;box-shadow:none}
 .ci26 .mapa26 button:hover,.ci26 .mapa26 button[aria-pressed=true]{background:var(--mar);color:var(--fondo)}
 .ci26 .mapa26 button[data-p]{border-color:var(--tono);color:var(--tono);font-weight:600}
 .ci26 .mapa26 button[data-p]:is(:hover,[aria-pressed=true]){background:var(--tono);color:var(--fondo)}
 .mapa26 .marea{padding:14px 18px}
 .mapa26 .mmodos{margin-bottom:12px}
 .mapa26 .mcols{display:grid;grid-template-columns:minmax(0,1fr) clamp(310px,27%,390px);gap:18px}
 .mapa26 .mvisor{min-width:0}
 .mapa26 .mfig{position:relative;border-radius:12px;background-color:var(--base);background-image:radial-gradient(var(--borde) .8px,transparent .9px);background-size:17px 17px;overflow:auto;overscroll-behavior:contain}
 .mapa26 .mfig svg{width:100%;height:auto;display:block;user-select:none;min-width:730px;max-width:none}
 .mapa26 .mfig [data-n]{cursor:grab;touch-action:none}
 .mapa26 .mfig [data-n]:active{cursor:grabbing}
 .mapa26 .mfig [data-a]{cursor:pointer}
 .mapa26 .mfig [role=button]:focus{outline:none}
 .mapa26 .mfig [role=button]:is(:focus-visible,:hover) .marco26{stroke-width:3.5}
 .mapa26 .mfig [data-a]:is(:hover,:focus-visible) .linea26{stroke-width:5}
 .mapa26 .mpie{margin-top:9px;color:var(--suave);font-size:13px}
 .mapa26 .mpie span{margin-right:auto}
 .mapa26 .mficha{border-left:1px solid var(--borde);padding:0 0 0 18px;min-width:0}
 .mapa26 .mficha select{flex:1}
 .mapa26 .mficha h3{font:bold 25px/1.17 Georgia,serif;margin:8px 0;color:var(--tinta)}
 .mapa26 .mficha p{margin:12px 0}
 .mapa26 .mficha .msub{font:19px Georgia,serif;color:var(--mar)}
 .mapa26 .mficha small,.mapa26 .mpreg small{display:block;color:var(--suave);font-size:12px;font-weight:650;letter-spacing:.055em;text-transform:uppercase;margin-top:15px}
 .mapa26 .mcita{border-left:3px solid var(--mar);padding:5px 0 5px 13px;color:var(--mar);font:19px/1.34 Georgia,serif}
 .mapa26 .mpreg{margin-bottom:12px;color:var(--suave)}
 .mapa26 .mpreg small{margin:0 0 4px}
 .mapa26 .mfuentes details{margin:8px 0;padding:12px}
 .mapa26 .mfuentes summary{font-weight:600}
 .mapa26 .mfuentes .lectura26b{font-family:Georgia,serif}
 @container mapa (min-width:1091px){
 .mapa26 .mfig svg{max-width:max(730px,calc(146dvh - 360px));margin:auto}
 }
 @container mapa (max-width:1090px){
 .mapa26 .mcols{grid-template-columns:1fr;gap:12px}
 .mapa26 .mficha{border:0;padding:0}
 .mapa26 .mfig{max-height:52dvh}
 .mapa26 .mfig svg{min-width:660px;max-width:820px;margin:auto}
 }
 @container mapa (max-width:620px){
 .mapa26 .marea,.mapa26 .mcab{padding:9px}
 .mapa26 .mcab strong{font-size:18px}
 .ci26 .mapa26 button[data-p]{font-size:13px;padding:6px 8px}
 .mapa26 .mfig svg{min-width:0;max-width:425px}
 .mapa26 .mfig{max-height:43dvh}
 .mapa26 .mpie span{display:none}
 .mapa26 .mmodos{max-height:98px;overflow:auto}
 }
 </style>
 <div class="mbarra mcab"><strong>${esc(paseo.titulo)}</strong>${accion('salir','Cerrar ×')}</div>
 <div class="marea">
 <div class="mbarra mmodos" role="group" aria-label="Escenas y circuitos">${planos.map((p,i)=>'<button type="button" style="--tono:'+(i?colores[i]:'var(--mar)')+'" data-p="'+i+'">'+(i?i+' · '+esc(p.titulo):'El paseo')+'</button>').join('')}</div>
 <div class="mcols"><div class="mvisor">
 <div class="mpreg"></div>
 <div class="mfig"></div>
 <div class="mbarra mpie"><span>Elegí una escena o una flecha. Podés arrastrar los nodos.</span>${accion('reset','Restablecer')}${accion('svg','Guardar SVG')}</div>
 </div>
 <div class="mficha"><div class="mbarra">${accion('ant','←')}<select aria-label="Elegir una ficha"></select>${accion('sig','→')}</div><div class="minfo" aria-live="polite"></div></div></div>
 <div class="mfuentes"></div></div>`
 el.querySelector('.ci26').append(dlg)
 const fig=$('.mfig'),menu=$('select')
 $('[data-mapa=ant]').ariaLabel='Ficha anterior'
 $('[data-mapa=sig]').ariaLabel='Ficha siguiente'
 let idx=mem.idx||0,p,lista,puntos,clave,alto,ancho,mini,arrastre,svg
 const dos=n=>String(n).padStart(2,'0')
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 const titulo=k=>p.nodos.find(n=>n.id===k).titulo
 function inicio(j,reiniciar=false){
  idx=mem.idx=j;p=planos[j];mini=dlg.clientWidth<=620
  arrastre=null
  clave=(mini?'m':'a')+j
  const cant=p.nodos.length
  ancho=mini?380:910;alto=mini?cant*136+28:j?480:r?590:Math.ceil(cant/3)*160+40
  const lugares=!r?Array.from({length:cant},(_,k)=>{
    const fila=Math.floor(k/3),col=fila%2?2-k%3:k%3
    return [174+284*col,100+160*fila]
  }):j===0?[[174,100],[458,100],[742,100],[742,260],[458,260],[174,260],[174,420],[458,420],[742,420]]:
   cant===2?[[245,240],[665,240]]:cant===4?[[229,112],[681,112],[681,365],[229,365]]:
   [[165,112],[455,112],[745,112],[745,365],[455,365],[165,365]]
  if(reiniciar||!mem[clave])mem[clave]=Object.fromEntries(p.nodos.map((n,k)=>[n.id,mini?[172,82+k*136]:lugares[k]]))
  puntos=mem[clave]
  lista=p.nodos.flatMap((n,k)=>[n,p.enlaces[k]]).filter(Boolean).concat(p.enlaces.slice(cant))
  menu.innerHTML=lista.map(o=>'<option value="'+o.id+'">'+esc((o.de?'→ ':'')+o.titulo)+'</option>').join('')
  dlg.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.p===j)))
  $('.mpreg').innerHTML='<small>'+(j?'Circuito '+j+' · '+esc(p.pregunta):r?'El paseo de un vistazo · Hipótesis de formación':'Paradas del paseo')+'</small>'+esc(p.escena)
  const defs=colores.map((color,i)=>'<marker id="mflecha'+i+'" markerWidth="11" markerHeight="11" refX="10" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path fill="'+color+'" d="M0 0L11 5L0 10L2 5Z"/></marker>').join('')
  const arcos=p.enlaces.map(e=>'<g role="button" tabindex="0" aria-label="'+esc(e.titulo)+'" data-a="'+e.id+'"><title>'+esc(e.titulo)+'</title><path class="linea26" fill="none"/><path fill="none" stroke="transparent" stroke-width="23"/><g class="meta26"></g></g>').join('')
  const nodos=p.nodos.map((n,k)=>`<g data-n="${n.id}" role="button" tabindex="0" aria-label="${esc(n.titulo)}"><rect class="marco26" x="-111" y="-46" width="222" height="92" rx="11"/><text text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" y="-23" font-weight="600">${dos(k+1)}${j?'':'   ·   §'+n.refs[0]}</text><text y="5" text-anchor="middle" font-family="Georgia,serif" font-size="19" font-weight="bold">${esc(n.titulo)}</text><text y="29" text-anchor="middle" font-family="Georgia,serif" font-size="16">${esc(n.sub)}</text></g>`).join('')
  fig.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${esc(p.titulo)}" viewBox="0 0 ${ancho} ${alto}"><defs>${defs}</defs>${arcos}${nodos}</svg>`
  svg=fig.querySelector('svg')
  fig.scrollTop=0;fig.scrollLeft=0
  elegir(reiniciar?p.nodos[0].id:mem['sel'+j]||p.nodos[0].id)
 }
 const tono=k=>getComputedStyle(dlg).getPropertyValue('--'+k).trim()
 function extremo(a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(Math.abs(dx)/114,Math.abs(dy)/49,.0001)
  return [a[0]+dx/t,a[1]+dy/t]
 }
 function linea(e){
  const a=puntos[e.de],b=puntos[e.a],[x,y]=a,[u,v]=b
  if(e.retorno){
   if(mini){
    const r=!idx&&e.circuito===4?21:(!idx&&e.circuito===2?355:332)
    const y1=y,y2=v
    return 'M'+extremo(a,[r,y1])+' H'+r+' V'+y2+' L'+extremo(b,[r,y2])
   }
   if(!idx&&e.circuito===4)return 'M'+extremo(a,[x,559])+' V539 Q'+x+' 559 '+(x-20)+' 559 H49 Q29 559 29 539 V'+(v+20)+' Q29 '+v+' 49 '+v+' L'+extremo(b,[29,v])
   if(!idx||p.nodos.length===2){
    const h=idx?410:[0,23,180,503][e.circuito]
    const dx=Math.sign(u-x)*Math.min(19,Math.abs(u-x)/2)
    return 'M'+extremo(a,[x,h])+' V'+(h+Math.sign(y-h)*18)+' Q'+x+' '+h+' '+(x+dx)+' '+h+' H'+(u-dx)+' Q'+u+' '+h+' '+u+' '+(h+Math.sign(v-h)*18)+' L'+extremo(b,[u,h])
   }
  }
  if(!mini&&e.id==='a2'&&Math.abs(x-u)<115&&y<v-100)return 'M'+[x+63,y+49]+' L'+[u+63,v-49]
  return 'M'+extremo(a,b)+' L'+extremo(b,a)
 }
 function dibujar(){
  const papel=tono('fondo'),mar=idx?colores[idx]:tono('mar'),tinta=tono('tinta'),sel=menu.value
  p.nodos.forEach(n=>{
   const t=$('[data-n="'+n.id+'"]'),foco=n.id===sel,rect=t.firstElementChild
   t.setAttribute('transform','translate('+puntos[n.id]+')')
   t.setAttribute('aria-pressed',String(foco))
   t.setAttribute('fill',foco?papel:tinta)
   rect.setAttribute('stroke',foco?mar:colores[idx])
   rect.setAttribute('fill',foco?mar:papel)
   rect.setAttribute('stroke-width',foco?3:1.5)
  })
  p.enlaces.forEach((e,i)=>{
   const t=$('[data-a="'+e.id+'"]'),foco=e.id===sel,c=e.circuito||0,color=colores[c],d=linea(e)
   t.setAttribute('aria-pressed',String(foco))
   const [,trazo,hit,meta]=t.children
   trazo.setAttribute('d',d);hit.setAttribute('d',d)
   trazo.setAttribute('stroke',color);trazo.setAttribute('stroke-linejoin','round')
   trazo.setAttribute('stroke-width',foco?5:e.retorno?3.2:2.3)
   trazo.setAttribute('marker-end','url(#mflecha'+c+')')
   const m=trazo.getPointAtLength(trazo.getTotalLength()/2)
   let x=m.x,y=m.y,txt=''
   if(e.retorno&&!mini){
    txt=(idx?'↺ ':c+' · ')+e.retorno
    if(!idx&&c===4){x=410;y=559}
    if(idx&&p.nodos.length>2)txt='↺'
   }
   if(mini&&e.retorno)txt=idx?'↺':String(c)
   if(idx&&!e.retorno)txt=String(i+1)
   const w=txt.length>2?162:txt?28:16,h=txt?28:16
   meta.setAttribute('transform','translate('+clamp(x,w/2+2,ancho-w/2-2)+' '+clamp(y,h/2+2,alto-h/2-2)+')')
   meta.innerHTML=`<rect class="marco26" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${h/2}" fill="${foco||e.retorno?color:papel}" stroke="${color}" stroke-width="2"/>`+(txt?`<text y="5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="600" fill="${foco||e.retorno?papel:color}">${esc(txt)}</text>`:'')
  })
 }
 function elegir(id){
  const o=lista.find(n=>n.id===id)
  menu.value=mem['sel'+idx]=id
  dibujar()
  const nombre=o.de?titulo(o.de)+' → '+titulo(o.a):o.sub
  const tipo=o.de?(idx?o.sub:o.retorno?'Vuelta '+o.circuito+' · Lectura nuestra':'Entre escenas'):idx?'Concepto':(r?'Escena ':'Parada ')+(p.nodos.indexOf(o)+1)
  const extra=!idx&&o.retorno?accion('abrir','Explorar este circuito ↗'):idx?accion('volver','← Ver la vuelta en el paseo'):''
  $('.minfo').innerHTML=`<small>${esc(tipo)}</small><h3>${esc(o.titulo)}</h3><div class="msub">${esc(nombre)}</div><p>${esc(o.texto)}</p><p class="mcita">${esc(o.pregunta)}</p><div class="mbarra">${extra}${!idx&&!o.de?accion('escena','Ir a la escena →'):''}${accion('leer','Leer en paralelo ↓')}</div><small>${esc(o.referencia||'EN I · '+o.refs.map(n=>'§'+n).join(' · '))}</small>`
  $('.mfuentes').innerHTML=o.refs.map(fuente).join('')+accion('arriba','↑ Volver al diagrama')
 }
 function seleccionar(t){
  const id=t.dataset.n||t.dataset.a
  if(id)elegir(id)
 }
 function coordenadas(e){
  const m=svg.getScreenCTM().inverse()
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(m)
 }
 function mover(id,x,y){
  const a=clamp(x,mini?147:155,ancho-(mini?184:120)),b=clamp(y,mini?56:76,alto-(mini?56:90))
  if(Object.keys(puntos).some(k=>k!==id&&Math.abs(puntos[k][0]-a)<232&&Math.abs(puntos[k][1]-b)<103))return
  puntos[id]=[a,b];dibujar()
 }
 let desplazado=false
 fig.onpointerdown=e=>{
  desplazado=false
  const n=e.target.closest('[data-n]')
  if(!n||e.button!==0||!e.isPrimary)return
  const id=n.dataset.n,m=coordenadas(e)
  arrastre={id,x0:e.clientX,y0:e.clientY,ptr:e.pointerId,x:m.x-puntos[id][0],y:m.y-puntos[id][1]}
  n.setPointerCapture(e.pointerId)
 }
 fig.onpointermove=e=>{
  if(!arrastre||e.pointerId!==arrastre.ptr)return
  if(Math.hypot(e.clientX-arrastre.x0,e.clientY-arrastre.y0)>4)desplazado=true
  const m=coordenadas(e)
  mover(arrastre.id,m.x-arrastre.x,m.y-arrastre.y)
 }
 fig.onlostpointercapture=fig.onpointercancel=fig.onpointerup=()=>{arrastre=null}
 fig.onkeydown=e=>{
  const t=e.target.closest('[data-n],[data-a]')
  if(!t)return
  if(e.key==='Enter'||e.key===' '){e.preventDefault();seleccionar(t);return}
  const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(t.dataset.n&&v){
   e.preventDefault()
   const [x,y]=puntos[t.dataset.n]
   mover(t.dataset.n,x+v[0]*8,y+v[1]*8)
  }
 }
 function guardar(){
  const copia=svg.cloneNode(true)
  copia.setAttribute('width',ancho);copia.setAttribute('height',alto)
  copia.insertAdjacentHTML('afterbegin','<title>'+esc(paseo.titulo)+' · '+esc(p.titulo)+'</title><rect width="100%" height="100%" fill="'+tono('base')+'"/>')
  copia.querySelectorAll('[role=button]').forEach(n=>{for(const k of ['role','tabindex','aria-pressed'])n.removeAttribute(k)})
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copia)],{type:'image/svg+xml;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download=paseo.id+'-'+(idx?'circuito-'+idx:'paseo')+'.svg'
  dlg.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 function ubicar(){
  const t=$('[data-n="'+menu.value+'"]')||$('[data-a="'+menu.value+'"] .meta26')
  const a=t.getBoundingClientRect(),b=fig.getBoundingClientRect()
  if(a.top<b.top||a.bottom>b.bottom)fig.scrollTop+=a.top-b.top+(a.height-b.height)/2
  if(a.left<b.left||a.right>b.right)fig.scrollLeft+=a.left-b.left+(a.width-b.width)/2
 }
 menu.onchange=()=>{elegir(menu.value);ubicar()}
 dlg.onclick=e=>{
  const t=e.target.closest('[data-n],[data-a],[data-mapa],[data-p]')
  if(!t)return
  if(t.dataset.p!=null){inicio(+t.dataset.p);ubicar();return}
  const k=t.dataset.mapa
  if(!k){seleccionar(t);if(mini&&(!t.dataset.n||!desplazado))dlg.scrollTop+=$('.mficha').getBoundingClientRect().top-dlg.getBoundingClientRect().top-dlg.clientHeight*.48;return}
  if(k==='salir')return cerrar()
  if(k==='escena'&&!idx&&/^p[0-9]+$/.test(menu.value)){
   const escenaId=menu.value
   cerrar();irAEpisodio(escenaId);return
  }
  if(k==='reset')return inicio(idx,true)
  if(k==='svg')return guardar()
  if(k==='ant'||k==='sig'){elegir(lista[(menu.selectedIndex+lista.length+(k==='sig'?1:-1))%lista.length].id);ubicar()}
  if(k==='abrir'||k==='volver'){
   if(k==='volver'){mem.sel0='v'+(idx-1);inicio(0)}else inicio(lista[menu.selectedIndex].circuito)
   dlg.scrollTop=0;ubicar();menu.focus({preventScroll:true})
  }
  if(k==='leer'){
   const d=$('.mfuentes details');d.open=true;d.scrollIntoView({block:'start'});dlg.scrollTop-=$('.mcab').offsetHeight
  }
  if(k==='arriba')dlg.scrollTop=0
 }
 const observer=new ResizeObserver(()=>{if(dlg.open&&mini!==(dlg.clientWidth<=620)){inicio(idx);ubicar()}})
 function cerrar(){
  observer.disconnect();signal?.removeEventListener('abort',cerrar)
  dlg.close();dlg.remove()
 }
 signal?.addEventListener('abort',cerrar,{once:true})
 dlg.oncancel=e=>{e.preventDefault();cerrar()}
 dlg.showModal();inicio(idx);ubicar();observer.observe(dlg)
}

// M2.6g · Consultas IA
// Decisiones editoriales del piloto. Cada grupo recupera una pregunta ya trabajada.
function contextoFedro(parrafos){
 const v=vueltaFedro
 let texto=[
 'Sos un interlocutor filosófico de Ágora. Conversá en castellano con quien acaba de recorrer «'+paseo.titulo+'». Respondé a su pregunta libre, con precisión y de manera accesible. Podés discutir críticamente la hipótesis. No tomes otro examen. Si hacés una pregunta, dejá lugar para que el lector responda.',
 'Separá pasaje, interpretación y conjetura. Citá por § solo los textos adjuntos y distinguí las paráfrasis. Para otros libros señalá los límites de lo que podés verificar. No inventes palabras griegas ni citas. No presentes como tesis de Aristóteles la lectura de ἀλήθεια como desocultamiento ni nuestro itinerario de formación.',

 'Caso creado por el equipo. Las fichas describen una ficción y preguntas de lectura. Las alternativas no indican qué escogió el lector.',
 ...(r?[...historiaFedro().nodos.map(n=>n.titulo+' · '+n.texto),
 'En el episodio del pan exploramos alternativas. Para continuar suponemos que deja el último trozo. §13 habla de amigos y verdad. El traslado al maestro es nuestro.',
 r.hipotesis.pregunta+' '+r.hipotesis.limite,
 'Hipótesis abierta del proyecto. '+v.texto,...v.cambios,v.limite,
 'Exploramos las relaciones entre λόγος, ἀρετή y ἐνέργεια. El ejercicio podría revelar nuevas posibilidades de acción. El entusiasmo de Fedro solo sugiere un horizonte de semejanza con lo divino.',
 ]:paseo.repaso.map(g=>g.tema+' · '+g.escena)),
 'Ética nicomáquea, Libro I. Traducción del proyecto con glosas griegas.'
 ].join('\n')
 texto=texto.slice(0,9000)
 const incluidos=[]
 for(const n of new Set([...paradas.map(p=>p.parrafo),...(r?[13,33,27]:paseo.repaso.flatMap(g=>g.refs))])){
  const p=parrafos.get(n)
  if(!p?.es)continue
  const linea='\n§'+n+' '+p.es
  if(texto.length+linea.length<=12000){texto+=linea;incluidos.push(n)}
 }
 return {texto,incluidos}
}
function perfilesFedro(status){
 const nombres={luna:'Luna',terra:'Terra',sol:'Sol'}
 return Object.keys(nombres).flatMap(k=>['dit','openai'].flatMap(provider=>{
  const id=provider+'-'+k
  const p=status?.profiles?.find(t=>t?.id===id&&t.provider===provider)
  return p?[{id,nombre:nombres[k]+' · '+(provider==='dit'?'DIT':'OpenAI'),modelo:p.model}]:[]
 }))
}
function consultaFedro(s,prompt,requestId){
 if(s.paso!==3||!s.perfiles.some(p=>p.id===s.perfil)||s.turnos.length>=3||s.fin||!prompt.trim())throw Error('Revisá el repaso, el perfil y los turnos disponibles.')
 const anterior=s.turnos.at(-1)
 return {requestId,profile:s.perfil,role:'maestro',length:'media',format:'texto',context:s.contexto.texto,prompt:prompt.trim(),...(anterior?{previousId:anterior.id}:{})}
}


function estadoConsultaFedro(data){
 return {paso:0,eleccion:null,turnos:[],preguntas:repasoFedro.map(g=>g.fichas[Math.floor(Math.random()*g.fichas.length)]),contexto:contextoFedro(data.check.paragraphs),perfiles:[],perfil:'',borrador:'',error:'',fin:'',cupo:null,pendiente:null,ocupado:false}
}
function abrirConsultaFedro(el,data,fuente,esc,s,signal,actualizarCupo){
 if(signal?.aborted||el.querySelector('.fedroIA'))return
 const d=document.createElement('dialog')
 d.className='fedroIA'
 d.setAttribute('aria-labelledby','ia-titulo')
 const $=k=>d.querySelector(k)
 const boton=(k,t,principal=false)=>'<button type="button" data-ia="'+k+'"'+(principal?' class="ia-principal"':'')+'>'+esc(t)+'</button>'
 if((getComputedStyle(el).color.match(/\d+/g)||[]).slice(0,3).reduce((a,b)=>a+Number(b),0)>425)d.classList.add('ia-noche')
 d.innerHTML=`<style>
 .ci26 dialog.fedroIA{--pap:#fcfaf6;--tin:#203031;--mut:#556862;--ver:#10685d;--b:#cdd8d3;--agua:#e7f1eb;--err:#943815;max-width:96vw;width:790px;max-height:92dvh;padding:0;margin:auto;overflow:auto;overscroll-behavior:contain;background:var(--pap);color:var(--tin);border-radius:16px;border:1px solid var(--b);font:16px/1.53 system-ui,sans-serif;box-shadow:0 14px 60px #0004}
 .ci26 dialog.fedroIA.ia-noche{--pap:#172329;--tin:#f5f3eb;--mut:#c2cfc9;--ver:#8cdecd;--b:#405358;--agua:#243c3b;--err:#ffb788}
 .ci26 .fedroIA::backdrop{background:#14222caa}
 .fedroIA *{box-sizing:border-box}
 .fedroIA .ia-bar{display:flex;flex-wrap:wrap;align-items:center;gap:9px}
 .fedroIA .ia-top{position:sticky;top:0;padding:14px 20px;background:var(--pap);border-bottom:1px solid var(--b);z-index:2}
 .fedroIA .ia-top div{margin-right:auto}
 .fedroIA .ia-top h2{font:bold 24px Georgia,serif;color:inherit;margin:0}
 .fedroIA .ia-body{padding:18px clamp(14px,3vw,30px) 24px}
 .fedroIA .ia-body h3{font:bold 23px/1.26 Georgia,serif;color:inherit;margin:10px 0 16px}
 .fedroIA .ia-body p{margin:9px 0}
 .fedroIA .ia-note,.fedroIA small{font:14px/1.48 system-ui,sans-serif;color:var(--mut)}
 .fedroIA .ia-progress{display:flex;gap:6px;margin-bottom:13px}
 .fedroIA .ia-progress i{height:5px;border-radius:4px;flex:1;background:var(--b)}
 .fedroIA .ia-progress i.ok{background:var(--ver)}
 .ci26 .fedroIA :is(button,select,textarea){border:1px solid var(--b);border-radius:9px;padding:9px 13px;min-height:40px;height:auto;white-space:normal;max-width:100%;background:var(--pap);color:inherit;font:inherit;line-height:1.4;margin:0;box-shadow:none}
 .ci26 .fedroIA button{font-size:15px;width:auto}
 .ci26 .fedroIA button.ia-principal{background:var(--ver);color:var(--pap);font-weight:600}
 .ci26 .fedroIA button:disabled{opacity:.65;cursor:default}
 .ci26 .fedroIA button:enabled:hover{border-color:var(--ver);text-decoration:underline}
 .ci26 .fedroIA button[data-op]{display:block;text-align:left;width:100%;padding:13px;margin-bottom:9px}
 .ci26 .fedroIA button[aria-pressed=true]{color:var(--ver);background:var(--agua);border-color:currentColor;opacity:1}
 .ci26 .fedroIA .ia-mal,.ci26 .fedroIA [role=alert]{color:var(--err)}
 .fedroIA .ia-bien{color:var(--ver)}
 .fedroIA .ia-mensaje{padding:13px 16px;margin:12px 0;background:var(--agua);border-radius:10px;white-space:pre-wrap;overflow-wrap:anywhere}
 .fedroIA .ia-respuesta{margin:10px 0 20px;overflow-wrap:anywhere;white-space:pre-wrap}
 .fedroIA .ia-respuesta p{white-space:normal}.fedroIA .ia-respuesta pre{white-space:pre-wrap}
 .ci26 .fedroIA textarea{white-space:pre-wrap;display:block;width:100%;min-height:90px;margin:8px 0;resize:vertical}
 .ci26 .fedroIA details{margin:14px 0;padding:12px}
 .fedroIA [data-ia=enviar]{margin-left:auto}
 </style><div class="ia-bar ia-top"><div><small>${esc(paseo.titulo)}</small><h2 id="ia-titulo">Consultas IA</h2></div>${boton('cerrar','Cerrar ×')}</div><div class="ia-body"></div>`
 el.querySelector('.ci26').append(d)
 const cuerpo=$('.ia-body')
 function cerrar(){
  signal?.removeEventListener('abort',cerrar)
  d.close();d.remove()
 }
 signal?.addEventListener('abort',cerrar,{once:true})
 d.oncancel=e=>{e.preventDefault();cerrar()}
 function repaso(){
  const f=fichasFedro[s.preguntas[s.paso]], [q,bien,...ops]=f.quiz
  const elegido=s.eleccion,acierto=elegido===bien
  cuerpo.innerHTML=`<div class="ia-progress" aria-hidden="true">${repasoFedro.map((_,i)=>'<i class="'+(i<s.paso+Number(acierto)?'ok':'')+'"></i>').join('')}</div>
   <small>Repaso · ${s.paso+1} de 3 · ${esc(repasoFedro[s.paso].tema)}</small>
   <h3 tabindex="-1">${esc(q)}</h3>
   ${ops.map(([t],i)=>'<button type="button" data-op="'+i+'" aria-pressed="'+(i===elegido)+'" '+(acierto?'disabled':'')+'>'+esc(t)+'</button>').join('')}
   <div role="status">${elegido===null?'<p class="ia-note">Acertá las tres preguntas para abrir un diálogo de tres turnos. Podés volver a intentar. El repaso no consume cupo.</p>':'<p class="'+(acierto?'ia-bien':'ia-mal')+'"><strong>'+(acierto?'Correcto. ':'Revisá tu respuesta. ')+'</strong>'+esc(ops[elegido][1])+'</p>'}</div>
   ${acierto?boton('seguir',s.paso===2?'Elegir modelo →':'Siguiente pregunta →',true):''}
   <details><summary>Volver al caso y a los pasajes</summary><p>${esc(f.escena)}</p>${f.refs.map(fuente).join('')}</details>`
  if(acierto)$('[data-ia=seguir]').focus({preventScroll:true})
  else if(elegido!==null)$('[data-op="'+elegido+'"]').focus({preventScroll:true})
  else{d.scrollTop=0;$('h3').focus({preventScroll:true})}
 }
 function chat(){
  const n=s.turnos.length,listo=n===3||!!s.fin
  const perfil=s.perfiles.find(p=>p.id===s.perfil)
  const bloqueado=s.ocupado||!perfil||s.cupo===0
  const nota=s.cupo===null?'':' · Cupo general disponible '+s.cupo
  cuerpo.innerHTML=`<small>Repaso completo · 3 de 3</small>
  <h3>${listo?'Cierre del diálogo':'Tu consulta · Turno '+(n+1)+' de 3'}</h3>
  ${!n?'<div class="ia-bar"><label for="ia-modelo">Modelo</label><select id="ia-modelo" '+(s.ocupado||!s.perfiles.length?'disabled':'')+'>'+s.perfiles.map(p=>'<option value="'+p.id+'" '+(s.perfil===p.id?'selected':'')+'>'+esc(p.nombre)+'</option>').join('')+'</select></div>':''}
  <p class="ia-note">${esc(perfil?(n?perfil.nombre+' · ':'')+perfil.modelo:'')}${nota}</p>
  ${!n?'<p class="ia-note">Elegí el modelo antes de enviar. Se mantiene durante las dos repreguntas. Cada envío usa el cupo de Ágora y puede generar cargos del proveedor.</p>':''}
  <details><summary>Qué recibe el modelo</summary><p>Tu pregunta, el historial de este diálogo, las fichas del paseo${s.contexto.incluidos.length?' y la traducción de los §§ '+s.contexto.incluidos.join(', '):''}. Las respuestas del repaso quedan en el navegador. El diálogo usa la memoria temporal del banco de bots.</p></details>
  <div class="ia-hilo">${s.turnos.map((t,i)=>'<div class="ia-mensaje"><b>Vos · '+(i+1)+'</b>\n'+esc(t.pregunta)+'</div><small>'+esc(t.nombre)+' · Respuesta de IA sin validación editorial</small><div class="ia-respuesta">'+renderLLMMarkdown(t.texto)+'</div>').join('')}</div>
  ${s.error?'<p role="alert">'+esc(s.error)+'</p>':''}
  ${s.cupo===0&&!listo?'<p role="alert">Se agotó el cupo general de esta sesión.</p>':''}
  ${s.ocupado?'<p role="status">'+(s.enviando?'Esperando la respuesta. Podés cerrar la ventana y volver dentro del paseo.':'Consultando los modelos disponibles…')+'</p>':''}
  ${listo?'<p class="ia-bien" role="status">'+esc(s.fin||'Completaste los tres turnos. ¿Qué revisarías ahora de tu primera respuesta?')+'</p>'+boton('terminar','Volver al paseo',true)+' '+boton('reiniciar','Nuevo repaso'):
    '<form><label for="ia-consulta">'+(n?'Repregunta':'¿Qué te gustaría discutir?')+'</label><textarea id="ia-consulta" maxlength="12000" '+(s.ocupado?'readonly':'')+'></textarea><div class="ia-bar"><small>Ctrl + Enter para enviar</small><button type="submit" class="ia-principal" data-ia="enviar" '+(bloqueado?'disabled':'')+'>Enviar →</button></div></form>'}
  ${!listo&&!s.ocupado&&(!perfil||s.cupo===0||s.error)?boton('actualizar','Actualizar disponibilidad')+(n?' '+boton('reiniciar','Nuevo repaso'):''):''}`
  const campo=$('textarea')
  if(campo){campo.value=s.borrador;$('[data-ia=enviar]').disabled=bloqueado||!s.borrador.trim()}
  if(n||s.enviando)d.scrollTop=d.scrollHeight
 }
 function pintar(){
  if(!d.open)return
  if(s.paso<3)repaso();else chat()
 }
 function refrescar(){
  if(!signal?.aborted)el.querySelector('.fedroIA')?.dispatchEvent(new Event('fedro-estado'))
 }
 d.addEventListener('fedro-estado',pintar)
 function cupo(r){
  if(Number.isInteger(r.remaining)){s.cupo=r.remaining;actualizarCupo?.(r.remaining)}
 }
 async function cargar(){
  if(s.ocupado||s.paso!==3)return
  s.ocupado=true;s.error='';pintar()
  try{
   const r=await fetch('/api/llm/bots',{credentials:'same-origin',cache:'no-store',signal})
   const info=await r.json()
   if(!r.ok)throw Error(info.error||'No se pudo consultar el banco de bots.')
   cupo(info)
   const perfiles=perfilesFedro(info)
   if(!perfiles.length)throw Error('No hay perfiles Luna, Terra o Sol disponibles en el banco de bots.')
   if(!perfiles.some(p=>p.id===s.perfil)){
    if(s.turnos.length)throw Error('El modelo de este hilo ya no está disponible. Actualizá la disponibilidad o iniciá un nuevo repaso.')
    s.perfil=perfiles.find(p=>p.id===info.defaultProfile)?.id||perfiles[0].id
   }
   s.perfiles=perfiles
  }catch(e){s.perfiles=[];s.error=e.message}
  finally{s.ocupado=false;refrescar()}
 }
 async function enviar(){
  const prompt=s.borrador.trim(),perfil=s.perfiles.find(p=>p.id===s.perfil)
  if(s.ocupado||!prompt||!perfil||s.cupo===0||s.paso!==3||s.turnos.length>=3||s.fin)return
  s.ocupado=s.enviando=true;s.error='';pintar()
  try{
   const coincide=s.pendiente?.prompt===prompt&&s.pendiente.profile===s.perfil
   if(!coincide)s.pendiente=consultaFedro(s,prompt,'fedro-'+Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'))
   const r=await fetch('/api/llm/bots',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},signal,body:JSON.stringify(s.pendiente)})
   const info=await r.json()
   cupo(info)
   if(!r.ok)throw Error(info.error||'El proveedor no completó la consulta.')
   if(info.requestId!==s.pendiente.requestId||info.historyTurns!==s.turnos.length||!['valid','incomplete'].includes(info.status)||typeof info.raw!=='string')throw Error('No se pudo verificar la respuesta del banco de bots.')
   s.turnos.push({id:info.requestId,pregunta:prompt,texto:info.raw,nombre:perfil.nombre})
   s.pendiente=null;s.borrador=''
   if(info.status==='incomplete')s.fin='Respuesta incompleta. El banco de bots no permite continuar este hilo.'
  }catch(e){s.error=e.message+' Se conserva tu pregunta.'}
  finally{s.ocupado=s.enviando=false;refrescar()}
 }
 d.onchange=e=>{if(e.target.id==='ia-modelo'&&!s.turnos.length&&!s.ocupado){s.perfil=e.target.value;chat()}}
 d.oninput=e=>{
  if(e.target.id!=='ia-consulta'||s.ocupado)return
  s.borrador=e.target.value
  $('[data-ia=enviar]').disabled=!s.borrador.trim()||!s.perfiles.length||s.cupo===0
 }
 d.onsubmit=e=>{e.preventDefault();enviar()}
 d.onkeydown=e=>{if(e.target.id==='ia-consulta'&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();enviar()}}
 d.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const k=b.dataset.ia
  if(k==='cerrar'||k==='terminar')return cerrar()
  if(b.hasAttribute('data-op')&&s.paso<3){s.eleccion=+b.dataset.op;pintar()}
  if(k==='seguir'&&s.paso<3&&s.eleccion===fichasFedro[s.preguntas[s.paso]].quiz[1]){
   s.eleccion=null;s.paso++
   if(s.paso===3)cargar();else pintar()
  }
  if(k==='actualizar')cargar()
  if(k==='reiniciar'&&!s.ocupado){
   if(!confirm('¿Empezar otro repaso? Se cerrará el diálogo actual. El cupo general se mantiene.'))return
   Object.assign(s,estadoConsultaFedro(data));pintar()
  }
 }
 d.showModal();pintar()
}

// M2.6h · Lectura y revisión de Fedro
function cierreFedro(vistos,revision,frases,esc){
 const primera=vistos.values().next().value
 const opcion=n=>'<blockquote>'+esc(frases[n])+'</blockquote>'
 return `<details class="balance26"><summary>Al volver a la primera escena, ¿qué cambió en tu juicio?</summary>
 <p>${primera==null?'Imaginá que solo viste volver a Fedro a la arena. ¿Qué podrías decirle?':'Esta fue la primera respuesta que exploraste.'}</p>
 ${primera==null?'':opcion(primera)}
 ${revision==null?'':('<p>Al reconsiderar el elogio exploraste esta respuesta.</p>'+opcion(revision))}
 <p>${primera!=null&&primera===revision?'Volviste a las mismas palabras. ¿Las dirías por las mismas razones?':'¿Qué sabés ahora de Fedro que entonces solo podías conjeturar? ¿Qué seguís sin saber?'}</p>
${bloques(r.cierre)}
 <button type="button" class="btn" data-cierre="tramo-1">Volver a la lucha · §45</button>
 <button type="button" class="btn" data-cierre="consultas">Consultas IA · Repaso y diálogo</button></details>`
}

}
