import {CRITERIA,RATINGS,MAX_REVIEW_FILES,MAX_REVIEW_BYTES,normalizeReview,comparisonNotes,buildEvaluation} from '../lab/philosophyEvaluation.js';
import {downloadJSON} from '../lab/session.js';
export function createLabEvaluationView(){
 const el=document.createElement('div');el.className='view-lab scrollable has-scroll';
 el.innerHTML=`<main class="lab__inner"><header class="lab-exp__header"><p class="hint">N1-U.22.3 · Piloto</p><h1>Evaluación filosófica y conversacional</h1><p>Evaluá la comprensión, la fundamentación, la conversación y el deseo de volver al texto. No hay ranking automático ni aprobación editorial.</p></header><section class="lab-card"><label>Importar pruebas JSON del Banco de bots o paseos exportados <input type="file" accept=".json,application/json" multiple data-import></label><p class="hint">Hasta seis archivos de 2 MB. Solo se procesan en esta vista; no se guardan ni se envían a un proveedor. Al salir se pierde la evaluación si no la descargaste.</p><label><input type="checkbox" data-blind checked> Ocultar etiquetas de modelo durante la lectura (no anonimiza el contenido)</label><p data-status role="status"></p><button type="button" class="lab-btn" data-clear>Vaciar evaluación</button></section><section data-compare class="lab-card" hidden></section><section data-cases></section><section class="lab-card"><label>Observación comparativa / próxima pregunta<textarea data-observation maxlength="4000" rows="4" style="width:100%"></textarea></label><button type="button" class="lab-btn" data-export disabled>Descargar evaluación JSON</button><p class="hint">La descarga incluye los textos y configuraciones originales, que pueden contener preguntas propias. Revisá antes de compartir.</p></section></main>`;
 const q=s=>el.querySelector(s),host=q('[data-cases]'),compare=q('[data-compare]'),status=q('[data-status]'),input=q('[data-import]'),blind=q('[data-blind]');
 let records=[],ratings=[],notes=[],alive=true,loading=false;
 const make=(tag,text,parent)=>{const n=document.createElement(tag);if(text!==null)n.textContent=text;parent?.append(n);return n;};
 const pre=(text,parent)=>{const n=make('pre',text,parent);n.style.whiteSpace='pre-wrap';n.style.overflowWrap='anywhere';return n;};
 const detail=(label,parent)=>{const d=make('details',null,parent);make('summary',label,d);return d;};
 function render(){
  host.replaceChildren();compare.replaceChildren();compare.hidden=records.length<2;q('[data-export]').disabled=!records.length;
  if(records.length>1){make('h2','Comparabilidad de las pruebas',compare);records.slice(1).forEach((r,i)=>make('p',`A / ${String.fromCharCode(66+i)}: ${comparisonNotes(records[0],r).join(' ')}`,compare));}
  records.forEach((r,i)=>{
   const a=make('article',null,host);a.className='lab-card';make('h2',`Prueba ${String.fromCharCode(65+i)} · ${r.kind==='bot'?'Banco de bots':'Paseo'}`,a);
   if(!blind.checked)make('p',`Modelo: ${r.model} · ${r.format}`,a);else make('p',r.format,a);
   if(!r.complete)make('p','Salida marcada incompleta o no válida; evaluar con cautela.',a);
   if(r.history)make('p','Esta exportación contiene un turno con antecedentes, no la conversación completa.',a);
   for(const [j,t] of r.turns.entries()){make('h3',`${j+1}. ${t.question}`,a);pre(t.answer,a);if(t.sources?.length){const d=detail('Material documental incluido en la exportación',a);for(const s of t.sources){if(!s||typeof s!=='object')continue;make('p',[s.label,s.id,s.author,s.work,s.reference].filter(Boolean).join(' · '),d);pre([s.es,s.gr,s.text].filter(Boolean).join('\n\n'),d);}}}
   if(r.kind==='paseo'&&r.raw.visibleGraph){const g=r.raw.visibleGraph;make('p',`Grafo visible en la exportación: ${Array.isArray(g.nodes)?g.nodes.length:'—'} nodos · ${Array.isArray(g.edges)?g.edges.length:'—'} aristas. La cantidad no mide la calidad.`,a);const d=detail('Nodos y relaciones visibles (sin reconstruir la cámara)',a);pre(JSON.stringify(g,null,2),d);}
   if(r.kind==='paseo'&&r.raw.conclusion){const d=detail('Cuaderno de investigación del paseo',a);pre(JSON.stringify(r.raw.conclusion.conclusion,null,2),d);}
   if(!blind.checked){const d=detail('Registro original y traza técnica',a);pre(JSON.stringify(r.raw,null,2),d);}
   make('h3','Evaluación manual',a);
   for(const [id,label,desc] of CRITERIA){const field=make('div',null,a);field.style.marginBottom='.8rem';const lab=make('label',label+' ',field);const sel=make('select',null,lab);for(const [v,t] of RATINGS){const opt=make('option',t,sel);opt.value=v;}sel.value=ratings[i]?.[id]??'';sel.onchange=()=>{ratings[i][id]=sel.value;};make('p',desc,field).className='hint';}
   const label=make('label','Observaciones concretas: pasaje, distinción, arista o pregunta que justifica tu evaluación',a);const ta=make('textarea',null,label);ta.rows=4;ta.maxLength=4000;ta.style.width='100%';ta.value=notes[i]||'';ta.oninput=()=>{notes[i]=ta.value;};
   const remove=make('button','Quitar prueba',a);remove.type='button';remove.onclick=()=>{records.splice(i,1);ratings.splice(i,1);notes.splice(i,1);render();};
  });
 }
 input.onchange=async()=>{if(loading)return;loading=true;input.disabled=true;const errors=[];try{for(const file of [...input.files]){if(!alive)return;if(records.length>=MAX_REVIEW_FILES){errors.push('Límite de seis pruebas alcanzado.');break;}try{if(file.size>MAX_REVIEW_BYTES)throw Error('Supera 2 MB.');const data=JSON.parse(await file.text());if(!alive)return;const r=normalizeReview(data);records.push(r);ratings.push({});notes.push('');}catch(e){errors.push(file.name+': '+e.message);}}if(alive){render();status.textContent=records.length+' pruebas cargadas. '+errors.join(' ');}}finally{loading=false;if(alive){input.disabled=false;input.value='';}}};
 blind.onchange=render;
 q('[data-clear]').onclick=()=>{if(loading)return;records=[];ratings=[];notes=[];q('[data-observation]').value='';status.textContent='Evaluación vaciada.';render();};
 q('[data-export]').onclick=()=>{try{downloadJSON(buildEvaluation(records,ratings,notes,q('[data-observation]').value),'agora-evaluacion-filosofica.json');status.textContent='Descarga solicitada.';}catch(e){status.textContent=e.message;}};
 render();return {el,destroy(){alive=false;records=[];ratings=[];notes=[];}};
}
