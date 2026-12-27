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
  ${!theme?`<h2 tabindex="-1" data-paseo-focus>¿Por dónde te gustaría empezar?</h2><div class="paseo-themes"><button type="button" data-abrir-cierre><strong>Cierre libro uno</strong><span>De obedecer a decidir · 4 paradas</span></button>${PASEO_THEMES.map(x=>`<button type="button" data-theme-id="${esc(x.id)}" ${busy?'disabled':''}><strong>${esc(x.title)}</strong><span>${esc(x.question)}</span></button>`).join('')}</div>`:`<div class="paseo-path"><strong>${esc(theme.title)}</strong><span>${history.length} ${history.length===1?'paso':'pasos'}</span><button type="button" data-restart ${busy||stale?'disabled':''}>Elegir otro tema</button></div>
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
  if(event.target.closest('[data-abrir-cierre]')&&data&&!busy){cierreUno(el,data,render,controlesTamanoLector,abort.signal,n=>{cap.remaining=n;if(mode==='generate'&&!canGenerate(cap))mode=defaultPaseoMode(cap)});return;}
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
 Promise.all([fetchLabJSON('/lab/n1u1935e-nucleos-semanticos.json',abort.signal),loadLabCorpus(abort.signal),Promise.all(['n1u5-fichas-explicativas.json','n1u6-puentes-explicativos.json','n1u7-fichas-red-piloto.json'].map(file=>fetchLabJSON('/lab/'+file,abort.signal))).catch(()=>null),fetchLabJSON('/lab/n1u3-relaciones-proemio.json',abort.signal).catch(()=>null)]).then(async([pilot,{lectura,book},sheetFiles,proemioRelations])=>{
  if(disposed)return;const graph=buildTagTrees(lectura),subs=new Set((lectura.tags?.unidades||[]).flatMap(u=>(u.subunidades||[]).map(s=>`${u.id}/${s.id}`)));const check=inspectNuclei(pilot,graph,book,subs);
  const contractIssues=[...inspectSemanticContract(pilot),...inspectHorizons(pilot),...inspectProposedSenses(pilot,graph).filter(s=>s.estado!=='propuesto')];
  const candidate={pilot,check,lectura,sheetFiles,proemioRelations,options:{revision:lectura.revision,textHash:lectura.sha256_texto,contractIssues,graphIssues:graph.issues,transitionNotes:TRANSITION_NOTES}};
  if(check.issues.length||contractIssues.length||graph.issues.length)throw Error('Hay incidencias de integridad del corpus. Paseos no está disponible.');
  const hashError=semanticHashStatus(candidate);if(hashError)throw Error(hashError);
  for(const t of PASEO_THEMES)startPaseo(candidate,t.id);
  // No se genera contenido al abrir. Consultar el cupo no consume crédito.
  try{const status=await fetchLabJSON('/api/llm/session',abort.signal);cap=paseoCapabilities(status);mode=defaultPaseoMode(cap);try{await passport.refresh();}catch{/* Servidor anterior o pasaporte no disponible. */}}catch{/* Sin confirmación de capacidades, solo lectura editorial. */}
  if(disposed)return;data=candidate;loading=false;render();
 }).catch(e=>{if(!disposed){data=null;loading=false;error=e.message;render();}});
 return {el,destroy(){disposed=true;manualAccess.destroy();passport.destroy();graphHandle?.destroy();graphHandle=null;abort.abort();el.removeEventListener('click',choose);el.removeEventListener('submit',submit);el.removeEventListener('input',input);el.removeEventListener('change',change);document.removeEventListener('agora:reader-font-change',font);}};
}

// M2.6d · Cierre libro uno · El caso de Fedro es una ficción pedagógica.
function cierreUno(el,data,volver,herramientas=controlesTamanoLector,signal,actualizarCupo){
 const sesionFedro=estadoConsultaFedro(data)
 const mini=estadoFedro(),estadoPlano={}
 const pasos=[
 ['¿Qué vimos hacer al niño?',45,
 'Un muchacho más fuerte derribó ayer a Fedro. Hoy, al verlo acercarse, Fedro da un paso atrás. Otro niño, que ya ha luchado dos veces, se adelanta para ocupar su lugar. Su maestro lo llama. «Es tu turno. Vuelve y deja descansar a tu compañero». Fedro vuelve a la arena y lucha hasta que el maestro da por terminado el ejercicio.',
 ['«Fedro, ya eres valiente».','«Has vuelto a luchar y has dado descanso a tu compañero».','«Has hecho bien en escucharme».'],
 ['Atribuís a Fedro una virtud. ¿Sabemos si volvió por lo noble de la acción, por vergüenza ante los demás o por temor a desagradar al maestro? ¿Qué habría que observar en otras ocasiones?',
 'Señalás lo que hizo y el bien que de ello resultó para otro. ¿Sabemos ya si Fedro volvió para que su compañero pudiera descansar? El efecto de su acción nos invita a preguntar por su motivo.',
 'Reconocés su disposición a escuchar en esta ocasión. ¿A qué prestó atención Fedro? Pudo oír que era su turno. Pudo advertir, además, el cansancio de su compañero. ¿Qué aprendería en cada caso?'],
 'En §45 el elogio (ἔπαινος) corresponde a la virtud y el encomio (ἐγκώμιον) a las obras. Aquí ἔργον es «obra». En §25 es «función propia». Con «nos dispone a hacer lo noble» (πρακτικοὶ τῶν καλῶν) expresamos lo que la virtud nos permite hacer. En la Retórica, σημεῖον es «signo» y ἕξις, «disposición». Una frase de reconocimiento puede señalar una obra sin constituir por sí sola un encomio.'],
 ['¿Qué queda cuando nadie actúa?',32],
 ['¿Qué ocurre con el deseo?',51],
 ['Decidir por lo noble mismo',52]]
 const nodos={
 obra:['Obra · ἔργον',45,'Vimos a Fedro volver a la arena. ¿Qué revela su obra acerca de su carácter?','elogio ejercicio decidir'],
 elogio:['Elogio · ἔπαινος',44,'¿Qué referencia emplea quien elogia? ¿Qué aprenderá Fedro a valorar?','obra virtud deseo verdad'],
 decidir:['Decisión · προαίρεσις',50,'Una decisión puede encontrar resistencia. ¿Qué media entre decidir y obrar?','deseo ejercicio virtud'],
 ejercicio:['Actividad · ἐνέργεια',32,'Al guardar la parte del compañero, Fedro advierte quién recoge siempre los objetos. El ejercicio puede descubrir un bien mayor. ¿Qué tuvo que advertir para poder explicarlo?','obra disposicion virtud razon felicidad'],
 disposicion:['Disposición · ἕξις',32,'¿Qué conserva el maestro al dormir? Una disposición adquirida puede hacer posible el ejercicio excelente. Que el ejercicio vuelva a consolidarla es una hipótesis nuestra.','ejercicio virtud decidir'],
 virtud:['Virtud · ἀρετή',52,'La virtud es excelencia. ¿Qué le permite a Fedro pasar del cuidado de su apetito a la justicia en el reparto de las tareas?','ejercicio razon alma felicidad'],
 alma:['Alma · ψυχή',47,'La formación humana lleva al político a estudiar el alma.','naturaleza irracional razon virtud'],
 irracional:['Lo irracional · ἄλογον',51,'La distinción es funcional. Lo vegetativo y lo desiderativo participan de manera distinta.','alma vegetal deseo'],
 vegetal:['Lo vegetativo',51,'No participa de la razón.','irracional naturaleza'],
 deseo:['Lo desiderativo · ὀρεκτικόν',51,'Dentro de lo irracional, lo desiderativo puede escuchar a la razón y concordar con ella.','irracional razon decidir'],
 razon:['Lo que tiene λόγος',26,'Una parte posee razón y piensa. Otra puede escucharla. ¿Cómo enriquece Fedro su juicio al distinguir la distribución del pan de la del trabajo?','alma deseo recta virtud ejercicio verdad'],
 recta:['Recta razón · ὀρθὸς λόγος',51,'Pregunta nuestra para más adelante. ¿Cómo se aprende a concordar con la recta razón? La expresión no aparece aquí.','razon virtud'],
 naturaleza:['Naturaleza · φύσις',36,'Hipótesis nuestra. ¿Qué receptividad natural presupone la educación del deseo?','alma deseo divino'],
 felicidad:['Felicidad · εὐδαιμονία',27,'El argumento de la función conduce al ejercicio excelente en una vida entera.','ejercicio virtud divino'],
 verdad:['Honrar la verdad · ἀλήθεια',13,'Aristóteles habla de amigos. Trasladamos la pregunta a la palestra. ¿Qué descubre Fedro cuando examina también sus propias razones?','razon elogio decidir divino'],
 divino:['Lo divino · τὸ θεῖον',45,'El principio y la causa de los bienes se consideran dignos de honor y divinos. ¿Cómo ilumina esto la vida humana?','felicidad naturaleza verdad']}
 const fuente=p=>{const t=data.check.paragraphs.get(p);return '<details><summary>Leer EN I.'+t.chapter+' · §'+p+'</summary><div class="lectura26b"><p lang="es">'+esc(t.es)+'</p><p lang="grc">'+esc(t.gr)+'</p></div></details>'}
 let i=-1,camino=['obra'],respuestas={}
 const vistos=new Set()
 const btn=(k,t)=>'<button type="button" class="btn" data-cierre="'+k+'">'+esc(t)+'</button>'
 function grafo(){
 const k=camino.at(-1),[nombre,p,t,vecinos]=nodos[k]
 return '<small>'+camino.map(v=>esc(nodos[v][0])).join(' → ')+'</small><h3>'+nombre+'</h3>'+t+fuente(p)+'<div class="ramas">'+vecinos.split(' ').map(v=>btn('ir-'+v,'↳ '+nodos[v][0])).join('')+'</div>'+(camino.length>1?btn('atras','← Volver un nodo')+btn('raiz','Reiniciar grafo'):'')
 }
 const intro=()=>`
 <p>En cada parada probá distintas respuestas. Podés cambiar de parecer y volver sobre lo que exploraste. Las escenas son nuestras. Los pasajes se abren en paralelo y las preguntas filosóficas quedan abiertas. El repaso con aciertos solo se pide para dialogar con la IA.</p>
 <section><small>Una escena imaginada en la palestra griega</small>
 <h2 data-episodio="escucha">El problema</h2>
 <p>A Fedro (Φαῖδρος) le gusta ver luchar a los mayores. Imita sus movimientos en la arena. Pero en las mañanas frías le cuesta dejar el manto. Cuando tiene hambre, procura abreviar el ejercicio para ir a comer. Y cuando la lucha se vuelve áspera, suele ceder su turno a otro.</p>
 <p>Su maestro le pide que vuelva. Fedro le hace caso, aunque todavía no sabe juzgar por sí mismo cuándo conviene insistir y cuándo sería mejor detenerse.</p>
 <p><strong>¿Cómo aprende a decidir por sí mismo quien comienza obedeciendo a otro?</strong></p></section>
 <aside><h2>Nuestra primera respuesta</h2>
 <p>Al volver a la arena, Fedro puede empezar a reparar en algo que hasta entonces apenas advertía. Cada vez que se aparta, otro tiene que luchar en su lugar. Con la práctica podría llegar a importarle el cansancio del compañero tanto como el suyo.</p>
 <p>Imitar y seguir indicaciones le dan ocasiones de actuar. Si su deseo es por naturaleza receptivo a la razón, quizá esas mismas acciones lo ayuden a adquirir una disposición para reconocer lo noble y decidir hacerlo por ello mismo.</p>
 <p>Pero también podría hacerse muy hábil en complacer al maestro. <strong>¿Qué está aprendiendo a amar Fedro?</strong> ¿Y si un día tuviera buenas razones para disentir de quien le enseñó a escuchar?</p></aside>
 <details><summary>¿Cómo se aprende a obrar bien? · Una anticipación del Libro II</summary>
 <p>En II.1, 1103a26–b2, Aristóteles explica que llegamos a ser justos realizando acciones justas. La misma clase de acción que sirve para aprender puede luego ser ejercicio de lo aprendido.</p>
 <p>En II.4, 1105a28–b9, importa también cómo actúa quien ya posee la virtud. Ha de saber lo que hace, decidir hacerlo por ello mismo y obrar desde una disposición firme. ¿Qué cambia entre la primera vez que Fedro vuelve a la arena y el día en que sabe dar razones de lo que hace?</p></details>
 <details><summary>Lo voluntario y la decisión · Una anticipación del Libro III</summary>
 <p>Fedro puede volver de buen grado. En EN III.2, 1111b7–9, Aristóteles incluye a los niños en lo voluntario (ἑκούσιον) y distingue de ello la decisión (προαίρεσις). Que el niño obedezca de buen grado deja abierta la pregunta por el desarrollo de su capacidad de decidir.</p>
 <p>En III.12, 1119b13–18, compara al niño que vive según la indicación del pedagogo con la parte apetitiva que sigue a la razón. El maestro de la palestra pertenece a nuestro ejemplo. La comparación nos invita a volver a §51.</p>${fuente(51)}</details>
 <details><summary>Templanza, resistencia y coraje · Nuestra conjetura</summary>
 <p>El hambre despierta el deseo de comer. Para la templanza (σωφροσύνη) importa qué se desea, cuánto y cuándo. Soportar el frío o la fatiga plantea la cuestión de la resistencia. Cuando Fedro teme otra caída, se abre una pregunta por el coraje (ἀνδρεία) y por aquello que merece afrontarse.</p>
 <p>¿Podría el hábito de evitar toda incomodidad dificultarle luego hacer frente a lo que teme? Una lucha de práctica apenas permite plantear el problema. El caso principal que examina Aristóteles es el peligro de muerte en la guerra. Véase EN III.6–7 y III.10–12.</p></details>`
 function balance(){
  const frase=data.check.paragraphs.get(45).es.match(/El elogio \(ἔπαινος\).*?\(ψυχικῶν\)\./su)?.[0]
  return `<section><h3>La obra y la virtud · EN I.12 §45</h3>
  ${frase?'<blockquote>'+esc(frase)+'</blockquote>':''}
  <p>Vimos a Fedro volver y a su compañero descansar. Podemos reconocer el valor de lo que hizo. Aún nos queda averiguar qué lo movió y cómo obrará en otras circunstancias.</p>
  <p>En la <i>Retórica</i> I.9, 1367b, leemos «Las obras son signos de la disposición» (<span lang="grc">τὰ δ᾽ ἔργα σημεῖα τῆς ἕξεώς ἐστιν</span>). Traducción provisional nuestra. ¿Qué más querrías saber antes de llamar valiente a Fedro?</p>
  <div class="esquema"><strong>«Vuelve y deja descansar a tu compañero»</strong><div>↓</div>
  <b>Fedro vuelve a la lucha</b><div>¿Qué reconocemos?</div>
  <div class="opciones"><div>El carácter<br><b>«Ya eres valiente»</b></div><div>La obra<br><b>«Has vuelto»</b></div><div>La obediencia<br><b>«Me has escuchado»</b></div></div>
  <div>↓</div><strong>¿Qué permanece cuando deja de actuar? · §32</strong></div>
  <details><summary>¿Cuánto elogiar? · Analogía nuestra con la μεσότης</summary>
  <p>Si el maestro calla, Fedro podría creer que su esfuerzo pasó inadvertido. Si lo proclama valiente, podría llevarlo a temer más la pérdida de ese título que el daño de una lucha imprudente.</p>
  <p>Por analogía con el término medio entre exceso y defecto, preguntamos a quién conviene elogiar, por qué, cuándo, cómo y en qué medida. Imaginemos otra intervención del maestro. «Fedro, ¿viste cómo respiraba tu compañero cuando volviste?». ¿Hacia dónde dirige ahora la atención del niño?</p></details></section>`
 }
 function miradas(){
  return tabla(['Lo que observamos','Lo que aún queremos comprender'],[
   ['Vuelve a la lucha.','¿Qué lo mueve a volver?'],
   ['Deja una parte del pan.','¿Qué desea y qué le alegra?'],
   ['Propone distribuir las tareas.','¿Qué reconoce como justo?'],
   ['Revisa su propuesta.','¿Qué razones considera relevantes?'],
   ['Obra de modo semejante en circunstancias diversas.','¿Qué disposición ha adquirido?'],
   ['Explica y examina sus decisiones.','¿Qué comprende del bien que persigue?']])
 }
 function revisarElogio(){
  const anterior=vistos.values().next().value
  return `<aside><h3>Volvé al lugar del maestro · §45</h3>
  <p>${anterior==null?'En la primera parada el maestro vio a Fedro volver a la lucha.':('Al comenzar exploraste primero esta respuesta. <strong>'+esc(pasos[0][3][anterior])+'</strong>')}</p>
  <p>Ahora que conocés algo más de Fedro, ¿qué estarías dispuesto a elogiar en él?</p>
  <div class="opciones" role="group" aria-label="Volver a considerar el elogio">${pasos[0][3].map((t,j)=>`<button type="button" class="btn" data-cierre="releer-${j}" aria-pressed="${revision===j}">${esc(t)}</button>`).join('')}</div>
  <div id="reconsiderar" aria-live="polite">${segundaMirada()}</div>${fuente(45)}</aside>`
 }
 let revision=null
 function segundaMirada(){
  if(revision===null)return ''
  const textos=['Lo viste proponer turnos y escuchar una objeción. Todavía ignoramos qué hará. ¿Qué indicaría que ha adquirido una disposición firme? ¿Qué te falta saber acerca de su coraje?',
   'Antes viste el descanso que consiguió para otro. Ahora advertís que él mismo se pregunta qué necesita el compañero. ¿Cambió lo que elogiarías de su obra?',
   'Cuando escucha la objeción del muchacho herido, Fedro reconoce sus propias palabras. ¿A quién ha aprendido a escuchar desde aquella primera orden?']
  return '<p>'+textos[revision]+'</p>'
 }
 function profundizar(){
  return `<details><summary>¿Qué significa decidir por lo noble mismo? · Anticipación de II.4</summary>
  <p>Volvamos a la mano lastimada. ¿Alcanza con que Fedro haga lo que haría una persona justa?</p>
  <small>EN II.4, 1105a28–33 · Traducción provisional nuestra del fragmento</small>
  <div class="lectura26b"><p lang="es">En primer lugar, que actúe con conocimiento. Luego, que decida y que decida realizar esas acciones por ellas mismas. En tercer lugar, que actúe desde una disposición firme e inconmovible.</p><p lang="grc">πρῶτον μὲν ἐὰν εἰδώς, ἔπειτ᾽ ἐὰν προαιρούμενος, καὶ προαιρούμενος δι᾽ αὐτά, τὸ δὲ τρίτον ἐὰν καὶ βεβαίως καὶ ἀμετακινήτως ἔχων πράττῃ.</p></div>
  ${tabla(['Condición','Volvamos a Fedro'],[['Conocimiento','¿Qué sabe de la lesión y de la tarea?'],['Decisión','¿Por qué ha decidido ayudar?'],['Firmeza','¿Qué haría en otra ocasión sin el maestro?']])}
  <p>¿Qué relación hay entre decidir realizar una acción por ella misma y decidir realizarla por lo noble? Dejamos abierta la cuestión. Comparemos III.7, 1115b, y la elección de la virtud en §23.</p>${fuente(23)}</details>`
 }
 function logos52(){
  return `<details><summary>¿Qué puede decir ahora Fedro que antes no podía decir?</summary>
  ${tabla(['Palabras de Fedro · Recreación nuestra','Qué empieza a descubrir'],[
    ['«El maestro me dijo que volviera».','La indicación recibida.'],
    ['«Mi compañero estaba cansado».','Una circunstancia relevante.'],
    ['«Si yo no vuelvo, tendrá que luchar otra vez».','Una consecuencia de su inacción.'],
    ['«Todos recibimos pan, pero uno trabaja más».','Una diferencia antes inadvertida.'],
    ['«Si siempre lo hace quien mejor sabe hacerlo, ¿cómo aprenderemos?».','Una causa que perpetúa esa diferencia.'],
    ['«Exigirle lo mismo al herido podría ser injusto».','Una dificultad al aplicar una regla.'],
    ['«¿Qué deberíamos tener en cuenta para distribuir bien las tareas?».','Algo sobre lo que podemos deliberar juntos.']])}
  <h4>Los sentidos de λόγος</h4>
  ${tabla(['Posible sentido','Una pista para investigarlo'],[['Palabra o discurso','Expresar lo que advirtió.'],['Explicación','Dar cuenta de por qué ocurre.'],['Argumento','Ofrecer razones que otros puedan examinar.'],['Razonamiento','Considerar premisas, alternativas y consecuencias.'],['Proporción','Comparar las contribuciones de los compañeros.'],['Medida','Discernir cuánto exigir y cuándo.'],['Razón','Orientar el deseo y la decisión.']])}
  <p>Estas son pistas para explorar la riqueza de λόγος. Cada pasaje exige justificar qué sentido corresponde allí. Quien sabe defender con habilidad una opinión también puede usar esa habilidad para justificar una injusticia. ¿Qué ha de ocurrir para que Fedro juzgue mejor?</p>${fuente(10)}${fuente(26)}
  <h4>Razón verdadera y deseo recto</h4>
  <small>EN VI.2, 1139a21–31 · Traducción provisional nuestra del fragmento</small>
  <div class="lectura26b"><p lang="es">Por ello es preciso que la razón sea verdadera y el deseo recto.</p><p lang="grc">δεῖ διὰ ταῦτα μὲν τόν τε λόγον ἀληθῆ εἶναι καὶ τὴν ὄρεξιν ὀρθήν</p></div>
  <p>Para que la decisión sea excelente, el deseo ha de perseguir lo mismo que afirma la razón. Volvé al momento en que Fedro deseó comer el pan que quedaba.</p>${fuente(51)}</details>
  <aside><h3>ἀλήθεια · ¿Qué permanecía oculto?</h3>
  <p>«Todos recibimos pan». Fedro decía la verdad. Lo que tardó en ver fue quién trabajaba mientras los otros comían. Y al repartir el trabajo por igual descubrió que el muchacho lastimado también quería aprender.</p>
  <p><strong>Hipótesis nuestra.</strong> ${esc(ficha32('h_verdad_desocultar').hipotesis)} ¿Cómo se relaciona este desocultamiento con la verdad de nuestros juicios y la rectitud de nuestros deseos?</p>
  <details><summary>Dos movimientos de la formación · Hipótesis nuestra</summary>
  <p class="ciclo-f">↻ <b>Formación.</b> Al ejercitar una capacidad se puede adquirir una disposición que a su vez permite ejercerla mejor.</p>
  <p class="ciclo-i">↻ <b>Investigación.</b> Al actuar descubrimos nuevos problemas. Al dar razón de ellos podemos advertir posibilidades de actuar que antes ignorábamos.</p>
  <p>¿En qué medida se enriquecen juntos el λόγος, la excelencia (ἀρετή) y la actividad (ἐνέργεια)? En VI.3, 1139b15–17, volveremos a preguntar por las disposiciones mediante las cuales el alma alcanza la verdad.</p>${fuente(32)}</details></aside>`
 }
 function filologia52(){
  return `<details><summary>Decisiones filológicas · §§52 y 13</summary>
  ${tabla(['Expresión','Nuestra lectura'],[
   ['ἦθος','Carácter. En §52 aparece ἤθους.'],['ἔθος','Hábito (§9).'],['ἐθισμός','Habituación (§29).'],['ἕξις','Disposición.'],['ἐπαινετός','Digno de elogio.'],
   ['ἀρετή','Virtud, entendida como excelencia.'],['προαίρεσις','Decisión. En §50, «decidimos».'],['δι᾽ αὐτά','Por ellas mismas. En II.4 remite a las acciones.'],
   ['λόγος','El sentido depende del contexto. Volvé a las palabras de Fedro.'],['ἀλήθεια','Verdad. Exploramos el desocultamiento como lectura nuestra.'],
   ['τὰ οἰκεῖα','Lo propio. Fedro se pregunta también por su explicación de lo ocurrido.'],
   ['ἀμφοῖν φίλοιν','«Aunque ambos nos sean queridos». La glosa abrevia el genitivo absoluto dual ἀμφοῖν ὄντοιν φίλοιν.'],
   ['ὅσιον','«Es un deber sagrado», en este contexto.'],['προτιμᾶν','Honrar más.']])}
   ${fuente(9)}${fuente(29)}${fuente(50)}</details>`
 }
 function ciudad52(){
  return `<details><summary>De la palestra a la ciudad · Un problema compartido</summary>
  <p>Tiempo después, Fedro participa en una deliberación sobre una obra común. Un ciudadano pide que todos contribuyan por igual. Otro propone que cada uno aporte en proporción a sus recursos. Un tercero pregunta quién se beneficiará más de la obra.</p>
  <p>Fedro recuerda la mano lastimada. ¿Qué diferencias entre los ciudadanos deberían tener peso en la decisión?</p>
  ${tabla(['En la palestra','En la ciudad'],[['Distribuir tareas','Distribuir cargas públicas'],['Escuchar al compañero','Escuchar a los ciudadanos'],['Examinar una indicación','Examinar una propuesta de ley'],['Formular una regla','Legislar'],['Considerar las circunstancias','Juzgar un caso particular'],['Revisar una decisión','Corregir una injusticia']])}
  <p>En <i>Política</i> I.2, 1253a7–18, el λόγος permite manifestar lo conveniente y lo perjudicial, lo justo y lo injusto. ¿Cómo contribuye esta posibilidad a la vida en común?</p>
  <p><strong>Hipótesis nuestra.</strong> ${esc(ficha32('h_bienes_publicos').hipotesis)} ${esc(ficha32('h_bienes_publicos').limite)}</p>
  <p>Volvé a «alcanzar y preservar» (λαβεῖν καὶ σῴζειν). ¿Cómo forman las instituciones a quienes deberán preservarlas o corregirlas?</p>${fuente(4)}${fuente(47)}</details>`
 }
 const redFinal=[
  ['Caminos del argumento',['elogio_excelencia','decidir_por_si','verdad_desocultar','logos_bienes','verdad']],
  ['Formación humana',['obrar_virtuoso','escuchar_decidir','escuchar_disentir','consejo_propio','razones_propias','opinion_examen','posibilidades_ejercicio']],
  ['Dimensión política · Formación humana',['juicio_comunidad','leyes_veredictos','instituciones_caracter','bienes_publicos']]
 ]
 function preguntas52(){
  return '<details><summary>Dieciséis interrogantes abiertos · ★ Destacados</summary>'+
   redFinal.map(([grupo,ids])=>'<h4>'+grupo+'</h4>'+ids.map(id=>{
    const q=ficha32('h_'+id)
    const variante=id==='verdad'?'¿Qué relación existe entre la verdad de la razón y la rectitud del deseo?':''
    return '<details><summary>'+(q.destacada?'★ ':'')+esc(variante||q.pregunta)+'</summary>'+
     [variante&&'Formulación en la red · '+q.pregunta,q.lectura,q.hipotesis&&'Hipótesis abierta · '+q.hipotesis,q.limite].filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')+
     '<small>'+esc(q.referencias.join(' · '))+'</small></details>'
   }).join('')).join('')+'</details>'
 }
 function cuarta(){
  return `<p>Imaginemos que durante varios días Fedro le guardó pan al compañero que recogía los objetos. Hoy se pregunta por qué, mientras unos comen, siempre trabaja el mismo.</p>
  ${escena(4)}
  <p>Supongamos que Fedro ayuda a su compañero. Puede moverlo el afecto, el deseo de recibir elogios, el temor de parecer injusto o el reconocimiento de que es justo ayudarlo. Si concurren varios motivos, ¿qué querrías saber acerca de su decisión?</p>
  <details><summary>¿Cuándo habría que corregir una regla?</summary><p>La mano lastimada nos deja una pregunta para la investigación de la equidad (ἐπιείκεια) en V.10, 1137b. ¿Qué sucede cuando la regla general deja fuera una circunstancia decisiva?</p></details>
  <h3>¿Qué clase de persona está llegando a ser Fedro?</h3>
  <p>En §45 distinguimos la obra que admite un encomio de la virtud que elogiamos. En §52 Aristóteles llama virtudes a las disposiciones dignas de elogio. La pregunta por decidir las acciones por ellas mismas anticipa II.4. ¿Qué distingue una disposición digna de elogio de una obra que nos parece justa?</p>
  ${fuente(52)}<details><summary>De las obras al carácter · Seis observaciones</summary>${miradas()}</details>
  ${revisarElogio()}${profundizar()}${logos52()}
  <h2>Disentir por amor a la verdad · §13</h2>
  ${escena(5)}
  <h3>¿Puede el discípulo honrar al maestro disintiendo de él?</h3>
  <p>Aristóteles se dispone a examinar las ideas de sus amigos. Aunque ambos nos sean queridos (ἀμφοῖν φίλοιν), considera un deber sagrado honrar más la verdad. ¿Qué estaría dispuesto a rebatir para salvarla?</p>
  ${fuente(13)}
  <p><strong>Lo propio (τὰ οἰκεῖα).</strong> Imaginemos tres dificultades. Examinar las razones de un desconocido, las de alguien querido y las que sostienen la imagen que tenemos de nosotros mismos. ¿Cuál te costaría más?</p>
  <p>Fedro comenzó por cuestionar una afirmación del maestro. Acabó poniendo en duda su propia explicación. También el maestro ha pasado de dar una orden a proponer una investigación compartida.</p>
  <small>La escena es nuestra. Dejamos el examen del coraje para EN III.6–9.</small>
  ${ciudad52()}${filologia52()}${preguntas52()}
  <aside class="final52" data-episodio="maestro"><small>El último enigma</small><h3>En el lugar del maestro</h3>
  <p>Al despedirse, uno de los muchachos se acerca a Fedro.</p>
  <blockquote>—¿Qué debo hacer si mañana el maestro me ordena mantenerme firme?</blockquote>
  <p>Fedro está a punto de responderle. Se detiene.</p>
  <blockquote>—¿Qué crees que deberías tener en cuenta antes de decidirlo?</blockquote>
  <p>El muchacho mira la arena. Fedro espera.</p>
  <p>Con una alegría que lo sorprende, Fedro reconoce como suyo el camino que se abre ante él. Ayudar a otro a juzgar por sí mismo le parece un bien de más peso que tantas victorias que había anhelado. Y está a su alcance. Ya ha empezado.</p>
  <details><summary>Un indicio de lo divino · Sugerencia nuestra</summary>
  <p>¿Habrá en ese entusiasmo un anticipo de la felicidad? Quizá, al seguir el impulso de su naturaleza (φύσις) guiado por la recta razón (ὀρθὸς λόγος), Fedro empieza a amar y a imitar, en la medida humana, algo de la actividad pura y la máxima excelencia de lo divino (τὸ θεῖον). La pregunta por la contemplación queda abierta para el Libro X.</p>${fuente(45)}</details>
  <p><strong>¿Qué tendría que hacer Fedro para que algún día ese muchacho pudiera decidir bien sin necesidad de preguntárselo?</strong></p></aside>${cierreFedro(vistos,revision,pasos[0][3],esc)}`
 }
 const escenas=[
  {id:'sueno',titulo:'Fedro duerme',texto:`<p>Al terminar los ejercicios, Fedro vuelve a su casa. Come, conversa con su padre y, vencido por el cansancio, se duerme.</p>
  <p>También duerme su maestro. Imaginemos que, tras muchos años de ejercicio, es un hombre templado, justo y valiente. Fedro apenas comienza a adquirir esas virtudes.</p>
  <p>Ahora ninguno de los dos afronta un peligro, modera su apetito ante una comida abundante ni interviene en una disputa para resolverla con justicia.</p>`,
  pregunta:'¿Qué conserva el maestro mientras duerme que Fedro todavía está adquiriendo?',
  opciones:[
   ['La capacidad de llegar a ser virtuoso','Fedro también podría tener esa capacidad. Si ambos están naturalmente capacitados para adquirir la virtud, ¿qué ha adquirido ya el maestro mediante tantos años de ejercicio?'],
   ['Una disposición adquirida para obrar virtuosamente','El maestro conserva su valentía mientras duerme. Cuando despierte y las circunstancias lo requieran, podrá ejercerla. ¿Qué significa, entonces, poseer una virtud?'],
   ['La actividad mediante la cual se hizo virtuoso','Los ejercicios que realizó durante su formación han terminado. ¿Cómo puede una actividad que cesa dejar en quien la realiza una disposición que perdura?']
  ]},
  {id:'olimpia',titulo:'Fedro en Olimpia',texto:`<p>Pasan los años. Fedro acompaña a su maestro a Olimpia. Entre los jóvenes que se preparan para competir hay uno cuya fuerza y destreza todos admiran. Una lesión le impide presentarse. Otro, a quien los espectadores apenas habían prestado atención, lucha y vence.</p>
  <p>Fedro pregunta a su maestro por qué la corona corresponde al segundo si acaso el primero era mejor luchador.</p>`,
  pregunta:'¿Qué nos permite comprender el ejemplo de Olimpia?',
  opciones:[
   ['Poseer una excelencia y ejercerla son cosas diferentes','El luchador lesionado pudo conservar su destreza. ¿Habría bastado esa destreza para obtener la corona sin entrar en la arena?'],
   ['Basta participar para alcanzar el bien que buscamos','También compitieron quienes perdieron. Fijate en la precisión de Aristóteles. ¿Por qué dice «algunos»?'],
   ['El resultado permite conocer la excelencia de quien actúa','Dos luchadores pueden enfrentarse con gran destreza. Solo uno vence. ¿Qué permite juzgar la victoria sobre el modo de actuar de cada uno?']
  ]}
 ]
 escenas.push(
  {id:'pan',titulo:'El último trozo de pan',texto:`<p>Después de una larga mañana de ejercicios, Fedro y sus compañeros comen a la sombra del pórtico de la palestra. Fedro ya ha comido su parte, pero aún tiene hambre. En la cesta queda un trozo de pan.</p>
  <p>Un muchacho sigue recogiendo los objetos que usaron durante los ejercicios. Es el único que todavía no ha comido. Fedro extiende la mano hacia la cesta, se detiene y mira a su compañero. El maestro se ha ido.</p>`,
  pregunta:'¿Qué imaginás que ocurre en el alma de Fedro?',
  opciones:[
   ['«Sé que debería dejárselo, pero tengo demasiada hambre».','Fedro come el pan. Había reconocido que convenía dejárselo al compañero. ¿En qué sentido seguía sabiendo eso en el momento de tomarlo? Aquí comienza el problema de la incontinencia (ἀκρασία).'],
   ['«Quisiera comerlo, pero debo dejárselo».','Deja el pan a pesar del impulso de tomarlo. ¿Ha aprendido a dominar su apetito? ¿Qué indicaría que ha empezado también a educarlo? Pensemos en la continencia (ἐγκράτεια).'],
   ['«Se alegrará cuando encuentre su parte».','Fedro lo llama y le alcanza el pan. Sigue sintiendo hambre. ¿Puede alegrarse a la vez de que el compañero coma y de haber hecho lo justo? ¿Qué más querrías saber para hablar de templanza (σωφροσύνη)?'],
   ['«Cuando el maestro se entere, estará orgulloso de mí».','Deja el pan y espera que alguien se lo cuente al maestro. ¿Qué le alegra? Si supiera que el maestro nunca se enterará, ¿qué haría y qué placer conservaría? Volvé al elogio de la primera parada.']
  ]},
  {id:'relevo',titulo:'¿De qué se alegra Fedro?',texto:`<p>Otro día, Fedro ve al compañero exhausto frente al mismo muchacho que tantas veces lo derribó. Se adelanta a relevarlo antes de que lo llame el maestro.</p>
  <p>La lucha es áspera. Fedro cae, se golpea el hombro y pierde el combate. Mientras se levanta, ve al compañero descansando bajo el pórtico y se alegra de haber ocupado su lugar.</p>`,
  pregunta:'Si ha sufrido y ha perdido, ¿en qué sentido pudo resultarle placentera su acción?',
  opciones:[
   ['El dolor le impide disfrutar de la acción.','La caída duele y puede eclipsar cualquier alegría. ¿Qué cambia si distinguimos el momento del golpe del momento en que Fedro ve descansar al compañero?'],
   ['Puede dolerle el hombro y alegrarle haber obrado noblemente.','¿Por qué perdió Fedro el combate? ¿Para qué volvió a la arena? La respuesta a la segunda pregunta puede cambiar lo que entendemos por éxito. ¿Alcanzó el bien que buscaba al relevar al compañero?'],
   ['Tal vez se alegra de la admiración que espera despertar.','Imaginemos que todos comentan la victoria del rival y nadie recuerda el relevo. ¿Qué le seguiría alegrando? Podría importarle tanto la suerte de su compañero como el reconocimiento de los demás.']
  ]}
 )
 escenas.push(
  {id:'turnos',titulo:'¿Quién recoge los objetos de la palestra?',texto:`<p>Al oír al maestro decir «Siempre lo ha hecho él», Fedro se queda a su lado.</p>
  <blockquote>—Maestro, ¿por qué es siempre el mismo quien recoge nuestras cosas?<br>—Porque es quien mejor sabe hacerlo.<br>—Pero si nunca lo hacemos nosotros, ¿cómo aprenderemos?</blockquote>
  <p>El maestro le propone que organice los turnos. Fedro acepta. Al día siguiente, uno de los muchachos se lastima una mano durante la lucha. Apenas puede levantar lo que le toca recoger.</p>
  <p>«Déjame a mí», le dice Fedro. El muchacho le responde «¿Y cómo voy a aprender si lo haces tú?».</p>`,
  pregunta:'¿Qué debería hacer Fedro con la regla que acaba de proponer?',
  opciones:[
   ['Mantener los turnos. La regla vale para todos.','También el muchacho quiere aprender. ¿Qué parte de la tarea puede hacer hoy sin lastimarse? ¿En qué sentido sería justo exigir lo mismo a todos?'],
   ['Hacer hoy la tarea del compañero.','El compañero podrá descansar. ¿Qué ocurrirá mañana si la mano sigue doliéndole y nadie se ha detenido a enseñarle?'],
   ['Preguntarle qué puede hacer y redistribuir la tarea.','El muchacho propone llevar los objetos livianos y dejar los pesados a los demás. ¿Qué diferencias entre los compañeros importan para repartir bien el trabajo?'],
   ['Volver a consultar al maestro.','¿Busca una orden o quiere averiguar qué aprendió el maestro en casos semejantes? ¿Es compatible pedir consejo con decidir por uno mismo?']
  ]},
  {id:'piedra',titulo:'La piedra en la arena',texto:`<p>Han pasado muchos años. Fedro vuelve a la palestra. Escucha a su antiguo maestro instruir a los muchachos.</p>
  <blockquote>—Recordad que el hombre valiente nunca retrocede.</blockquote>
  <p>Fedro recuerda el temor que sintió tantas veces al enfrentarse con adversarios más fuertes. Recuerda también una ocasión en que dio un paso atrás para evitar que su compañero cayera sobre una piedra.</p>
  <blockquote>—Maestro, ¿también entonces habría debido mantenerme firme?<br>—¿Por qué retrocediste aquella vez, Fedro?<br>—Porque advertí el peligro que corría mi compañero.<br>—¿Y estás seguro de que no sentías miedo?</blockquote>
  <p>Fedro guarda silencio.</p>
  <blockquote>—Sentía miedo. Todavía no sé si habría retrocedido de no haber estado allí aquella piedra.<br>—Entonces quizá tengamos que averiguar juntos qué significa ser valiente.</blockquote>`,
  pregunta:'¿Cuándo te parece que Fedro muestra mayor disposición a honrar la verdad?',
  opciones:[
   ['Cuando se atreve a objetar al maestro.','Una objeción puede abrir la investigación. También puede ganar el aplauso de los jóvenes. ¿Habría planteado Fedro la misma dificultad a solas con el maestro?'],
   ['Cuando explica por qué retrocedió.','Había una piedra. ¿Basta la verdad de ese hecho para establecer qué lo movió a retroceder?'],
   ['Cuando admite que no conoce del todo sus motivos.','Podía temer por sí mismo y por el compañero. ¿Qué ha descubierto acerca de su propia explicación? ¿Qué le falta averiguar?'],
   ['Cuando acepta seguir investigando con el maestro.','El maestro también está dispuesto a revisar lo que dijo. ¿Qué podría aprender cada uno del otro si vuelven a mirar la escena juntos?']
  ]})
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
  return `<article data-episodio="${e.id}"><small>Escena ${n%2+1} de 2 · Ejemplo nuestro</small>
   <h3>${e.titulo}</h3>${e.texto}<h4 id="preg-${e.id}">${e.pregunta}</h4>
   <div class="opciones" role="group" aria-labelledby="preg-${e.id}">${e.opciones.map(([t],j)=>`<button type="button" class="btn" data-cierre="caso-${n}-${j}" aria-pressed="${elecciones[n].actual===j}">${esc(t)}</button>`).join('')}</div>
   <div id="respuesta-${n}" aria-live="polite">${opinion(n)}</div></article>`
 }
 const preguntas32=['h_posesion_uso','h_virtud_inactiva','h_olimpia_felicidad','h_hexis_capacidad','h_ejercicio_adquisicion','h_decisiones_disposicion','h_excelencia_resultado','h_sueno_continuidad']
 const ficha32=id=>data.pilot.horizontes_abiertos.find(q=>q.id===id)
 function red32(lista=preguntas32){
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
 const filologia=()=>tabla(['Griego','Traducción','Decisión'],[
  ['κτῆσις','Posesión','En este contexto importa tener algo que se puede usar.'],
  ['χρῆσις','Uso','Permite preguntar qué hacemos con lo que poseemos.'],
  ['ἕξις','Disposición','Distinguimos el hábito (ἔθος), la habituación (ἐθισμός) y la disposición que se adquiere.'],
  ['ἐνέργεια','Actividad','Aquí se trata del ejercicio efectivo de la virtud.'],
  ['ὑπάρχουσαν','Estar presente','La disposición puede permanecer sin ejercerse.'],
  ['ἐξηργηκότι','Inactivo','Recuperamos la familia de ἔργον y ἀργός.'],
  ['εὖ πράξει','Obrará bien','El contexto delimita la excelencia del ejercicio.'],
  ['οἱ ἀγωνιζόμενοι','Los que compiten','Entran efectivamente en la competición.'],
  ['οἱ πράττοντες ὀρθῶς','Los que obran rectamente','La precisión ὀρθῶς importa para la comparación con la vida ética.']
 ])
 const extremos=()=>tabla(['Aspecto','Fedro en formación','Fedro si llegara a ser plenamente virtuoso'],[
  ['Capacidad','Puede adquirir la virtud.','Puede ejercer la virtud adquirida.'],
  ['Actividad','Contribuye a formar una disposición.','Expresa una disposición ya formada.'],
  ['Orientación','Sigue las indicaciones de quienes lo educan.','Juzga y decide por sí mismo.'],
  ['Deseo','Puede resistirse a la razón.','Puede concordar con ella.'],
  ['Motivo','Puede buscar aprobación.','Reconoce y aprecia lo noble de la acción.']
 ])
 // Dos recorridos de sentido distinto. La vuelta expresa una hipótesis.
 const ciclo=()=>`<figure class="ciclo32">
  <figcaption>Hipótesis de formación · El ejercicio y la disposición</figcaption>
  <div class="etapa32">Naturaleza · φύσις<br>↓ Capacidad natural · δύναμις<br>↓ Primeras actividades guiadas por la educación y la habituación</div>
  <div class="vuelta32">
    <strong>Disposición adquirida · ἕξις</strong>
    <div class="arcos32">
     <details><summary><span aria-hidden="true">↓</span> Hace posible</summary><p>La disposición permite a Fedro afrontar el peligro cuando conviene. Su decisión (προαίρεσις) orienta lo que hace aquí y ahora.</p></details>
     <details><summary><span aria-hidden="true">↑</span> Puede consolidar</summary><p>Al obrar bien, Fedro podría afianzar su disposición. ¿Qué ocurre si sus decisiones lo apartan repetidamente de lo que reconoce como mejor?</p></details>
    </div>
    <strong>Actividad excelente · ἐνέργεια</strong>
  </div>
  <p>↓ En una vida entera<br><b>Felicidad · εὐδαιμονία</b></p>
  <small>Abrí las dos flechas. La disposición favorece el ejercicio. Que este la fortalezca depende de cómo se actúe.</small>
 </figure>`
 function segunda(){
  return `<p>Probá distintas respuestas en cada escena. Al volver, podrás comparar tus lecturas.</p>
  ${escena(0)}
  <aside><h3>Nuestra primera respuesta</h3>
  <p>El maestro puede conservar su valentía mientras duerme, así como un músico conserva su habilidad mientras su instrumento permanece en silencio. Mediante la repetición de ciertas acciones podemos adquirir disposiciones que perduran cuando dejamos de actuar.</p>
  <p>Si bastara poseer la virtud para ser feliz, ¿qué nos impediría llamar feliz a quien, después de adquirirla, permaneciera inactivo el resto de su vida?</p>${fuente(11)}</aside>
  <details><summary>¿En qué sentido está inactivo quien duerme? · §49</summary>
  <p>Durante el sueño siguen actuando las capacidades vegetativas. Lo que menos se distingue entonces es el carácter del bueno y del malo. Aristóteles deja abierta incluso la posibilidad de que difieran las imágenes que aparecen en sueños.</p>${fuente(49)}</details>
  <h3>Del sueño a la competición</h3>
  <p>En §32 Aristóteles compara posesión y uso, disposición y actividad. Vale la pena leer hasta el final para ver cómo pasa del que duerme al que compite.</p>${fuente(32)}
  ${escena(1)}
  <aside><h3>¿Dónde termina la comparación?</h3>
  <p><span lang="grc">τούτων γάρ τινες νικῶσιν</span> · «Pues entre éstos <strong>algunos</strong> vencen». Para obtener la corona hay que competir. En la vida ética Aristóteles destaca el modo en que actuamos, «los que obran rectamente».</p>
  <p>Un hombre intenta salvar a un compañero y fracasa pese a haber obrado del mejor modo posible. ¿Ha fracasado también en el ejercicio de su valentía?</p>
  <p><b>Hipótesis nuestra.</b> ${esc(ficha32('h_excelencia_resultado')?.hipotesis||'')} Queda por precisar la relación entre acción (πρᾶξις) y producción (ποίησις).</p>${fuente(1)}</aside>
  <h3>Fedro ya actuaba antes de adquirir la virtud. ¿Qué cambió?</h3>
  <p>Comparamos dos extremos posibles de su formación. Quedan por investigar los momentos intermedios.</p>
  ${extremos()}${ciclo()}
  <details><summary>¿Una disposición adquirida puede ser una nueva capacidad? · De anima</summary>
  <p>Quien aún no sabe tocar la cítara puede aprender. Quien aprendió puede tocarla aun cuando ahora la tenga guardada. ¿En qué sentido decimos «puede» en cada caso?</p>
  <p>${esc(ficha32('h_hexis_capacidad')?.paralelo||'')}</p>
  <p>Para profundizar, comparemos la diferencia entre poder aprender, saber y ejercer el saber en <i>De anima</i> II.5, 417a21–b2. La aplicación a la formación ética es una pregunta nuestra.</p></details>
  <details><summary>Decisiones filológicas · §32</summary>
  <p>«Posesión o uso, es decir, disposición o actividad». Con «es decir» interpretamos el segundo par como explicación del primero. El griego los enlaza con καί.</p>
  ${filologia()}
  <p>En «necesariamente obrará y obrará bien» el punto de partida es la actividad según la virtud (κατ᾽ αὐτὴν ἐνέργεια). ¿Qué ocurriría si extendiéramos la afirmación a cualquier ejercicio de nuestras capacidades? Recordemos la elección de una vida de bestias.</p>${fuente(10)}</details>
  <details><summary>Ocho interrogantes abiertos · ★ Destacados</summary>${red32()}</details>
  <aside><h3>Del ejercicio al placer · §33</h3><p><b>Hipótesis nuestra.</b> ${esc(ficha32('h_ejercicio_adquisicion')?.hipotesis||'')}</p>
  <p>En el párrafo siguiente Aristóteles pregunta qué resulta placentero para quienes aman lo noble.</p>${fuente(33)}
  <p><strong>¿Qué tuvo que cambiar en Fedro para que llegara a disfrutar haciendo aquello que antes hacía solamente porque su maestro se lo indicaba?</strong></p></aside>`
 }
 const preguntas51=['h_pugna_placeres','h_placer_naturaleza','h_amar_placer','h_noble_dolor','h_razon_participacion','h_consonancia_deseo','h_phusis_deseo','h_educar_apetito','h_desear_blanco','h_placer_signo','h_placer_consolida','h_placer_continuidad']
 const confrontar=()=>tabla(['En esta escena','Incontinencia','Continencia','Templanza'],[
  ['Juicio','Puede reconocer lo mejor.','Reconoce lo mejor.','Reconoce lo mejor.'],
  ['Apetito','Se opone al juicio.','Se opone al juicio.','Concuerda con la razón.'],
  ['Acción','Cede al impulso contrario.','Sigue la razón con esfuerzo.','Sigue de buen grado la razón.'],
  ['¿Qué investigar?','La eficacia del juicio.','El dominio del apetito.','La formación del apetito.']
 ])
 const glosas51=()=>tabla(['Griego','Castellano','Decisión de lectura'],[
  ['ὄρεξις','Deseo','Nombre general. Compará el deseo vacío y vano de §3.'],
  ['ὀρεκτικόν','Parte desiderativa','Ámbito más amplio que el de lo apetitivo.'],
  ['ἐπιθυμητικόν','Parte apetitiva','El hambre permite preguntar por la templanza.'],
  ['ἡδονή','Placer','Preguntamos qué resulta placentero y por qué.'],
  ['χαίρειν','Alegrarse','En §33 χαίρων conserva un matiz que distinguimos de ἥδεσθαι, sentir placer.'],
  ['μάχεται','Está en pugna / lucha','Cambia lo que entra en conflicto en §§33 y 50.'],
  ['πειθαρχεῖ','Acata el mando','En §51 la parte desiderativa del continente acata el mando de la razón.'],
  ['εὐηκοώτερον','Más dispuesta a escuchar','Conservamos el comparativo y «acaso» (ἴσως).'],
  ['ὁμοφωνεῖ','Concuerda al unísono','Mantenemos la imagen de las voces. En III.12, συμφωνεῖν, concordar.'],
  ['φιλοκάλοις','Amantes de lo noble','¿Qué aman y qué les da placer?'],
  ['φύσει ἡδέα','Placenteras por naturaleza','Queda abierta la relación entre naturaleza y formación.'],
  ['ἔχει τὴν ἡδονὴν ἐν ἑαυτῷ','Tiene el placer en sí misma','En §33 la vida según la virtud lleva en sí su placer. Compará la imagen del amuleto.']
 ])
 const vueltas51=()=>`<h3>Dos ciclos que conviene distinguir</h3>
 <figure class="ciclo32"><figcaption>Formación · Lo que podría cambiar en Fedro</figcaption>
 <p>Receptividad natural a la razón → educación y habituación → primeras acciones guiadas</p>
 <div class="vuelta32"><strong>Educación del deseo y reconocimiento de lo noble</strong>
 <div class="arcos32"><details><summary>↓ Decidir y actuar</summary><p>Fedro ve el cansancio del compañero, decide relevarlo y se alegra de verlo descansar.</p></details>
 <details><summary>↑ ¿Qué se afianza?</summary><p>¿Ese placer lo inclinará a cuidar de sus compañeros en otra ocasión? ¿Y si lo que disfrutó fue el aplauso?</p></details></div>
 <strong>Actividad y placer de obrar</strong></div></figure>
 <figure class="ciclo32 indagacion51"><figcaption>Investigación · Lo que podemos llegar a saber de Fedro</figcaption>
 <div class="vuelta32"><strong>Obra · Placer y dolor · Razones de la decisión</strong>
 <div class="arcos32"><details><summary>↓ Interpretar los signos</summary><p>Fedro deja el pan y sonríe. Conjeturamos que le alegra hacer lo justo. ¿Qué otras explicaciones son compatibles con la escena?</p></details>
 <details><summary>↑ Contrastar en otro caso</summary><p>Si nadie puede enterarse, ¿sigue alegrándose? Volvemos a observar y revisamos lo que creíamos saber.</p></details></div>
 <strong>Hipótesis sobre el carácter</strong></div></figure>`
 const claves=[
 ['Que Fedro ya es justo.','Una acción en una ocasión deja abierta la pregunta por la disposición. Pensá en la primera parada.'],
 ['Que se alegra de hacer lo justo.','También podría alegrarse de que el maestro llegue a saberlo. ¿Qué observamos directamente?'],
 ['Que dejó el pan y sonrió. Aún ignoramos por qué.','Distinguimos la obra visible, el signo y su interpretación. Ahora podemos buscar una razón que abarque algo más que este reparto.']
 ]
 let clave=-1,abierta=false
 function umbral(){
  return `<section class="umbral51"><small>Mini-enigma · De los signos a las razones</small>
  <h3>Supongamos ahora que Fedro deja el pan y sonríe. ¿Qué sabemos con seguridad?</h3>
  <div class="opciones" role="group" aria-label="Interpretaciones de la sonrisa">${claves.map(([t],j)=>`<button class="btn" type="button" aria-controls="pasaje51" data-cierre="clave-${j}" aria-pressed="${j===clave}">${esc(t)}</button>`).join('')}</div>
  <div id="pista51" aria-live="polite">${clave<0?'':esc(claves[clave][1])}</div>
  <div id="pasaje51" ${abierta?'':'hidden'}><h4>Enigma abierto · ¿Quién llega siempre tarde al reparto?</h4>
  <p>Tras varios días Fedro advierte que siempre es el mismo muchacho quien recoge los objetos y llega cuando los otros ya han comido. Hasta ahora le guardaba pan. Hoy se pregunta si es justo que sea siempre él quien recoja todo.</p>
  <p><strong>¿Qué puede hacer ahora que antes ni siquiera se le ocurría?</strong> Explorá las tres perspectivas. Cada una deja una dificultad para la siguiente.</p>
  <div class="triada51">
  <details><summary>λόγος · Dar razón</summary><p>«Cada uno recibió su parte» es verdad. Pero ¿qué calla esa frase? Fedro aprende a distinguir el reparto del alimento del reparto del trabajo. Una expresión más rica le permite dar cuenta de lo que sucede durante varios días.</p></details>
  <details><summary>ἀρετή · Excelencia</summary><p>La moderación ante la comida deja lugar a otra exigencia. ¿Qué reclamaría la justicia en el reparto de la tarea? ¿Bastaría que todos la hicieran el mismo número de veces si uno de ellos está lastimado?</p></details>
  <details><summary>ἐνέργεια · Ejercicio</summary><p>Fedro puede ayudar hoy, proponer turnos o preguntar al muchacho qué necesita. ¿Qué tendría que averiguar antes de decidir? Si organizan turnos, ¿qué señales le mostrarían que deben revisarlos?</p></details>
  </div>
  <p class="retorno51">↻ Al ensayar una solución puede cambiar lo que Fedro es capaz de advertir, decir y hacer.</p>
  <p>Quizá alimentar a un compañero le enseñó a imaginar un bien compartido por toda la palestra. ¿Hasta dónde podría conducir esa preocupación al participar en la vida de la ciudad?</p>${fuente(4)}
  </div></section>`
 }
 function tercera(){
  return `<p>Cuando era niño, Fedro amaba ver luchar a los mayores. ¿Qué le gusta ahora? ¿Luchar, vencer, que lo vean vencer o hacer algo noble durante el combate?</p>
  <p>En §33 leemos que «a cada uno le es placentero (ἡδὺ) aquello de lo que se dice amante (φιλοτοιοῦτος)». Pensemos en el amante de la justicia. ¿Qué le alegra del modo en que comparte el pan?</p>${fuente(33)}
  <p>Recorré las alternativas. Son distintas maneras de imaginar lo que ocurre en una ocasión. Para conocer el carácter de Fedro habrá que seguir observándolo.</p>
  ${escena(2)}
  <h3 data-episodio="deseo">¿Qué entra en pugna?</h3>
  ${tabla(['Pasaje','Expresión','Qué se relaciona'],[
   ['§33','τὰ ἡδέα μάχεται','Las cosas placenteras están en pugna entre sí.'],
   ['§50','μάχεται καὶ ἀντιτείνει τῷ λόγῳ','Algo del alma lucha y le hace resistencia a la razón.'],
   ['§51','πάντα γὰρ ὁμοφωνεῖ τῷ λόγῳ','En todo concuerda al unísono con la razón.']])}
  <p>La misma forma, μάχεται, aparece en los dos primeros pasajes. ¿Educar el deseo podría cambiar a la vez la relación entre nuestros placeres y el modo en que escuchamos a la razón?</p>${fuente(50)+fuente(51)}
  <details open><summary>¿Dominar el apetito o educarlo?</summary>
  <p>También el templado siente hambre. Importa qué apetece, en qué medida y cuándo. En la escena del pan intervienen además la justicia respecto de la parte del otro y acaso la amistad.</p>
  ${confrontar()}<small>Primera aproximación a los libros III y VII. Las columnas describen posibilidades. Queda por estudiar si constituyen etapas de una formación.</small></details>
  <details><summary>El blanco de ambos · Del arquero al apetito</summary>
  <small>III.12, 1119b15–18 · Traducción provisional nuestra</small><div class="lectura26b"><p lang="es">«Por eso, la parte apetitiva del hombre templado debe concordar con la razón, pues el blanco de ambas es lo noble».</p><p lang="grc">διὸ δεῖ τοῦ σώφρονος τὸ ἐπιθυμητικὸν συμφωνεῖν τῷ λόγῳ· σκοπὸς γὰρ ἀμφοῖν τὸ καλόν.</p></div>
  <p>La voz común de §51 (ὁμοφωνεῖ) encuentra un eco en συμφωνεῖν. El blanco (σκοπός) recuerda a los arqueros de §3. ¿Qué falta para llegar a desear aquello que aprendemos a reconocer como bueno?</p>${fuente(3)}</details>
  ${escena(3)}
  <aside><h3>El dolor de los golpes y el placer del fin</h3>
  <p>En III.9, 1117b1–16, Aristóteles recuerda el dolor de los golpes que recibe el púgil y el atractivo de la corona y los honores. También al valiente le duelen las heridas. ¿Cómo entender entonces que las acciones virtuosas sean placenteras por sí mismas?</p>
  <p>En Olimpia, Fedro vio cómo otro luchador se llevaba la corona. En la palestra, fue él quien perdió el combate. ¿Fracasó también en lo que se propuso al relevar al compañero?</p>${fuente(32)}</aside>
  <h3>¿Qué revela el placer?</h3>
  <p>«Las obras son signos de la disposición» (<i>Retórica</i> I.9, 1367b). En II.3, 1104b3–5, la mirada se dirige también a lo que el agente experimenta.</p>
  <div class="lectura26b"><p lang="es">«Debemos tomar como signo de las disposiciones el placer o el dolor que acompaña a las obras».</p><p lang="grc">σημεῖον δὲ δεῖ ποιεῖσθαι τῶν ἕξεων τὴν ἐπιγινομένην ἡδονὴν ἢ λύπην τοῖς ἔργοις.</p></div>
  <small>Traducciones provisionales nuestras. Compárese la primera parada.</small>${fuente(45)}
  ${vueltas51()}${umbral()}
  <aside><h3>λόγος · ἀρετή · ἐνέργεια</h3><small>Hipótesis nuestra · Una posibilidad que abre otras</small>
  <p>${esc(ficha32('h_desear_blanco').hipotesis)}</p>
  <p>¿Qué estado ético podría alcanzar el ser humano por este camino? ¿En qué sentido la vida contemplativa podría asemejarse a la vida de los dioses y acercarnos a lo divino (τὸ θεῖον)? Dejamos abierta la relación entre la excelencia del carácter, la vida de la ciudad y la contemplación. La expresión «recta razón» orienta nuestra investigación posterior. En §51 leemos λόγος.</p>${fuente(27)+fuente(39)}</aside>
  <details><summary>Decisiones filológicas · §§33, 50 y 51</summary><p>El cuadro reúne lemas y formas de los pasajes. Los paralelos de otros libros son anticipaciones.</p>${glosas51()}</details>
  <details><summary>Doce interrogantes abiertos · ★ Destacados</summary>${red32(preguntas51)}</details>
  <aside><h3>¿Cómo aprendemos a disfrutar de lo que es placentero por naturaleza?</h3>
  <p><b>Hipótesis nuestra.</b> ${esc(ficha32('h_placer_consolida').hipotesis)}</p>
  <p>Un día, cuando Fedro se dispone a ayudar al compañero, el maestro le dice «Deja que termine solo. Siempre lo ha hecho él». A Fedro le parece injusto. ¿Qué debe hacer ahora que las razones que aprendió a escuchar parecen exigirle que desobedezca?</p></aside>`
 }
 function pintar(){
 const s=pasos[i]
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
 </style>${btn('salir','← Paseos')} <small>Cierre libro uno · Piloto editorial</small> ${btn("plano","Diagrama del paseo ↗")} ${btn("minired","Minigrafo ↗")} ${btn("consultas","Consultas IA ↗")}
 <h1 tabindex="-1">De obedecer a decidir</h1>
 ${guiaFedro(i)}
 ${herramientas()}
 ${i<0?intro()+btn('sig','Empezar · En la palestra'):`<section>
 <small>Parada ${i+1} de 4 · Ejemplo nuestro · §${s[1]}</small><h2 tabindex="-1" data-episodio="${['lucha','reposo','apetito','decision'][i]}">${s[0]}</h2>
 ${i===1?segunda():i===2?tercera():i===3?cuarta():`<p>${s[2]}</p>
 <h3>En el lugar del maestro, ¿qué le dirías a Fedro?</h3><p>Probá las tres respuestas. Podés volver a cualquiera para compararlas.</p>${fuente(45)}
 <div class="opciones" role="group" aria-label="Respuestas">${s[3].map((t,j)=>`<button type="button" class="btn" data-cierre="op${j}" aria-pressed="${respuestas[i]===j}">${esc(t)}</button>`).join('')}</div>
 <div aria-live="polite" id="reflexion">${reflexion()}</div>
 <div id="lectura45">${balance()}</div>
 <details><summary>Decisiones filológicas · §${s[1]}</summary><p>${s[5]}</p>${fuente(25)}</details>
 `}

 ${btn('ant','← Anterior')}${i<3?btn('sig','Siguiente · §'+pasos[i+1][1]+' →'):btn('inicio','Volver al comienzo')}</section>`}
 ${btn("plano","El paseo de un vistazo · Diagrama SVG ↗")}<details><summary>Hipótesis abierta · ${esc(vueltaFedro.titulo)}</summary><p>${esc(vueltaFedro.texto)}</p><ul>${vueltaFedro.cambios.map(c=>"<li>"+esc(c)+"</li>").join("")}</ul><p><strong>${esc(vueltaFedro.limite)}</strong></p>${btn("consultas","Discutir la hipótesis · Consultas IA")}</details><details><summary>Versión textual · Hipótesis de formación</summary><div class="flujo"><b>Fedro imita a los mayores y escucha al maestro</b>↓ ¿Qué reconoce el elogio?<b>Volver a la lucha · La obra visible · §45</b>↓ ¿Qué permanece al dejar de actuar?<b>La disposición ⇄ La actividad · §32</b><small>La disposición facilita el ejercicio y este podría afianzarla.</small><br>↓ ¿Qué cambia en el deseo? · §51<div class="doble"><b>Obedecer con resistencia</b><b>Concordar con la razón</b></div>↓ ¿Qué aprende a valorar?<b>λόγος · ἀρετή · ἐνέργεια</b>↻ Una nueva posibilidad de obrar<b>Decidir por lo noble mismo · El carácter · §52</b>↓ ¿Qué puede objetar el compañero herido?<b>El reparto de las tareas</b>↓ ¿Por qué retrocedió Fedro ante la piedra?<b>Disentir por amor a la verdad · §13</b>↓ ¿Qué razones propias somete a examen?<b>Fedro en el lugar del maestro</b>↻ Otro muchacho empieza a escuchar</div></details>
 <details><summary>Explorar las conexiones · Versión por enlaces</summary>${btn("minired","Minigrafo · 19 conceptos y Cypher ↗")}<p>Elegí un nodo vecino. Las conexiones son caminos de lectura. La virtud permite preguntar por la calidad de la actividad en cada caso.</p><div id="red26" aria-live="polite">${grafo()}</div></details></main>`
 el.querySelector(i<0?'h1':'h2').focus()
 }
 function reflexion(){
  const j=respuestas[i]
  if(j==null)return ''
  const ideas=pasos[i][4]
  const anteriores=[...vistos].filter(k=>k!==j)
  const card=k=>'<p><strong>'+['El carácter','La obra','La obediencia'][k]+'</strong></p><p>'+ideas[k]+'</p>'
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
 if(/^tramo-[0-5]$/.test(k)){
  const n=Number(k.at(-1))
  if(n===5){irAEpisodio('p7');return}
  i=n-1;pintar();return
 }
 if(k==='consultas'){abrirConsultaFedro(el,data,fuente,esc,sesionFedro,signal,actualizarCupo);return}
 if(k==='plano'){abrirPlanoFedro(el,data,fuente,esc,estadoPlano,signal,irAEpisodio);return}
 if(k==='minired'){abrirFedro(el,data,fuente,esc,mini,signal);return}
 if(k==='salir'){el.removeEventListener('click',click);volver();return}
 if(i===2&&/^clave-[012]$/.test(k)){
  clave=Number(k.at(-1))
  el.querySelectorAll('[data-cierre^="clave-"]').forEach((b,t)=>b.setAttribute('aria-pressed',String(t===clave)))
  el.querySelector('#pista51').textContent=claves[clave][1]
  if(clave===2){abierta=true;el.querySelector('#pasaje51').hidden=false}
  return
 }
 if(i===3&&/^releer-[012]$/.test(k)){
  revision=Number(k.at(-1))
  el.querySelectorAll('[data-cierre^="releer-"]').forEach((boton,t)=>boton.setAttribute('aria-pressed',String(t===revision)))
  el.querySelector('#reconsiderar').innerHTML=segundaMirada()
  const balanceFinal=el.querySelector('.balance26'),estabaAbierto=balanceFinal.open
  balanceFinal.outerHTML=cierreFedro(vistos,revision,pasos[0][3],esc)
  el.querySelector('.balance26').open=estabaAbierto
  return
 }
 if(/^caso-[0-5]-[0-3]$/.test(k)){
  const [,n,j]=k.split('-').map(Number)
  if(i!==Math.floor(n/2)+1||j>=escenas[n].opciones.length)return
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
 const r=el.querySelector('#red26');r.innerHTML=grafo();r.querySelector('h3').tabIndex=-1;r.querySelector('h3').focus()
 }
 el.addEventListener('click',click);pintar()
}

