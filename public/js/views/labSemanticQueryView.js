import {esc} from '../ui.js';
import {parseBook} from '../reader/text.js';
import {buildTagTrees} from '../lab/tagTreesGraph.js';
import {inspectNuclei} from '../lab/semanticNuclei.js';
import {inspectSemanticContract,inspectProposedSenses} from '../lab/semanticContract.js';
import {inspectHorizons} from '../lab/semanticHorizon.js';
import {SEMANTIC_EXAMPLES,runSemanticQuery,buildSemanticContext} from '../lab/semanticQuery.js';
import {TRANSITION_NOTES} from '../lab/semanticReview.js';
import {downloadJSON} from '../lab/session.js';
import {semanticDialogueBlocker,semanticHashStatus} from '../lab/semanticDialogueReadiness.js';
const get=async(url,signal)=>{const r=await fetch(url,{cache:'no-store',signal});if(!r.ok)throw Error(`${url}: HTTP ${r.status}`);return r.json();};
const manifest=m=>`<p><b>${esc(m.concepto)}${m.sentido?' #'+esc(m.sentido):''}</b>${m.sentido_candidato?' · candidato #'+esc(m.sentido_candidato):''} · ${m.expreso?'expreso':'implícito'}</p><p>${esc(m.determinacion)}</p>`;
function rowHtml(row,check){return `<article class="nuc-card"><h3>${esc(row.n.id)} · ${esc(row.n.unidad)}</h3><p>${esc(row.n.formulacion)}</p><small>${esc(row.n.voz)} · ${esc(row.n.estado)}</small>${row.m?manifest(row.m):''}${row.relacion?`${manifest(row.a)}<p><b>${esc(row.relacion.rel)}</b> → ${esc(row.relacion.familia)} · ${esc(row.relacion.voz)} · ${esc(row.relacion.estado)}</p>${manifest(row.b)}<p>${esc(row.relacion.justificacion)}</p>`:''}${row.transicion?`<p><b>Continuación editorial (no deducción):</b> ${esc(row.transicion.pregunta)}</p><p>${esc(row.s.id)} · ${esc(row.s.formulacion)}</p><p>${esc(row.transicion.justificacion)}</p>${row.nota_editorial?`<p><small>${esc(row.nota_editorial.movimiento)}: ${esc(row.nota_editorial.nota)}</small></p>`:''}`:''}<details><summary>Límites y evidencias</summary><p>${esc(row.n.limite)}</p>${row.s?`<p>${esc(row.s.limite)}</p>`:''}${[...row.evidencias,...(row.evidencias_destino||[])].map(e=>{const p=check.paragraphs.get(e.parrafo_local);return `<details><summary>${esc(e.uid)} · EN I · ${esc(e.subunidad)} · §${esc(e.parrafo_local)}</summary><p lang="grc">${esc(e.gr_ancla)}</p><p>Contexto bilingüe del párrafo completo:</p><p>${esc(p.es)}</p><p lang="grc">${esc(p.gr)}</p></details>`}).join('')}</details></article>`;}
export function createLabSemanticQueryView(){
 const el=document.createElement('div');el.className='scrollable has-scroll nuc-view';const abort=new AbortController();let disposed=false,data=null,result=null,busy=false,loadState='loading',loadError='';
 if(!document.querySelector('link[data-nuclei-styles]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/css/lab-nuclei-n1u1935c.css';css.dataset.nucleiStyles='1';document.head.appendChild(css);}
 el.innerHTML=`<main class="nuc-inner"><nav><a href="#/lab">← Laboratorio</a> · <a href="#/lab/nucleos">Articulaciones semánticas</a></nav><h1>Consultas semánticas · N1-U.19.3.6b.1</h1><p>Subconjunto de Cypher de solo lectura. Las consultas son locales; el diálogo llama a OpenRouter solo si lo solicitás. Conserva las voces y los estados editoriales.</p><p data-status role="status">Cargando datos activos…</p><section class="nuc-card"><label>Ejemplos <select data-example>${SEMANTIC_EXAMPLES.map(([name],i)=>`<option value="${i}">${esc(name)}</option>`).join('')}</select></label><p><label>Patrón de consulta<br><textarea data-query rows="5" maxlength="1500" spellcheck="false" style="width:100%">${esc(SEMANTIC_EXAMPLES[0][1])}</textarea></label></p><button type="button" data-run disabled>Consultar</button><p role="alert" data-error></p></section><section data-results aria-live="polite"></section><section class="nuc-card"><h2>Dialogar con las articulaciones</h2><p>Escribí tu pregunta. Podés dialogar sobre una consulta que hayas ejecutado o pedir al modelo que elija un patrón. El servidor verifica nuevamente los datos antes de generar la respuesta.</p><label>Pregunta del interlocutor<textarea data-question aria-describedby="semantic-dialogue-readiness" rows="3" maxlength="1000" style="width:100%"></textarea></label><p id="semantic-dialogue-readiness" data-readiness role="status">Cargando y verificando el corpus…</p><p><button type="button" data-dialogue>Dialogar con esta consulta</button> <button type="button" data-auto>Elegir consulta y dialogar</button></p><p class="nuc-note">OpenRouter: una llamada en modo manual, hasta dos en automático. La pregunta y el contexto recuperado se envían al proveedor; el registro editorial existente puede guardar la interacción si está habilitado.</p><p role="status" data-dialogue-status aria-live="polite"></p><section data-answer aria-live="polite"></section><details><summary>Expediente técnico (opcional)</summary><p>Exportación JSON local para revisión; no genera una respuesta ni se envía al proveedor.</p><button type="button" data-export disabled>Exportar contexto JSON</button><p role="status" data-export-status></p></details></section></main>`;
 const $=s=>el.querySelector(s);
 const blocker=(automatic)=>semanticDialogueBlocker({loadState,loadError,data,result,automatic});
 const updateReadiness=()=>{const reason=blocker(true),manual=blocker(false);$('[data-readiness]').textContent=reason|| (manual?'Corpus verificado. Modo automático disponible. Modo manual: '+manual:'Corpus verificado. Podés usar ambas modalidades.');$('[data-export]').disabled=busy||!!manual;};
 const reset=()=>{result=null;$('[data-results]').innerHTML='';$('[data-answer]').innerHTML='';$('[data-dialogue-status]').textContent='';$('[data-error]').textContent='';$('[data-export-status]').textContent='';updateReadiness();};
 $('[data-example]').addEventListener('change',e=>{$('[data-query]').value=SEMANTIC_EXAMPLES[Number(e.target.value)][1];reset();});
 $('[data-query]').addEventListener('input',reset);
 $('[data-run]').addEventListener('click',()=>{reset();try{result=runSemanticQuery($('[data-query]').value,data.pilot,data.check,data.options);$('[data-results]').innerHTML=`<h2>${result.rows.length} de ${result.total} resultados</h2>${result.truncado?'<p>Resultados limitados por LIMIT.</p>':''}${result.rows.map(r=>rowHtml(r,data.check)).join('')||'<p>No hay manifestaciones registradas para esta consulta.</p>'}`;updateReadiness();}catch(e){result=null;$('[data-error]').textContent=e.message;updateReadiness();}});
 $('[data-export]').addEventListener('click',()=>{try{if(!result)throw Error('Ejecutá una consulta primero.');const packet=buildSemanticContext(result,data.check,$('[data-question]').value);downloadJSON(packet,'agora-contexto-semantico.json');$('[data-export-status]').textContent='Expediente preparado para revisión; no se envió al LLM.';}catch(e){$('[data-export-status]').textContent=e.message;}});
 async function dialogue(automatic){
  if(busy)return;
  const reason=blocker(automatic);if(reason){$('[data-dialogue-status]').textContent=reason;return;}
  const question=$('[data-question]').value.trim();if(!question){$('[data-dialogue-status]').textContent='Escribí una pregunta.';$('[data-question]').focus();return;}
  if(!automatic){try{buildSemanticContext(result,data.check,question);}catch(e){$('[data-dialogue-status]').textContent=e.message;return;}}
  busy=true;const controls=['[data-example]','[data-query]','[data-run]','[data-question]','[data-dialogue]','[data-auto]','[data-export]'];const previous=controls.map(s=>$(s).disabled);controls.forEach(s=>$(s).disabled=true);
  $('[data-answer]').innerHTML='';$('[data-dialogue-status]').textContent=automatic?'Seleccionando consulta y verificando evidencias…':'Reconstruyendo el contexto y generando respuesta…';
  try{
   const requestId=globalThis.crypto?.randomUUID?.()||`sem-${Date.now()}-${Math.random().toString(36).slice(2)}`;
   const response=await fetch('/api/llm/chat',{method:'POST',credentials:'same-origin',signal:abort.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'semantica',requestId,question,revision:data.options.revision,semanticHash:data.options.textHash,...(automatic?{}:{semanticQuery:result.query})})});
   let answer;try{answer=await response.json();}catch{throw Error(`El servidor devolvió una respuesta no JSON (HTTP ${response.status}). Revisá que Express esté actualizado.`);}if(disposed)return;if(!response.ok)throw Error(`HTTP ${response.status}: ${answer.error||'No se pudo completar el diálogo.'}`);
   const trace=answer.graphTrace;if(trace?.schema!=='agora.semantic-dialogue.v1'||!answer.answer)throw Error('Respuesta semántica incompleta.');
   $('[data-answer]').innerHTML=`<h3>Respuesta del interlocutor</h3><p class="nuc-note">Generada por ${esc(answer.model||'OpenRouter')}; no validada filosóficamente.${answer.incomplete?' Respuesta incompleta.':''}</p><div style="white-space:pre-wrap">${esc(answer.answer)}</div><details><summary>Consulta y fuentes utilizadas (${esc(answer.sources?.length||0)})</summary><pre style="white-space:pre-wrap">${esc(trace.consulta)}</pre><p>${esc(trace.filas)} de ${esc(trace.total)} filas · ${esc(trace.modo)}</p>${(answer.sources||[]).map(p=>`<details><summary>[${esc(p.label)}] ${esc(p.reference)}</summary><p>${esc(p.es)}</p><p lang="grc">${esc(p.gr)}</p></details>`).join('')}</details>`;
   $('[data-dialogue-status]').textContent=`Consulta terminada. ${Number.isInteger(answer.remaining)?'Generaciones restantes: '+answer.remaining+'.':''}`;
  }catch(e){if(!disposed)$('[data-dialogue-status]').textContent=e.message;}finally{busy=false;if(!disposed){controls.forEach((s,i)=>$(s).disabled=previous[i]);updateReadiness();}}
 }
 $('[data-dialogue]').addEventListener('click',()=>dialogue(false));$('[data-auto]').addEventListener('click',()=>dialogue(true));
 $('[data-question]').addEventListener('input',()=>{$('[data-answer]').innerHTML='';$('[data-dialogue-status]').textContent='';});
 Promise.all([get('/lab/n1u1935e-nucleos-semanticos.json',abort.signal),get('/api/labo/lectura',abort.signal)]).then(([pilot,lectura])=>{
  if(disposed)return;
  // El texto y el hash proceden de la misma instantánea que usa el backend LLM.
  // No depender de Web Crypto (no disponible en HTTP sobre IP de red local).
  if(typeof lectura.txt!=='string'||!lectura.txt.trim())throw Error('La API de lectura no devolvió el texto bilingüe.');
  const book=parseBook(lectura.txt),ids=book.chapters.flatMap(c=>c.paragraphs.map(p=>p.number));
  if(new Set(ids).size!==ids.length)throw Error('Identidad de párrafo ambigua en el Libro I.');
  const graph=buildTagTrees(lectura);
  const subs=new Set((lectura.tags?.unidades||[]).flatMap(u=>(u.subunidades||[]).map(s=>`${u.id}/${s.id}`)));
  const check=inspectNuclei(pilot,graph,book,subs);
  const contractIssues=[...inspectSemanticContract(pilot),...inspectHorizons(pilot),...inspectProposedSenses(pilot,graph).filter(s=>s.estado!=='propuesto').map(s=>({id:s.id,message:s.estado}))];
  const textHash=lectura.sha256_texto??null;
  data={pilot,check,options:{revision:lectura.revision,textHash,contractIssues,graphIssues:graph.issues,transitionNotes:TRANSITION_NOTES}};
  const issues=[...check.issues,...contractIssues,...graph.issues];
  if(issues.length){loadState='error';loadError=`${issues.length} incidencias de integridad; consulta y diálogo bloqueados.`;$('[data-status]').textContent=loadError;$('[data-results]').textContent=issues.slice(0,20).map(i=>`${i.id||i.tipo}: ${i.message||i.referencia||i.desde||''}`).join(' · ');updateReadiness();return;}
  loadState='ready';
  $('[data-status]').textContent=`Referencias verificadas en párrafo. ${lectura.revision===pilot.revision_catalogo?'Revisión original.':'Revisión activa distinta de la histórica.'} ${semanticHashStatus(data)||'SHA-256 del servidor coincide con el catálogo.'}`;
  $('[data-run]').disabled=false;updateReadiness();
 }).catch(e=>{if(!disposed){loadState='error';loadError=e.message;$('[data-status]').textContent=e.message;updateReadiness();}});
 return {el,destroy(){disposed=true;abort.abort();}};
}
