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
import {PASEO_THEMES,startPaseo,checkPaseoStep,verifyPaseoAnswer,paseoChoices,nextPaseoStep,freePaseoStep,editorialPaseo} from '../lab/paseos.js';
export function createLabPaseosView(){
 const el=document.createElement('div');el.className='scrollable has-scroll nuc-view semantic-query-view paseo-view';
 const abort=new AbortController();let disposed=false,data=null,history=[],theme=null,pending=null,busy=false,local=false,remaining=null,error='',loading=true,stale=false,freeOpen=false,freeDraft='';
 if(!document.querySelector('link[data-paseos-styles]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/css/lab-paseos-n1u21.css';css.dataset.paseosStyles='1';document.head.appendChild(css);}
 const $=s=>el.querySelector(s);const last=()=>history.at(-1);
 const focus=()=>{const h=$('[data-paseo-focus]');h?.focus({preventScroll:true});h?.scrollIntoView({block:'nearest'});};
 function turnHtml(t,i){return `<article class="paseo-turn" aria-label="Paso ${i+1}"><div class="agora-semantic-turn"><div class="agora-semantic-question">${esc(t.step.question)}</div><div class="agora-semantic-answer" data-semantic-answer-text>${t.editorial?`<p>${esc(t.text)}</p><p class="paseo-note">${esc(t.limit)}</p>`:renderLLMMarkdown(t.text)}</div></div><p class="paseo-note">${t.editorial?'Lectura editorial · no es una respuesta de IA.':`Explicación generada · ${esc(t.model||'OpenRouter')} · no validada editorialmente.${t.incomplete?' Respuesta incompleta.':''}`}</p><details><summary>Leer los pasajes (${t.sources.length})</summary>${t.sources.map(renderSemanticSource).join('')}</details></article>`;}
 function render(){
  if(disposed)return;
  const t=last();let choices=null;if(t&&!pending&&!busy&&!stale)try{choices=paseoChoices(data,t,history);}catch(e){error=e.message;}
  el.innerHTML=`<main class="paseo-inner"><header class="paseo-head"><div><p class="paseo-note">Laboratorio · N1-U.21.1 · piloto</p><h1>Paseos</h1><p>Una pregunta, un paso, un nuevo camino.</p></div>${controlesTamanoLector()}</header>
  ${loading?'<p role="status">Preparando el texto de Aristóteles…</p>':!data?`<p role="alert">${esc(error)}</p>`:`<p class="paseo-note">${local?`Modo lectura · sin IA${remaining===0?' · cupo agotado':''}`:`Las explicaciones se generan con IA${Number.isInteger(remaining)?` · ${remaining} generaciones disponibles`:''}. Tu pregunta y las fuentes se envían al proveedor; pueden registrarse si está habilitada la auditoría.`}</p>
  ${!theme?`<h2 tabindex="-1" data-paseo-focus>¿Por dónde te gustaría empezar?</h2><div class="paseo-themes">${PASEO_THEMES.map(x=>`<button type="button" data-theme-id="${esc(x.id)}" ${busy?'disabled':''}><strong>${esc(x.title)}</strong><span>${esc(x.question)}</span></button>`).join('')}</div><button type="button" data-mode>${local?'Usar IA':'Pasear sin IA'}</button>`:`<div class="paseo-path"><strong>${esc(theme.title)}</strong><span>${history.length} ${history.length===1?'paso':'pasos'}</span><button type="button" data-restart ${busy||stale?'disabled':''}>Elegir otro tema</button></div>
  ${history.length>1?`<details class="paseo-history"><summary>Camino recorrido · ${history.length-1} pasos anteriores</summary>${history.slice(0,-1).map(turnHtml).join('')}</details>`:''}
  ${t?turnHtml(t,history.length-1):''}
  ${busy?`<p role="status" data-paseo-focus tabindex="-1">Preparando la explicación…</p>`:''}
  ${error?`<p role="alert">${esc(error)}</p>`:''}
  ${pending&&!busy?`<section class="paseo-actions"><h2 tabindex="-1" data-paseo-focus>No se completó este paso</h2><p>${esc(pending.question)}</p><button type="button" data-retry>Reintentar con IA</button>${pending.kind!=='libre'?'<button type="button" data-read>Seguir leyendo sin IA</button>':''}<button type="button" data-cancel>Volver</button></section>`:''}
  ${choices?`<section class="paseo-actions"><h2 tabindex="-1" data-paseo-focus>¿Por dónde seguimos?</h2>${choices.choices.map(c=>`<button type="button" data-next="${esc(c.to)}">${esc(c.question)}</button>`).join('')}${choices.free?`<button type="button" data-free ${local?'disabled':''}>Hacer mi propia pregunta</button>${local?'<p class="paseo-note">Para una pregunta libre, activá la IA.</p>':''}`:''}${freeOpen?`<form data-free-form><label>Tu pregunta sobre estos pasajes<textarea name="question" maxlength="1000" rows="3" required>${esc(freeDraft)}</textarea></label><button type="submit">Preguntar</button></form>`:''}${choices.horizons.length?`<details><summary>Más allá de este paseo</summary><p>Preguntas para otros textos, todavía pendientes de verificación.</p>${choices.horizons.map(h=>`<p>${esc(h.pregunta)} · ${esc(h.referencias.join('; '))}</p>`).join('')}</details>`:''}<button type="button" class="paseo-secondary" data-mode>${local?'Activar IA':'Continuar sin IA'}</button></section>`:''}`}`}</main>`;
  actualizarLectura(el);el.querySelectorAll('.paseo-turn').forEach(bindSemanticCitations);
 }
 async function walk(step,forceLocal=local){
  if(busy||disposed||stale)return;
  try{checkPaseoStep(data,step);}catch(e){error=e.message;render();return;}
  pending=step;busy=true;error='';freeOpen=false;render();focus();
  try{
   if(forceLocal){if(step.kind==='libre')throw Error('La pregunta libre requiere IA.');history.push(editorialPaseo(data,step));}
   else{
    const requestId=globalThis.crypto?.randomUUID?.()||`paseo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const response=await fetch('/api/llm/chat',{method:'POST',credentials:'same-origin',signal:abort.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'semantica',semanticPresentation:'paseo',requestId,question:step.question,revision:data.options.revision,semanticHash:data.options.textHash,semanticQuery:step.query,...(step.previousId?{semanticPreviousId:step.previousId}:{})})});
    const answer=await response.json();if(disposed)return;if(Number.isInteger(answer.remaining))remaining=answer.remaining;
    if(!response.ok){if(response.status===409){stale=true;pending=null;throw Error((answer.error||'El contexto ya no es válido.')+' Recargá Paseos antes de continuar.');}throw Error(answer.error||`No se pudo generar la explicación (HTTP ${response.status}).`);}
    const trace=verifyPaseoAnswer(data,step,answer);
    history.push({step,trace,text:answer.answer,sources:answer.sources,model:answer.model,incomplete:answer.incomplete,requestId});
    if(remaining===0)local=true;
   }
   pending=null;freeDraft='';
  }catch(e){if(!disposed)error=e.message;}finally{busy=false;if(!disposed){render();focus();}}
 }
 function choose(event){
  const b=event.target.closest('button');if(!b||!el.contains(b))return;
  if(b.hasAttribute('data-reader-font-step')){cambiarTamanoLector(el,Number(b.dataset.readerFontStep));return;}
  if(busy||!data||stale)return;
  try{
   if(b.dataset.themeId){const step=startPaseo(data,b.dataset.themeId);theme=PASEO_THEMES.find(x=>x.id===b.dataset.themeId);walk(step);}
   else if(b.hasAttribute('data-restart')){theme=null;history=[];pending=null;error='';freeOpen=false;freeDraft='';render();focus();}
   else if(b.hasAttribute('data-mode')){local=!local;freeOpen=false;error='';render();focus();}
   else if(b.dataset.next)walk(nextPaseoStep(data,last(),history,b.dataset.next));
   else if(b.hasAttribute('data-free')){freeOpen=true;render();$('[data-free-form] textarea')?.focus();}
   else if(b.hasAttribute('data-retry')&&pending){local=false;walk(pending,false);}
   else if(b.hasAttribute('data-read')&&pending){local=true;walk(pending,true);}
   else if(b.hasAttribute('data-cancel')){pending=null;error='';if(!history.length)theme=null;render();focus();}
  }catch(e){error=e.message;render();focus();}
 }
 function submit(event){if(!event.target.matches('[data-free-form]'))return;event.preventDefault();if(busy||local)return;freeDraft=event.target.elements.question.value;try{walk(freePaseoStep(data,last(),history,freeDraft));}catch(e){error=e.message;render();}}
 function input(event){if(event.target.matches('[data-free-form] textarea'))freeDraft=event.target.value;}
 const font=e=>actualizarLectura(el,e.detail?.value);
 el.addEventListener('click',choose);el.addEventListener('submit',submit);el.addEventListener('input',input);document.addEventListener('agora:reader-font-change',font);render();
 Promise.all([fetchLabJSON('/lab/n1u1935e-nucleos-semanticos.json',abort.signal),loadLabCorpus(abort.signal)]).then(async([pilot,{lectura,book}])=>{
  if(disposed)return;const graph=buildTagTrees(lectura),subs=new Set((lectura.tags?.unidades||[]).flatMap(u=>(u.subunidades||[]).map(s=>`${u.id}/${s.id}`)));const check=inspectNuclei(pilot,graph,book,subs);
  const contractIssues=[...inspectSemanticContract(pilot),...inspectHorizons(pilot),...inspectProposedSenses(pilot,graph).filter(s=>s.estado!=='propuesto')];
  const candidate={pilot,check,options:{revision:lectura.revision,textHash:lectura.sha256_texto,contractIssues,graphIssues:graph.issues,transitionNotes:TRANSITION_NOTES}};
  if(check.issues.length||contractIssues.length||graph.issues.length)throw Error('Hay incidencias de integridad del corpus. Paseos no está disponible.');
  const hashError=semanticHashStatus(candidate);if(hashError)throw Error(hashError);
  for(const t of PASEO_THEMES)startPaseo(candidate,t.id);
  // No se genera contenido al abrir. Consultar el cupo no consume crédito.
  try{const status=await fetchLabJSON('/api/llm/session',abort.signal);if(status.configured===false||status.remaining===0)local=true;if(Number.isInteger(status.remaining))remaining=status.remaining;}catch{/* El primer intento explicará el error del proveedor. */}
  if(disposed)return;data=candidate;loading=false;render();
 }).catch(e=>{if(!disposed){data=null;loading=false;error=e.message;render();}});
 return {el,destroy(){disposed=true;abort.abort();el.removeEventListener('click',choose);el.removeEventListener('submit',submit);el.removeEventListener('input',input);document.removeEventListener('agora:reader-font-change',font);}};
}