// M2.6e.1 · Minigrafo de Fedro
// Universo editorial del paseo. Los nombres de los campos también son públicos en Cypher.
function redFedro(){
 const nodes=new Map(),edges=new Map()
 const n=(key,nombre,griego,familia,x,y,p,tema,ficha)=>{
  nodes.set(key,{key,label:'Concepto',position:{x:x*186,y:y*139},props:{id:key,nombre,griego,familia,parrafo:p,pregunta:'h_'+tema,ficha}})
 }
 n('vegetal','Vegetativo','φυτικόν','Alma',0,3,51,'razon_participacion','Mientras Fedro duerme, sigue nutriéndose. En la distinción de §51 esta función carece de participación en la razón.')
 n('irracional','Irracional','ἄλογον','Alma',0,2,51,'razon_participacion','¿En qué sentido llamamos irracional tanto a lo que nutre como a lo que desea? La posibilidad de escuchar obliga a distinguir.')
 n('alma','Alma','ψυχή','Naturaleza',1,2,47,'instituciones_caracter','Al formar a los ciudadanos, el político necesita conocer algo del alma. ¿Qué debería conocer de Fedro quien lo educa?')
 n('naturaleza','Naturaleza','φύσις','Naturaleza',1,3,26,'ergon_phusis','Aristóteles pregunta si el hombre habría nacido sin función alguna. En Fedro exploramos qué puede empezar por naturaleza y continuar mediante la educación.')
 n('potencia','Capacidad','δύναμις','Formación',2,3,32,'hexis_capacidad','Fedro aprendió a organizar turnos. Ahora puede revisar una distribución que él mismo propuso. ¿Qué nueva capacidad ha adquirido? Leemos §32 a la luz de De anima II.5.')
 n('placer','Placer','ἡδονή','Formación',2,1,33,'placer_naturaleza','A Fedro le duele el hombro y lo alegra haber relevado al compañero. Conviene precisar qué le produce placer.')
 n('deseo','Deseo','ὀρεκτικόν','Alma',1,1,51,'consonancia_deseo','Aquí miramos la parte desiderativa. Puede resistir a la razón, acatarla o concordar con ella. ¿Qué desea Fedro cuando deja el pan?')
 n('razon','Razón','λόγον ἔχον','Alma',2,2,26,'escuchar_decidir','Lo que tiene razón puede poseerla y pensar o estar dispuesto a obedecerla. El muchacho que escucha podrá un día ofrecer razones al maestro.')
 n('verdad','Verdad','ἀλήθεια','Razón',3,2,13,'verdad_desocultar','Fedro recuerda la piedra y también su miedo. Explorar lo que seguía oculto es nuestra manera de volver sobre el examen de lo propio.')
 n('recta','Recta razón','ὀρθὸς λόγος','Razón',0,1,51,'verdad','¿Cómo determinar lo que conviene hacer en estas circunstancias? Anticipación de II.2 y VI. La expresión «recta razón» no aparece en §51.')
 n('decidir','Decisión','προαίρεσις','Acción',1,0,50,'decidir_por_si','Aun cuando decidimos mover un miembro, puede desviarse. ¿Qué separa la decisión de Fedro de su realización?')
 n('ejercicio','Actividad','ἐνέργεια','Acción',3,1,32,'ejercicio_adquisicion','Tener una disposición y ejercerla son cosas distintas. El que duerme puede conservar su virtud. Volvamos a la palestra al despertar.')
 n('disposicion','Disposición','ἕξις','Formación',4,2,32,'decisiones_disposicion','Algo permanece cuando termina el ejercicio. ¿En qué se apoya la posibilidad de volver a actuar de modo semejante mañana?')
 n('caracter','Carácter','ἦθος','Formación',2,0,52,'habito_caracter','Llamamos a alguien apacible o templado al hablar de su carácter. ¿Qué revela una sola acción de Fedro acerca de su modo de ser?')
 n('elogio','Elogio','ἔπαινος','Acción',3,0,45,'medida_elogio','Recordá las palabras del maestro. ¿Reconocen una obra o atribuyen ya una virtud al muchacho?')
 n('obra','Obra','ἔργον','Acción',4,0,45,'obras_signos','Fedro volvió a la lucha. En §45 miramos la obra visible. En §25 el mismo término invita a investigar la función propia del hombre.')
 n('virtud','Virtud','ἀρετή','Acción',4,1,52,'elogio_excelencia','Las disposiciones dignas de elogio se llaman virtudes. Preguntamos por la excelencia que permite realizar bien una actividad.')
 n('felicidad','Felicidad','εὐδαιμονία','Horizonte',4,3,27,'habituacion_felicidad','La consideración de una vida entera impide decidir por una sola victoria si Fedro es feliz. ¿Qué continuidad buscamos en sus actividades?')
 n('divino','Lo divino','τὸ θεῖον','Horizonte',3,3,45,'actividad_divina','El principio y la causa de los bienes se consideran dignos de honor y divinos. La alegría de Fedro al acompañar al muchacho es solo un indicio que proponemos investigar.')
 const T='Texto',I='Interpretación',H='Hipótesis'
 function e(from,to,type,nombre,estado,ref,tema,ficha){
  const key=from+'_'+to
  if(edges.has(key)||!nodes.has(from)||!nodes.has(to))throw Error('Revisar '+key)
  edges.set(key,{key,from,to,type,props:{id:key,tipo:type,nombre,estado,referencia:ref,pregunta:'h_'+tema,ficha}})
 }
 e('naturaleza','alma','ORIENTA','Una pregunta por la vida humana',I,'§§26–27','ergon_phusis','Al buscar lo propio del hombre, la pregunta por su naturaleza conduce al examen de las actividades del alma.')
 e('alma','irracional','DISTINGUE','Lo que carece de razón',T,'§§48–51','razon_participacion','En el examen del alma se distingue lo irracional. La distinción deja abierta la cuestión de la separación de las partes.')
 e('irracional','vegetal','DISTINGUE','Nutrirse sin escuchar razones',T,'§51','razon_participacion','Lo vegetativo es una de las dos dimensiones de lo irracional. No participa en absoluto de la razón.')
 e('irracional','deseo','DISTINGUE','Desear y poder escuchar',T,'§51','phusis_deseo','Lo desiderativo pertenece aquí a lo irracional y sin embargo participa de la razón en cierto modo.')
 e('alma','razon','DISTINGUE','Dos maneras de tener razón',T,'§§26 y 51','razon_participacion','La distinción vuelve a aparecer al final del libro. Aristóteles considera en qué sentido se puede incluir a quien escucha.')
 e('razon','deseo','PERSUADE','La razón puede persuadir',T,'§51','educar_apetito','La amonestación y la exhortación muestran que algo en nosotros puede atender a razones.')
 e('deseo','razon','ESCUCHA','Del acatamiento a la concordancia',T,'§51','consonancia_deseo','En el continente el deseo acata el mando. En el templado y el valiente concuerda al unísono con la razón.')
 e('naturaleza','potencia','POSIBILITA','Una receptividad inicial',H,'§§26 y 51 · II.1','phusis_deseo','La formación de Fedro podría apoyarse en una capacidad natural para escuchar. Falta precisar qué aporta la habituación.')
 e('potencia','ejercicio','SE_ACTUALIZA','De poder a ejercer',I,'§§26 y 32 · De anima II.5','posible_actividad','Al relevar al compañero, Fedro pone en ejercicio una posibilidad. Todavía podemos preguntar por la calidad de lo que hizo.')
 e('ejercicio','disposicion','FORMA','El ejercicio puede formar una disposición',I,'§32 · II.1 y II.4','ejercicio_adquisicion','Guiado al principio por el maestro, Fedro realiza acciones semejantes a las de quien posee la virtud. Importa cómo las realiza.')
 e('disposicion','ejercicio','FACILITA','La disposición facilita el ejercicio',I,'§§32 y 52 · De anima II.5','hexis_capacidad','Quien duerme conserva la disposición. Al despertar puede ejercerla con una facilidad que quizá le faltaba cuando aprendía.')
 e('disposicion','virtud','SE_CALIFICA','Disposiciones dignas de elogio',T,'§52','elogio_excelencia','La calificación es decisiva. Solo las disposiciones dignas de elogio reciben aquí el nombre de virtudes.')
 e('virtud','ejercicio','PERFECCIONA','Hacer bien lo que nos es propio',T,'§§27 y 45','ergon_excelencia','La virtud propia permite cumplir bien la función. El ejemplo del citarista invita a preguntar qué significa esto para el hombre.')
 e('ejercicio','felicidad','CONSTITUYE','Actividad según la virtud',T,'§§27 y 32','virtud_medio_ejercicio','La caracterización del bien humano exige actividad del alma según virtud completa en una vida entera. No basta una actividad cualquiera.')
 e('felicidad','divino','APUNTA_A','Un horizonte de semejanza',H,'§§36 y 45 · X.7–8','actividad_divina','En el entusiasmo de Fedro sugerimos un anticipo. Queda por investigar la relación entre la vida feliz y la actividad divina.')
 e('ejercicio','placer','AGRADA','El gozo de relevar al compañero',T,'§33','noble_dolor','Las acciones según la virtud son placenteras por sí mismas para quienes aman lo noble. El caso de Fedro permite preguntar por el dolor que las acompaña.')
 e('placer','deseo','EDUCA','Aprender a querer volver a hacerlo',H,'§33 · II.3','placer_consolida','La alegría por el descanso del compañero podría orientar lo que Fedro desee hacer cuando llegue el siguiente turno.')
 e('deseo','decidir','INTERVIENE','Desear lo que se reconoce como bueno',I,'§§8 y 51 · VI.2','decision_deseo','El deseo interviene en la decisión. Al dejar el pan, Fedro podría perseguir la aprobación del maestro o el bien del compañero.')
 e('razon','recta','EXAMINA','¿Qué hace recto al juicio?',I,'§51 · II.2 y VI.1','eficacia_nobleza','Fedro puede defender con habilidad su regla de turnos. Debe examinar si conviene mantenerla ante una lesión.')
 e('recta','decidir','GUIA','Orientar la decisión',I,'§§50–51 · VI.2','verdad','Una decisión excelente exige razón verdadera y deseo recto. Distingamos dar razones de dar buenas razones.')
 e('decidir','ejercicio','ORIENTA','La decisión busca realizarse',I,'§50','desear_decidir_obrar','Entre decidir y obrar cabe resistencia. El ejemplo del miembro paralizado permite pensar ese posible desvío.')
 e('ejercicio','verdad','DESCUBRE','Lo que la práctica deja ver',H,'§§13 y 32','verdad_desocultar','Al guardar el pan, Fedro descubre la distribución desigual del trabajo. ¿Qué le permitía advertir su propia intervención?')
 e('verdad','razon','INTERPELA','Revisar la propia explicación',I,'§13','razones_propias','El amor a la verdad invita a examinar incluso lo propio. Fedro vuelve sobre el temor que había callado al explicar su retroceso.')
 e('razon','potencia','ABRE','Comprender abre nuevas posibilidades',H,'§§26 y 51','logos_bienes','Distinguir el reparto del pan del reparto del trabajo permite imaginar una nueva tarea compartida.')
 e('ejercicio','obra','SE_MANIFIESTA','Lo que otros pueden ver',I,'§§1 y 45','ergon_obra','En la palestra otros ven volver a Fedro. La distinción entre actividad y producto separado requiere atención al contexto.')
 e('obra','elogio','SUSCITA','La obra suscita una pregunta',I,'§45 · Retórica I.9','elogio_encomio','La obra da pie a preguntar por la virtud. Distingamos el encomio de la obra del elogio de la disposición.')
 e('elogio','razon','INVITA','Otra generación aprende a escuchar',H,'§§45 y 51','escuchar_decidir','Fedro, antes discípulo, puede dirigir ahora la atención de otro a las razones para actuar. Al cerrar la vuelta cambia quien escucha.')
 e('elogio','caracter','INFLUYE','¿Qué se aprende a valorar?',H,'§§45 y 52','medida_elogio','Elogiar a destiempo podría enseñar a buscar el aplauso. ¿Qué efecto tendrá reconocer el esfuerzo sin anticipar un juicio sobre el carácter?')
 e('caracter','decidir','ORIENTA','Una decisión con historia',I,'§52 · II.4','obrar_virtuoso','La manera habitual de responder puede pesar en la decisión de hoy. Queda por discernir qué ha arraigado en Fedro.')
 e('caracter','placer','SE_REVELA','Lo que nos alegra como signo',I,'§§33 y 52 · II.3','placer_signo','La alegría por el alivio del compañero da una pista sobre el carácter. Hay que averiguar qué alegró al agente.')
 const guias=[
 ['De la naturaleza a la excelencia','¿Cómo se desarrollan nuestras capacidades naturales?','naturaleza potencia ejercicio disposicion virtud'],
 ['La educación del deseo','¿Cómo llega el deseo a concordar con la razón?','placer deseo razon recta decidir'],
 ['De la actividad a la disposición','¿Cómo adquirimos aquello que luego ejercemos?','ejercicio disposicion virtud ejercicio obra'],
 ['De obedecer a decidir','¿Cómo aprendemos a dar razón de nuestras decisiones?','elogio razon deseo decidir ejercicio verdad'],
 ['Hacia lo divino','¿Hasta dónde puede desarrollarse la excelencia humana?','virtud ejercicio felicidad divino'],
 ['Formación','¿Qué diferencia el ejercicio que forma del ejercicio de lo adquirido?','ejercicio disposicion ejercicio'],
 ['Educación del deseo','¿Cómo vuelve a la actividad el gozo que nació de ella?','ejercicio placer deseo decidir ejercicio'],
 ['Investigación','¿Qué podemos hacer después de comprender algo nuevo?','ejercicio verdad razon potencia ejercicio'],
 ['Educación intergeneracional','Fedro pasa a ser maestro. Al volver a la escucha, ¿quién escucha ahora?','razon deseo decidir ejercicio obra elogio razon']
 ].map(([nombre,pregunta,linea],i)=>{
   const pasos=linea.split(' '),tramos=pasos.slice(1).map((k,j)=>pasos[j]+'_'+k)
   if(tramos.some(k=>!edges.has(k))||(i>=5&&pasos.at(-1)!==pasos[0]))throw Error(nombre)
   return {nombre,pregunta,pasos,tramos}
 })
 return {nodes,edges,guias,schema:{labels:['Concepto'],relations:[...new Set([...edges.values()].map(e=>e.type))]}}
}
const consultasFedro=[
 ['Las dos direcciones de la formación',"MATCH (a)-[r]->(b)-[s]->(a) WHERE a.id = 'ejercicio' RETURN a.nombre, r.nombre, b.nombre, s.nombre"],
 ['Los vecinos del deseo',"MATCH (a)-[r]->(b) WHERE a.id = 'deseo' RETURN a.nombre, r.tipo, b.nombre"],
 ['Hipótesis abiertas',"MATCH (a)-[r]->(b) WHERE r.estado = 'Hipótesis' RETURN a.nombre, r.nombre, b.nombre"],
 ['Los 19 conceptos',"MATCH (n:Concepto) RETURN n.id, n.nombre, n.griego LIMIT 19"],
 ['Un ciclo de investigación',"MATCH (a)-[:DESCUBRE]->(b)-[r]->(c)-[s]->(d)-[t]->(a) RETURN a.nombre, b.nombre, c.nombre, d.nombre"]
]

