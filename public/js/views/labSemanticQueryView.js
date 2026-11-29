import {esc} from '../ui.js';
import {fetchLabJSON,loadLabCorpus} from '../lab/labCorpus.js';
import {renderBilingualEvidence,renderSemanticSource,bindSemanticCitations} from '../lab/evidencePresentation.js';
import {renderLLMMarkdown} from '../lab/llmMarkdown.js';
import {controlesTamanoLector,actualizarLectura,cambiarTamanoLector} from '../reader/fontPreferences.js';
import {takeLabQuestion,transferLabQuestion,takeSemanticFocus,transferSemanticFocus} from '../lab/labQuestionTransfer.js';
import {buildTagTrees} from '../lab/tagTreesGraph.js';
import {inspectNuclei} from '../lab/semanticNuclei.js';
import {inspectSemanticContract,inspectProposedSenses} from '../lab/semanticContract.js';
import {inspectHorizons} from '../lab/semanticHorizon.js';
import {SEMANTIC_EXAMPLES,runSemanticQuery,buildSemanticContext} from '../lab/semanticQuery.js';
import {TRANSITION_NOTES} from '../lab/semanticReview.js';
import {downloadJSON} from '../lab/session.js';
import {semanticDialogueBlocker,semanticHashStatus} from '../lab/semanticDialogueReadiness.js';
import {groupSemanticRows,nucleusQuery,verifySemanticFocus} from '../lab/semanticResearch.js';
import {continuationChoices,prepareEditorialContinuation,renderContinuationChoices} from '../lab/semanticContinuations.js';
import {buildResearchSheetIndex,buildResearchMap,renderResearchMap,renderResearchMapDetail} from '../lab/semanticResearchMap.js';
import {buildSheetLinks} from '../../labo/js/vectorial-engine.js';
const manifest=m=>`<p><b>${esc(m.concepto)}${m.sentido?' #'+esc(m.sentido):''}</b>${m.sentido_candidato?' · candidato #'+esc(m.sentido_candidato):''} · ${m.expreso?'expreso':'implícito'}</p><p>${esc(m.determinacion)}</p>`;
function rowDetail(row){return `<div>${row.m?manifest(row.m):''}${row.relacion?`${manifest(row.a)}<p><b>${esc(row.relacion.rel)}</b> → ${esc(row.relacion.familia)} · ${esc(row.relacion.voz)} · ${esc(row.relacion.estado)}</p>${manifest(row.b)}<p>${esc(row.relacion.justificacion)}</p>`:''}${row.e?`<p>${esc(row.e.uid)} · ${esc(row.e.subunidad)} · §${esc(row.e.parrafo_local)}</p>`:''}${row.transicion?`<p><b>Continuación editorial (no deducción):</b> ${esc(row.transicion.pregunta)}</p><p>${esc(row.s.id)} · ${esc(row.s.formulacion)}</p><p>${esc(row.transicion.justificacion)}</p><p>Límite: ${esc(row.s.limite)}</p>${row.nota_editorial?`<p><small>${esc(row.nota_editorial.movimiento)}: ${esc(row.nota_editorial.nota)}</small></p>`:''}`:''}</div>`;}
function groupHtml(group,check){return `<article class="nuc-card"><h3>${esc(group.n.id)} · ${esc(group.n.unidad)}</h3><p>${esc(group.n.formulacion)}</p><small>${esc(group.n.voz)} · ${esc(group.n.estado)} · ${group.rows.length} filas</small>${group.rows.map(rowDetail).join('')}<details><summary>Límites y evidencias (${group.evidences.length} anclas)</summary><p>${esc(group.n.limite)}</p>${group.evidences.map(e=>`<details><summary>${esc(e.uid)} · EN I · ${esc(e.subunidad)} · §${esc(e.parrafo_local)}</summary><p lang="grc">${esc(e.gr_ancla)}</p><p>Contexto bilingüe del párrafo completo:</p>${renderBilingualEvidence(check.paragraphs.get(e.parrafo_local))}</details>`).join('')}</details><button type="button" data-open-nucleus="${esc(group.n.id)}">Explorar este núcleo en Articulaciones</button></article>`;}
export function createLabSemanticQueryView(){
 const el=document.createElement('div');el.className='scrollable has-scroll nuc-view semantic-query-view';const abort=new AbortController();let disposed=false,data=null,result=null,busy=false,loadState='loading',loadError='',continuation=null;
 if(!document.querySelector('link[data-nuclei-styles]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/css/lab-nuclei-n1u1935c.css';css.dataset.nucleiStyles='1';document.head.appendChild(css);}
 if(!document.querySelector('link[data-research-map-styles]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/css/lab-research-map-n1u204a.css';css.dataset.researchMapStyles='1';document.head.appendChild(css);}
 el.innerHTML=`<main class="nuc-inner"><nav><a href="#/lab">← Laboratorio</a> · <a href="#/lab/nucleos">Articulaciones semánticas</a></nav>${controlesTamanoLector()}<h1>Consultas semánticas · N1-U.20.4a</h1><p>Preguntá por el texto y explorá sus fundamentos, pasajes y fichas. No necesitás conocer Cypher para iniciar una investigación.</p><p data-status role="status">Cargando datos activos…</p><section class="nuc-card"><h2>Dialogar con las articulaciones</h2><p>Escribí tu pregunta y pulsá Preguntar. Si seleccionaste un contexto, podés dialogar con esas fuentes. El servidor verifica nuevamente los datos.</p><label>Pregunta del interlocutor<textarea data-question aria-describedby="semantic-dialogue-readiness" rows="3" maxlength="1000" style="width:100%"></textarea></label><p id="semantic-dialogue-readiness" data-readiness role="status">Cargando y verificando el corpus…</p><p data-context-summary class="nuc-note" role="status"></p><p class="research-actions"><button type="button" data-auto class="research-primary">Preguntar · selección automática</button> <button type="button" data-dialogue>Dialogar con esta consulta</button> <button type="button" data-transfer>Trasladar pregunta a Recuperación</button></p><p class="nuc-note">OpenRouter: una llamada en modo manual, hasta dos en automático. La pregunta y el contexto recuperado se envían al proveedor; el registro editorial existente puede guardar la interacción si está habilitado.</p><p role="status" data-dialogue-status aria-live="polite"></p><p data-continuation role="status"></p><button type="button" data-new-research>Iniciar nueva investigación</button><details class="nuc-card" data-query-panel><summary>Consulta avanzada · Cypher y resultados</summary><label>Ejemplos <select data-example>${SEMANTIC_EXAMPLES.map(([name],i)=>`<option value="${i}">${esc(name)}</option>`).join('')}</select></label><p><label>Patrón de consulta<br><textarea data-query rows="5" maxlength="1500" spellcheck="false" style="width:100%">${esc(SEMANTIC_EXAMPLES[0][1])}</textarea></label></p><button type="button" data-run disabled>Consultar</button><p role="alert" data-error></p><section data-results aria-live="polite"></section></details><section data-answer aria-live="polite"></section><details><summary>Expediente técnico (opcional)</summary><p>Exportación JSON local para revisión; no genera una respuesta ni se envía al proveedor.</p><button type="button" data-export disabled>Exportar contexto JSON</button><p role="status" data-export-status></p></details></section></main>`;
 const $=s=>el.querySelector(s);
 const onFont=e=>actualizarLectura(el,e.detail?.value);
 document.addEventListener('agora:reader-font-change',onFont);
 el.querySelectorAll('[data-reader-font-step]').forEach(b=>b.addEventListener('click',()=>cambiarTamanoLector(el,Number(b.dataset.readerFontStep))));
 actualizarLectura(el);
 const focus=takeSemanticFocus('consultas-semanticas');
 const draft=takeLabQuestion('consultas-semanticas');
 if(draft){$('[data-question]').value=draft;$('[data-dialogue-status]').textContent='Pregunta trasladada. Revisala antes de generar una respuesta.';}
 $('[data-transfer]').addEventListener('click',()=>{try{transferLabQuestion('consultas',$('[data-question]').value);}catch(e){$('[data-dialogue-status]').textContent=e.message;}});
 const blocker=(automatic)=>semanticDialogueBlocker({loadState,loadError,data,result,automatic});
 const updateReadiness=()=>{const reason=blocker(true),manual=blocker(false);$('[data-readiness]').textContent=reason|| (manual?'Corpus verificado. Podés preguntar en modo automático. '+(result?manual:'Para elegir las fuentes manualmente, abrí Consulta avanzada.'):'Corpus verificado. Podés dialogar con el contexto preparado.');$('[data-export]').disabled=busy||!!manual;$('[data-context-summary]').textContent=result?`Contexto preparado: ${result.rows.length} de ${result.total} filas. Revisá las fuentes en Consulta avanzada.`:'';$('[data-auto]').classList.toggle('research-primary',!!manual);$('[data-dialogue]').classList.toggle('research-primary',!manual);};
 const setContinuation=value=>{continuation=value;$('[data-continuation]').textContent=value?'Continuación preparada: mismas fuentes del turno seleccionado. Escribí tu nueva pregunta y usá el botón manual.':'';$('[data-dialogue]').textContent=value?'Continuar con estas fuentes':'Dialogar con esta consulta';};
 const reset=()=>{result=null;setContinuation(null);$('[data-results]').innerHTML='';$('[data-dialogue-status]').textContent='';$('[data-error]').textContent='';$('[data-export-status]').textContent='';updateReadiness();};
 function execute(query){reset();try{result=runSemanticQuery(query,data.pilot,data.check,data.options);const groups=groupSemanticRows(result.rows);$('[data-results]').innerHTML=`<h2>${result.rows.length} de ${result.total} filas · ${groups.length} núcleos visibles</h2>${result.truncado?'<p>Resultados limitados por LIMIT.</p>':''}${groups.map(g=>groupHtml(g,data.check)).join('')||'<p>No hay manifestaciones registradas para esta consulta.</p>'}`;updateReadiness();return true;}catch(e){result=null;$('[data-error]').textContent=e.message;$('[data-dialogue-status]').textContent=e.message;updateReadiness();return false;}}
 $('[data-example]').addEventListener('change',e=>{$('[data-query]').value=SEMANTIC_EXAMPLES[Number(e.target.value)][1];reset();});
 $('[data-query]').addEventListener('input',reset);
 $('[data-run]').addEventListener('click',()=>execute($('[data-query]').value));
 $('[data-new-research]').addEventListener('click',()=>{if(busy)return;setContinuation(null);$('[data-answer]').replaceChildren();$('[data-question]').value='';$('[data-dialogue-status]').textContent='Nueva investigación. El cupo de la sesión no se reinicia.';});
 $('[data-results]').addEventListener('click',e=>{const b=e.target.closest('[data-open-nucleus]');if(!b||busy)return;try{const ctx={id:b.dataset.openNucleus,revision:data.options.revision,textHash:data.options.textHash,question:$('[data-question]').value};verifySemanticFocus(ctx,{...data.options,pilot:data.pilot,check:data.check});transferSemanticFocus('nucleos',ctx);}catch(err){$('[data-error]').textContent=err.message;}});
 $('[data-export]').addEventListener('click',()=>{try{if(!result)throw Error('Ejecutá una consulta primero.');const packet=buildSemanticContext(result,data.check,$('[data-question]').value);downloadJSON(packet,'agora-contexto-semantico.json');$('[data-export-status]').textContent='Expediente preparado para revisión; no se envió al LLM.';}catch(e){$('[data-export-status]').textContent=e.message;}});
 async function dialogue(automatic){
  if(busy)return;
  if(automatic&&continuation){setContinuation(null);}
  const previousId=continuation?.id;
  const reason=blocker(automatic);if(reason){$('[data-dialogue-status]').textContent=reason;return;}
  const question=$('[data-question]').value.trim();if(!question){$('[data-dialogue-status]').textContent='Escribí una pregunta.';$('[data-question]').focus();return;}
  if(!automatic){try{buildSemanticContext(result,data.check,question);}catch(e){$('[data-dialogue-status]').textContent=e.message;return;}}
  busy=true;const controls=['[data-example]','[data-query]','[data-run]','[data-question]','[data-dialogue]','[data-auto]','[data-transfer]','[data-export]','[data-new-research]'];const previous=controls.map(s=>$(s).disabled);controls.forEach(s=>$(s).disabled=true);
  $('[data-dialogue-status]').textContent=automatic?'Seleccionando consulta y verificando evidencias…':'Reconstruyendo el contexto y generando respuesta…';
  try{
   const requestId=globalThis.crypto?.randomUUID?.()||`sem-${Date.now()}-${Math.random().toString(36).slice(2)}`;
   const response=await fetch('/api/llm/chat',{method:'POST',credentials:'same-origin',signal:abort.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'semantica',requestId,question,revision:data.options.revision,semanticHash:data.options.textHash,...(automatic?{}:{semanticQuery:result.query,...(previousId?{semanticPreviousId:previousId}:{})})})});
   let answer;try{answer=await response.json();}catch{throw Error(`El servidor devolvió una respuesta no JSON (HTTP ${response.status}). Revisá que Express esté actualizado.`);}if(disposed)return;if(!response.ok)throw Error(`HTTP ${response.status}: ${answer.error||'No se pudo completar el diálogo.'}`);
   const trace=answer.graphTrace;if(trace?.schema!=='agora.semantic-dialogue.v1'||!answer.answer)throw Error('Respuesta semántica incompleta.');
   if(previousId&&trace.antecedente!==previousId)throw Error('El servidor no confirmó el antecedente. Reiniciá Express con N1-U.20.3b.');
   const turn=document.createElement('article');turn.className='nuc-card';turn.innerHTML=`<h3>Respuesta del interlocutor</h3><p class="nuc-note">Generada por ${esc(answer.model||'OpenRouter')}; no validada filosóficamente.${answer.incomplete?' Respuesta incompleta.':''}</p><div class="agora-semantic-turn"><div class="agora-semantic-question">${esc(question)}</div><div class="agora-semantic-answer" data-semantic-answer-text>${renderLLMMarkdown(answer.answer)}</div></div><details><summary>Consulta y fuentes utilizadas (${esc(answer.sources?.length||0)})</summary><pre style="white-space:pre-wrap">${esc(trace.consulta)}</pre><p>${esc(trace.filas)} de ${esc(trace.total)} filas · ${esc(trace.modo)}${trace.antecedente?' · continuación de un turno anterior':''}</p>${(answer.sources||[]).map(renderSemanticSource).join('')}</details><button type="button" data-continue-turn>Continuar sobre estas fuentes</button>`;
   $('[data-answer]').append(turn);bindSemanticCitations(turn);setContinuation(null);
   turn.querySelector('[data-continue-turn]').addEventListener('click',()=>{if(busy)return;$('[data-query]').value=trace.consulta;if(execute(trace.consulta)){setContinuation({id:requestId});$('[data-question]').value='';$('[data-question]').focus();}});
   // El mapa no envía datos al proveedor; se reconstruye desde el turno verificado.
   const mapArea=document.createElement('section');turn.append(mapArea);
   try{
    const map=buildResearchMap(data,trace,answer.revision);
    mapArea.innerHTML=renderResearchMap(map,esc);
    const select=id=>{
      if(!map.nodes.some(n=>n.id===id))return;
      mapArea.querySelectorAll('[data-map-node]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mapNode===id)));
      mapArea.querySelector('[data-map-detail]').innerHTML=renderResearchMapDetail(map,id,data.check,esc);
    };
    select(map.nodes[0].id);
    mapArea.addEventListener('click',e=>{
      const node=e.target.closest('[data-map-node]');if(node){select(node.dataset.mapNode);return;}
      const b=e.target.closest('[data-map-investigate]');if(!b||busy||disposed)return;
      try{
        const id=b.dataset.mapInvestigate;
        if(!map.nodes.some(n=>n.id===id))throw Error('El núcleo no pertenece a este turno.');
        verifySemanticFocus({id,revision:answer.revision,textHash:trace.sha256},{...data.options,pilot:data.pilot,check:data.check});
        const query=nucleusQuery(id);$('[data-query]').value=query;
        if(!execute(query))return;
        $('[data-question]').value=question;
        $('[data-dialogue-status]').textContent='Contexto del núcleo '+id+' preparado. Revisá o reformulá la pregunta; pulsá Dialogar con esta consulta. No se envía el antecedente.';
        $('[data-question]').focus();
      }catch(err){$('[data-dialogue-status]').textContent=err.message;}
    });
   }catch(err){mapArea.textContent='Mapa no disponible: '+err.message;}
   // Las opciones son locales y se reconstruyen a partir del alcance del turno.
   const editorial=document.createElement('section');turn.append(editorial);
   try{
    editorial.innerHTML=renderContinuationChoices(continuationChoices(data,trace,answer.revision),esc);
    editorial.addEventListener('click',e=>{
     const b=e.target.closest('[data-editorial-from][data-editorial-to]');if(!b||busy||disposed)return;
     try{
      const next=prepareEditorialContinuation(data,trace,answer.revision,b.dataset.editorialFrom,b.dataset.editorialTo);
      $('[data-query]').value=next.query;
      if(!execute(next.query))return;
      $('[data-question]').value=next.question;
      $('[data-dialogue-status]').textContent='Nueva consulta editorial '+next.from+' → '+next.to+'. Se recuperaron ambos núcleos; revisá la pregunta y pulsá Dialogar con esta consulta. No se enviará el antecedente como historial.';
      $('[data-question]').focus();
     }catch(err){$('[data-dialogue-status]').textContent=err.message;}
    });
   }catch(err){editorial.textContent='Continuaciones no disponibles: '+err.message;}
   $('[data-dialogue-status]').textContent=`Consulta terminada. ${Number.isInteger(answer.remaining)?'Generaciones restantes: '+answer.remaining+'.':''}`;
  }catch(e){if(!disposed)$('[data-dialogue-status]').textContent=e.message;}finally{busy=false;if(!disposed){controls.forEach((s,i)=>$(s).disabled=previous[i]);updateReadiness();}}
 }
 $('[data-dialogue]').addEventListener('click',()=>dialogue(false));$('[data-auto]').addEventListener('click',()=>dialogue(true));
 $('[data-question]').addEventListener('input',()=>{$('[data-dialogue-status]').textContent='';});
 Promise.all([fetchLabJSON('/lab/n1u1935e-nucleos-semanticos.json',abort.signal),loadLabCorpus(abort.signal),...['n1u5-fichas-explicativas','n1u6-puentes-explicativos','n1u7-fichas-red-piloto'].map(n=>fetchLabJSON(`/lab/${n}.json`,abort.signal).catch(()=>null))]).then(([pilot,{lectura,book},...sheetFiles])=>{
  if(disposed)return;
  // El texto y el hash proceden de la misma instantánea que usa el backend LLM.
  // No depender de Web Crypto (no disponible en HTTP sobre IP de red local).
  const graph=buildTagTrees(lectura);
  const subs=new Set((lectura.tags?.unidades||[]).flatMap(u=>(u.subunidades||[]).map(s=>`${u.id}/${s.id}`)));
  const check=inspectNuclei(pilot,graph,book,subs);
  const contractIssues=[...inspectSemanticContract(pilot),...inspectHorizons(pilot),...inspectProposedSenses(pilot,graph).filter(s=>s.estado!=='propuesto').map(s=>({id:s.id,message:s.estado}))];
  const textHash=lectura.sha256_texto??null;
  data={pilot,check,sheetIndex:buildResearchSheetIndex(lectura,sheetFiles,buildSheetLinks),options:{revision:lectura.revision,textHash,contractIssues,graphIssues:graph.issues,transitionNotes:TRANSITION_NOTES}};
  const issues=[...check.issues,...contractIssues,...graph.issues];
  if(issues.length){loadState='error';loadError=`${issues.length} incidencias de integridad; consulta y diálogo bloqueados.`;$('[data-status]').textContent=loadError;$('[data-results]').textContent=issues.slice(0,20).map(i=>`${i.id||i.tipo}: ${i.message||i.referencia||i.desde||''}`).join(' · ');updateReadiness();return;}
  loadState='ready';
  $('[data-status]').textContent=`Referencias verificadas en párrafo. ${lectura.revision===pilot.revision_catalogo?'Revisión original.':'Revisión activa distinta de la histórica.'} ${semanticHashStatus(data)||'SHA-256 del servidor coincide con el catálogo.'}`;
  $('[data-run]').disabled=false;updateReadiness();
  if(focus){try{verifySemanticFocus(focus,{...data.options,pilot,check});$('[data-query]').value=nucleusQuery(focus.id);$('[data-question]').value=focus.question;if(!execute($('[data-query]').value))throw Error('No se pudo recuperar la evidencia del núcleo trasladado.');$('[data-dialogue-status]').textContent='Núcleo trasladado: '+focus.id+'. Evidencias recuperadas localmente; revisá la pregunta antes de generar.';}catch(e){$('[data-dialogue-status]').textContent=e.message;}}
 }).catch(e=>{if(!disposed){loadState='error';loadError=e.message;$('[data-status]').textContent=e.message;updateReadiness();}});
 return {el,destroy(){disposed=true;abort.abort();document.removeEventListener('agora:reader-font-change',onFont);}};
}