// Las respuestas cerradas se refieren a un pasaje, una distinción o el caso.
// La pregunta de investigación permanece abierta aun después del acierto.
const fichasFedro={
 inicio:{
  titulo:'¿Qué ocurre con el deseo?',refs:[51,33],
  escena:'Fedro deja en la cesta el último trozo de pan. Sigue teniendo hambre. ¿Qué nos permitiría distinguir un apetito dominado de un deseo que empieza a concordar con la razón?',
  lectura:'Partí del deseo y seguí las dos flechas que lo unen a la razón. En un sentido preguntamos cómo puede persuadir la palabra del maestro. En el otro, qué significa estar dispuesto a escucharla. Compará el acatamiento del continente con la concordancia del templado. Después mirá el placer y la decisión. La alegría de Fedro admite más de una explicación.',
  abierta:'Si nadie fuera a enterarse, ¿qué podría seguir alegrándole a Fedro?',
  quiz:['Según §51, ¿qué puede escuchar a la razón?',1,
   ['La parte vegetativa.','El texto excluye de ella toda participación en la razón.'],
   ['La parte desiderativa.','Participa en cierto modo de la razón porque puede escucharla y obedecerla.'],
   ['Solo aquello que razona por sí mismo.','En la comparación con el padre hay alguien que escucha sin ser quien formula la razón.']]
 },
 completo:{
  titulo:'Una obra, varias preguntas',refs:[45,32,52,27],
  escena:'Vimos a Fedro regresar a la lucha. La obra es visible. Para comprenderla podemos preguntar por la decisión que la precedió, por la disposición de quien actuó o por el bien al que se dirigía.',
  lectura:'Buscá Actividad y seguí primero la flecha hacia Obra. Volvé a Actividad y mirá su doble relación con Disposición. Por último, seguí la flecha hacia Felicidad y leé la condición de una vida entera. Las líneas continuas señalan apoyo textual, las discontinuas una interpretación y las punteadas una hipótesis nuestra. La cercanía de dos nodos en el plano la podés cambiar sin alterar la relación.',
  abierta:'¿Qué tendríamos que conocer de la vida de Fedro para pasar del elogio de su conducta al juicio sobre su felicidad?',
  quiz:['¿Qué permite afirmar por sí sola la vuelta de Fedro a la arena?',0,
   ['Que volvió a luchar.','Es la obra que presenciamos. El motivo y la firmeza de su disposición exigen otras pruebas.'],
   ['Que ya posee el coraje.','Una sola obra es compatible con el temor a desagradar al maestro.'],
   ['Que actuó por lo noble mismo.','Podría haber buscado un elogio. Ver el resultado deja abierta la cuestión del fin.']]
 },
 0:{
  refs:[26,32,52],
  escena:'La primera vez que Fedro organiza los turnos necesita ayuda. Más adelante puede advertir una dificultad y revisar su propuesta. En ambos casos decimos que «puede» hacerlo. ¿Significa lo mismo?',
  lectura:'De la naturaleza a la capacidad proponemos una hipótesis sobre lo que hace posible educar. En el ejercicio intervienen las indicaciones del maestro. Lo que queda al terminar puede facilitar otro ejercicio. El último paso exige un juicio sobre su calidad. En §52 solo algunas disposiciones merecen el nombre de virtudes.',
  abierta:'¿Qué podría hacer ahora Fedro que al comienzo ni siquiera se le ocurría intentar?',
  quiz:['¿Qué distingue §52 entre las disposiciones?',2,
   ['Todas las adquiridas son virtudes.','Haber adquirido algo no garantiza que sea digno de elogio.'],
   ['Solo cuentan las disposiciones del carácter.','Aristóteles también elogia al sabio por su disposición.'],
   ['Llamamos virtudes a las dignas de elogio.','El pasaje da este criterio. Queda por examinar qué hace a una disposición digna de elogio.']]
 },
 1:{
  refs:[33,51,50],
  escena:'Dos muchachos dejan el mismo pan al compañero. Uno lucha con su apetito y el otro se alegra al imaginar que el compañero podrá comer.',
  lectura:'El recorrido comienza por lo que agrada. En §33 preguntamos por la relación entre el placer y lo que amamos. En §51 comparamos dos modos de atender a la razón. Al pasar a la recta razón y la decisión anticipamos una pregunta de VI.2. Hace falta examinar la verdad del juicio y la rectitud del deseo.',
  abierta:'¿Cómo aprendemos a disfrutar de aquello que es placentero por naturaleza?',
  quiz:['¿Qué diferencia marca §51?',1,
   ['El continente ya no siente resistencia.','Acatar el mando deja abierta la posibilidad de una pugna.'],
   ['Acatar una indicación y concordar con ella pueden diferir.','El texto compara la obediencia del continente con la consonancia del templado y el valiente.'],
   ['Quien siente hambre no puede ser templado.','El caso invita a distinguir sentir hambre de desear tomar el pan ajeno.']]
 },
 2:{
  refs:[32,45,52],
  escena:'Fedro duerme. A la mañana siguiente vuelve a la palestra. Algo ha permanecido durante la noche y algo vuelve a ocurrir al despertar.',
  lectura:'En la primera aparición de Actividad miramos los ejercicios de quien aprende. Desde Disposición preguntamos por lo adquirido. Al pasar por Virtud introducimos la excelencia. Cuando vuelve Actividad, miramos cómo ejerce lo adquirido. El recorrido termina en la obra, donde un observador encuentra indicios de aquello que no ve directamente.',
  abierta:'¿Qué cambia en dos acciones exteriormente semejantes cuando una forma la virtud y la otra la ejerce?',
  quiz:['Durante el sueño, ¿qué puede conservar Fedro según el argumento de §32?',0,
   ['Una disposición que en ese momento no ejerce.','El ejemplo del durmiente permite distinguir poseer una disposición de estar actuando.'],
   ['El ejercicio ininterrumpido de la lucha.','El ejercicio ha cesado, aunque pueda reanudarlo al despertar.'],
   ['La victoria por el solo hecho de ser un buen luchador.','En la comparación con Olimpia hace falta competir.']]
 },
 3:{
  refs:[45,51,13],
  escena:'El maestro le dice a Fedro que vuelva y deje descansar al otro. Tiempo después, el propio Fedro pregunta por qué siempre trabaja el mismo muchacho.',
  lectura:'Seguí el elogio hasta la razón que el niño puede escuchar. Preguntá después qué llega a querer, qué decide y qué hace. La actividad deja ver algo que la primera explicación omitía. Así se llega a la verdad como problema de investigación. Aplicar a la palestra el examen de lo propio de §13 es una lectura nuestra.',
  abierta:'¿Cuándo puede disentir del maestro ser una manera de honrar lo que aprendió de él?',
  quiz:['Fedro objeta que a veces conviene retroceder. ¿Qué examina después en nuestro relato?',2,
   ['El número de victorias del maestro.','La conversación se detiene en un retroceso concreto.'],
   ['Únicamente la posición de la piedra.','Saber que había una piedra todavía no aclara por qué retrocedió.'],
   ['Su propia explicación y el miedo que sentía.','Ahora también somete a examen las razones que lo favorecen.']]
 },
 4:{
  refs:[27,32,45],
  escena:'Una victoria en la palestra puede durar un instante. Al ayudar al muchacho a juzgar por sí mismo, Fedro entrevé un bien que le parece de más peso.',
  lectura:'Leé juntas la excelencia y la actividad. Antes de pasar a la felicidad, detenete en «una vida entera». En §45 el principio y la causa de los bienes se consideran dignos de honor y divinos. La última flecha es punteada. Sugerimos una posible semejanza y reservamos para el Libro X la investigación de la contemplación.',
  abierta:'¿Qué deja entrever el entusiasmo de Fedro acerca de la vida que empieza a reconocer como propia?',
  quiz:['¿Qué estatuto tiene la última flecha del recorrido?',1,
   ['Demuestra que Fedro ya alcanzó la contemplación.','El relato deja abierto ese horizonte.'],
   ['Es una hipótesis del proyecto.','El trazo punteado distingue nuestra sugerencia de lo que se afirma en §45.'],
   ['Es una cita literal de §27.','Allí se caracteriza el bien humano. La aplicación a Fedro es nuestra.']]
 },
 5:{
  refs:[32,52],
  escena:'Un maestro hace practicar a Fedro algo que todavía no sabe hacer bien. Si necesitara ya la virtud para ejercitarse, ¿cómo podría adquirirla?',
  lectura:'Seguí las dos flechas por separado. En la ida, las actividades guiadas pueden formar una disposición. En la vuelta, la disposición facilita un nuevo ejercicio. Esa vuelta ocurre después y el agente ha cambiado. Distinguimos el ejemplo del durmiente en §32 de la explicación de la adquisición que anticipamos desde II.1 y II.4.',
  abierta:'¿Qué impediría que la repetición consolidara una mala disposición?',
  quiz:['¿Qué cambia al dar una vuelta al circuito?',0,
   ['El agente puede contar con una disposición que antes estaba adquiriendo.','El segundo ejercicio puede apoyarse en el aprendizaje anterior.'],
   ['Las dos flechas afirman exactamente lo mismo.','Una pregunta por cómo adquirimos y la otra por cómo ejercemos.'],
   ['Todo ejercicio produce necesariamente excelencia.','Importa también de qué modo se actúa.']]
 },
 6:{
  refs:[33,51],
  escena:'Fedro pierde el combate. Mientras se levanta ve al compañero descansando y se alegra. Al día siguiente le toca decidir si vuelve a relevarlo.',
  lectura:'A diferencia del recorrido que parte del placer, aquí empezamos por una actividad y volvemos a otra. Detenete en el paso del placer al deseo. La alegría podría favorecer una nueva decisión. También podría ser la expectativa de un premio lo que lo lleva a repetir la acción.',
  abierta:'¿Qué permitiría distinguir el placer de obrar bien del placer de verse admirado?',
  quiz:['Si Fedro sonríe después de la lucha, ¿qué queda por averiguar?',2,
   ['Si ganó el combate.','El relato ya dice que perdió.'],
   ['Si es imposible alegrarse cuando duele el hombro.','En la escena el dolor y la alegría tienen objetos diferentes.'],
   ['Qué le alegra y qué querrá hacer la próxima vez.','Una sonrisa no identifica por sí sola el motivo ni garantiza la continuidad del ejercicio.']]
 },
 7:{
  refs:[13,26,32],
  escena:'«Todos recibimos pan». La frase era verdadera y, sin embargo, ocultaba una diferencia. Mientras los demás comían, siempre el mismo muchacho seguía recogiendo los objetos.',
  lectura:'La actividad abre una pregunta por la verdad. El λόγος distingue entonces dos repartos, el del alimento y el de las tareas. Esa distinción permite imaginar turnos y ensayarlos. Al volver a la actividad aparece la mano lastimada. Una solución abre un nuevo enigma. Este circuito expresa nuestra hipótesis sobre el desocultamiento.',
  abierta:'¿Qué nuevo bien se vuelve realizable cuando Fedro puede formular mejor el problema?',
  quiz:['¿Qué descubrimiento permitió proponer los turnos?',1,
   ['Que todos habían recibido una cantidad distinta de pan.','La diferencia descubierta estaba en la carga de trabajo.'],
   ['Que distribuir el alimento y distribuir las tareas son dos problemas distintos.','Ahora Fedro puede revisar una práctica que antes se limitaba a compensar.'],
   ['Que exigir siempre la misma tarea resuelve toda dificultad.','La mano lastimada abre precisamente una dificultad para esa regla.']]
 },
 8:{
  refs:[45,51,13],
  escena:'Al comienzo es Fedro quien escucha al maestro. Al final, otro muchacho le pregunta a Fedro qué debe hacer mañana. Fedro espera antes de responder.',
  lectura:'Seguí el paso de una razón escuchada al deseo, la decisión y la obra. Al reconocer una obra, el educador puede llamar la atención sobre el bien logrado para otro. Cuando el circuito vuelve a la razón, ha cambiado quien escucha. Imaginamos que Fedro aprendió también a hacer preguntas.',
  abierta:'¿Qué tendría que hacer Fedro para que algún día ese muchacho pudiera decidir bien sin preguntárselo?',
  quiz:['¿Por qué hablamos de un circuito intergeneracional?',0,
   ['El antiguo discípulo puede orientar ahora la atención de otro.','La capacidad de escuchar adquirida por uno abre un comienzo para otro.'],
   ['El muchacho debe repetir para siempre las decisiones de Fedro.','La pregunta final deja lugar al juicio del muchacho.'],
   ['Todo elogio garantiza una virtud en quien lo recibe.','El paseo comenzó precisamente preguntando qué conviene elogiar.']]
 },
 cypher:{
  titulo:'¿Qué muestra una consulta?',refs:[32],
  escena:'Elegí «Las dos direcciones de la formación». El patrón comienza en Actividad, atraviesa una relación y regresa al mismo nodo por otra.',
  lectura:'La variable repetida (a) exige volver al punto de partida. Las variables r y s permiten comparar los nombres de las dos flechas. El motor consulta los 19 nodos, aunque algunos hayan quedado ocultos en la exploración libre. Las fichas explican por qué propusimos esos vínculos.',
  abierta:'¿Qué tendrías que examinar en los textos para defender la interpretación que dibujan las dos flechas?'
 }
}

// Vista portátil. Las fichas y los textos se resuelven contra la edición local.
const formatoFedro='agora/fedro/19-30/v1'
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
 <div class="fhead fbar"><span class="ftitle">De obedecer a decidir</span><div class="fbar">${Object.entries(modos).map(([k,t])=>boton(k,t)).join('')}</div>${boton('salir','Cerrar ×')}</div>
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
function historiaFedro(){
 const nodos=[
 ['Escuchar al maestro','La indicación',51,'«Es tu turno. Vuelve y deja descansar a tu compañero». Fedro puede oír una orden y también una razón para cumplirla. Todavía ignoramos a cuál de las dos atiende.','¿Cuándo empieza Fedro a hacer suya la razón de otro?'],
 ['Volver a la lucha','La obra · ἔργον',45,'Fedro vuelve a la arena. El compañero descansa. El maestro puede reconocer lo que hizo y preguntarse qué buscaba al hacerlo.','¿Qué cambiaría si el maestro lo llamara ya valiente?'],
 ['Fedro duerme','La disposición · ἕξις',32,'Fedro y el maestro duermen. Suponemos que el maestro conserva la virtud adquirida. Queda por averiguar qué ha adquirido Fedro. Años después, en Olimpia, ambos ven a un excelente luchador que no puede competir.','¿Qué diferencia hay entre tener una disposición y ejercerla?'],
 ['El pan y el relevo','El placer · ἡδονή',33,'Fedro deja el último trozo de pan. En la palestra, aun dolorido, se alegra al ver que el otro descansa. El gesto y la sonrisa todavía admiten varias lecturas.','¿Lo alegra el alivio del compañero o la perspectiva de recibir un elogio?'],
 ['Acatar o concordar','El deseo · ὀρεκτικόν',51,'Uno quiere quedarse con el pan y se domina. Otro desea que su compañero coma. En ambos casos el pan queda en la cesta. §51 permite comparar la resistencia con la concordancia.','¿Qué tiene que cambiar para que el deseo acompañe al juicio?'],
 ['Decidir por lo noble','El carácter · ἦθος',52,'Imaginemos que, sin esperar la orden, Fedro releva al compañero porque lo considera justo. §52 habla de disposiciones dignas de elogio. La pregunta por decidir la acción por ella misma anticipa II.4.','¿Qué nos permitiría reconocer la firmeza de esa decisión?'],
 ['Repartir las tareas','Una dificultad',52,'Fedro pregunta por qué siempre trabaja el mismo muchacho. El maestro le propone organizar turnos. Cuando un compañero se lastima una mano, Fedro ofrece reemplazarlo. El herido replica «¿Y cómo voy a aprender si lo haces tú?».','¿Qué bien puede ahora proponerse realizar junto con los demás?'],
 ['Disentir del maestro','La verdad · ἀλήθεια',13,'El maestro dice que el valiente nunca retrocede. Fedro recuerda que dio un paso atrás para evitar que su compañero cayera sobre una piedra. Cuando el maestro le pregunta si sentía miedo, admite que aún no comprende del todo su propio motivo.','¿Cómo pasa Fedro de discutir la afirmación del maestro a examinar su propia explicación?'],
 ['Fedro enseña','Una nueva escucha',51,'Un muchacho le pregunta qué hacer si mañana le ordenan mantenerse firme. Fedro le devuelve la pregunta. «¿Qué crees que deberías tener en cuenta antes de decidirlo?» Quizá la alegría de ayudarlo a juzgar le deje entrever un bien mayor.','¿Qué tendría que aprender el discípulo para poder disentir también de Fedro?']
 ].map(([titulo,sub,ref,texto,pregunta],i)=>({id:'p'+i,titulo,sub,refs:i===8?[51,13,45,27]:i===6?[52,13]:[ref],texto,pregunta}))
 const enlaces=[
 ['De la palabra a la obra','La indicación del maestro da a Fedro una razón para volver. Que haya vuelto deja abierta la cuestión de si la comprendió.','¿Es posible obedecer sin haber comprendido el bien que se procura?',[51,45]],
 ['Cuando cesa la acción','Para distinguir la obra de la disposición, dejemos que Fedro duerma. Ya no vemos la actividad que nos llevó a preguntar por su carácter.','¿Qué podría permanecer al suspenderse el ejercicio?',[45,32]],
 ['Un signo al despertar','Al volver a ejercitarse, Fedro muestra algo más que lo que sabe hacer. Importa también el placer o el dolor que acompaña a su acción.','¿De qué puede ser signo su alegría?',[32,33]],
 ['Dos maneras de dejar el pan','Una misma conducta visible puede ir acompañada de lucha interior o de concordancia. La diferencia exige prestar atención a lo que Fedro desea.','¿Basta la conducta exterior para distinguir al continente del templado?',[33,51]],
 ['Hacer propia una razón','El deseo puede acompañar una indicación recibida. Queda por saber si Fedro puede reconocer en otro caso qué conviene hacer y decidirlo por sí mismo.','¿Cómo interviene el juicio en el paso de escuchar a decidir?',[51,52]],
 ['Del compañero al grupo','El cuidado de un compañero descubre un problema compartido. Si todos merecen descanso, hay que examinar quién carga habitualmente con el trabajo.','¿En qué momento la pregunta por una acción se convierte en una pregunta por una regla?',[52,13]],
 ['Pedir razones','El herido le devuelve a Fedro su propia pregunta por el aprendizaje. Años después, Fedro se atreve a interrogar al maestro sobre el coraje. En ambos casos, quien debía obedecer pide razones.','¿Qué le debe al maestro cuando cree que se equivoca?',[13]],
 ['Aprender a ser corregido','Fedro admite ante el maestro que desconoce parte de lo que lo movió. Cuando le toca orientar a otro, espera antes de dar una orden. ¿Qué puede enseñar esa pausa?','¿Cómo enseñar a escuchar sin desalentar el disenso?',[13,51]]
 ].map(([titulo,texto,pregunta,refs],i)=>({id:'a'+i,de:'p'+i,a:'p'+(i+1),titulo,texto,pregunta,refs}))
 return {nodos,enlaces}
}
function planosFedro(g,fichas,pendientes){
 const historia=historiaFedro()
 const preguntas=new Map(pendientes.map(p=>[p.id,p.pregunta]))
 const vueltas=[[2,1,'Otro ejercicio'],[5,3,'Otra alegría'],[7,6,'Revisar la regla'],[8,0,'Otro discípulo']]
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
 const planos=planosFedro(redFedro(),fichasFedro,data.pilot.horizontes_abiertos)
 const dlg=document.createElement('dialog')
 dlg.className='mapa26'
 dlg.setAttribute('aria-label','Diagrama del paseo De obedecer a decidir')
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
 <div class="mbarra mcab"><strong>De obedecer a decidir</strong>${accion('salir','Cerrar ×')}</div>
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
  ancho=mini?380:910;alto=mini?cant*136+28:j?480:590
  const lugares=j===0?[[174,100],[458,100],[742,100],[742,260],[458,260],[174,260],[174,420],[458,420],[742,420]]:
   cant===2?[[245,240],[665,240]]:cant===4?[[229,112],[681,112],[681,365],[229,365]]:
   [[165,112],[455,112],[745,112],[745,365],[455,365],[165,365]]
  if(reiniciar||!mem[clave])mem[clave]=Object.fromEntries(p.nodos.map((n,k)=>[n.id,mini?[172,82+k*136]:lugares[k]]))
  puntos=mem[clave]
  lista=p.nodos.flatMap((n,k)=>[n,p.enlaces[k]]).filter(Boolean).concat(p.enlaces.slice(cant))
  menu.innerHTML=lista.map(o=>'<option value="'+o.id+'">'+esc((o.de?'→ ':'')+o.titulo)+'</option>').join('')
  dlg.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.p===j)))
  $('.mpreg').innerHTML='<small>'+(j?'Circuito '+j+' · '+esc(p.pregunta):'El paseo de un vistazo · Hipótesis de formación')+'</small>'+esc(p.escena)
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
  const tipo=o.de?(idx?o.sub:o.retorno?'Vuelta '+o.circuito+' · Lectura nuestra':'Entre escenas'):idx?'Concepto':'Escena '+(p.nodos.indexOf(o)+1)+' · Ejemplo nuestro'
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
  copia.insertAdjacentHTML('afterbegin','<title>De obedecer a decidir · '+esc(p.titulo)+'</title><rect width="100%" height="100%" fill="'+tono('base')+'"/>')
  copia.querySelectorAll('[role=button]').forEach(n=>{for(const k of ['role','tabindex','aria-pressed'])n.removeAttribute(k)})
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copia)],{type:'image/svg+xml;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='Fedro-'+(idx?'circuito-'+idx:'paseo')+'.svg'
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
  if(k==='escena'&&!idx&&/^p[0-8]$/.test(menu.value)){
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
const repasoFedro=[
 {tema:'La obra y la disposición',fichas:['completo',2,0]},
 {tema:'El deseo y el placer',fichas:['inicio',1,6]},
 {tema:'El juicio y la enseñanza',fichas:[7,8]}
]
const vueltaFedro={
 titulo:'Al volver, ¿qué ha cambiado?',
 texto:'En cada circuito volvemos al mismo concepto. ¿Podría esa vuelta dejarnos ver una transformación de quien actúa o de la relación con los demás?',
 cambios:[
 'Formación · Fedro vuelve a ejercitarse. Esta vez puede contar con una disposición que antes estaba adquiriendo.',
 'Educación del deseo · Vuelve a relevar al compañero. Ahora podría alegrarlo el descanso del otro, incluso si nadie lo elogia.',
 'Investigación · Vuelve a repartir las tareas. Advertir la mano lastimada de un compañero le permite revisar el criterio que él mismo propuso.',
 'Educación intergeneracional · Vuelve a oírse la pregunta por el turno. Ahora es otro muchacho quien espera de Fedro una razón.'
 ],
 limite:'Una repetición también puede consolidar un vicio. ¿Cómo distinguir una vuelta que nos acerca a la excelencia de otra que nos aleja de ella?'
}
function contextoFedro(parrafos){
 const v=vueltaFedro
 let texto=[
 'Sos un interlocutor filosófico de Ágora. Conversá en castellano con quien acaba de recorrer «De obedecer a decidir». Respondé a su pregunta libre, con precisión y de manera accesible. Podés discutir críticamente la hipótesis. No tomes otro examen. Si hacés una pregunta, dejá lugar para que el lector responda.',
 'Separá pasaje, interpretación y conjetura. Citá por § solo los textos adjuntos y distinguí las paráfrasis. Para otros libros señalá los límites de lo que podés verificar. No inventes palabras griegas ni citas. No presentes como tesis de Aristóteles la lectura de ἀλήθεια como desocultamiento ni nuestro itinerario de formación.',
 'Caso creado por el equipo. Fedro obedece al maestro, vuelve a la lucha y deja descansar al compañero. El maestro considera qué elogiar. Fedro duerme. La escena del pan explora alternativas. Para continuar el relato suponemos que deja el último trozo. Importa distinguir el acatamiento de la concordancia del deseo con la razón. El paseo pregunta cuándo decide por lo noble mismo. Todos reciben pan, pero el mismo muchacho recoge siempre los objetos. El maestro propone a Fedro organizar turnos. Cuando un muchacho se lastima una mano, pregunta cómo aprenderá si Fedro lo reemplaza. Años después, el maestro afirma que el valiente nunca retrocede. Fedro recuerda que retrocedió para evitar que un compañero cayera sobre una piedra. Admite que sentía miedo y no sabe qué habría hecho sin la piedra. Un muchacho pregunta qué hacer si mañana le ordenan mantenerse firme. Fedro le pregunta qué debería tener en cuenta antes de decidir. Ocupa así el lugar del maestro. §13 habla de los amigos y la verdad. El traslado al maestro es nuestro.',
 'Hipótesis abierta del proyecto. '+v.texto,...v.cambios,v.limite,
 'Exploramos las relaciones entre λόγος, ἀρετή y ἐνέργεια. El ejercicio podría revelar nuevas posibilidades de acción. El entusiasmo de Fedro solo sugiere un horizonte de semejanza con lo divino.',
 'Ética nicomáquea, Libro I. Traducción del proyecto con glosas griegas.'
 ].join('\n')
 const incluidos=[]
 for(const n of [45,32,51,52,13,33,27]){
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
 </style><div class="ia-bar ia-top"><div><small>De obedecer a decidir</small><h2 id="ia-titulo">Consultas IA</h2></div>${boton('cerrar','Cerrar ×')}</div><div class="ia-body"></div>`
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
  <details><summary>Qué recibe el modelo</summary><p>Tu pregunta, el historial de este diálogo, el caso de Fedro, nuestra hipótesis y la traducción de los §§ '+s.contexto.incluidos.join(', ')+'. Las respuestas del repaso quedan en el navegador. El diálogo usa la memoria temporal del banco de bots.</p></details>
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
// Identificadores narrativos independientes de la numeración de párrafos.
// El orden p0...p8 coincide con historiaFedro. El enlace se limita al paseo actual.
const hitosFedro=[
 ['escucha',-1],['lucha',0],['sueno',1],['pan',2],['deseo',2],
 ['decision',3],['turnos',3],['piedra',3],['maestro',3]
]
function guiaFedro(i){
 const partes=['Planteo','1 · La obra','2 · La disposición','3 · El deseo','4 · La decisión','Desenlace']
 return '<nav class="itinerario26" aria-label="Paradas de Fedro">'+partes.map((s,k)=>
 '<button class="btn" type="button" data-cierre="tramo-'+k+'"'+(i===k-1?' aria-current="step"':'')+'>'+s+'</button>').join('')+'</nav>'
}
function cierreFedro(vistos,revision,frases,esc){
 const primera=vistos.values().next().value
 const opcion=n=>'<blockquote>'+esc(frases[n])+'</blockquote>'
 return `<details class="balance26"><summary>Al volver a la primera escena, ¿qué cambió en tu juicio?</summary>
 <p>${primera==null?'Imaginá que solo viste volver a Fedro a la arena. ¿Qué podrías decirle?':'Esta fue la primera respuesta que exploraste.'}</p>
 ${primera==null?'':opcion(primera)}
 ${revision==null?'':('<p>Al reconsiderar el elogio exploraste esta respuesta.</p>'+opcion(revision))}
 <p>${primera!=null&&primera===revision?'Volviste a las mismas palabras. ¿Las dirías por las mismas razones?':'¿Qué sabés ahora de Fedro que entonces solo podías conjeturar? ¿Qué seguís sin saber?'}</p>
 <p><strong>Probá tu criterio en otro caso.</strong> Mañana el muchacho se mantiene firme. Al preguntarle por qué, responde «Porque Fedro me enseñó a decidir por mí mismo». ¿Qué le preguntarías para averiguar si ha aprendido a juzgar el peligro?</p>
 <p>Volvé a la piedra. El hecho de que hubiera peligro para el compañero y la posibilidad de que Fedro temiera por sí mismo pueden ser verdaderos a la vez. ¿Qué explicación de su acción estarías dispuesto a revisar?</p>
 <button type="button" class="btn" data-cierre="tramo-1">Volver a la lucha · §45</button>
 <button type="button" class="btn" data-cierre="consultas">Consultas IA · Repaso y diálogo</button></details>`
}
