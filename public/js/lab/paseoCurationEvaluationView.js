// N1-U.21.4d · Informe local, voluntario y sin llamadas adicionales.
import {evaluatePaseoCuration,attachPaseoReview,REVIEW_OPTIONS} from './paseoCurationEvaluation.js';
export function mountCurationEvaluation(bar,packet,result,{getEditorialVisibility=()=>null}={}){
 const doc=bar.ownerDocument,details=doc.createElement('details');details.className='paseo-curation-evaluation';
 const make=(tag,text,parent,cls)=>{const el=doc.createElement(tag);if(text!==null)el.textContent=text;if(cls)el.className=cls;parent?.append(el);return el;};
 make('summary','Evaluar ambos grafos · comparación de fichas',details);
 make('p','Compara la red candidata a dos saltos, las ramas editoriales abiertas y la selección del modelo. No mide la calidad filosófica: la distancia y el apoyo compartido son indicadores estructurales.',details,'paseo-note');
 const refresh=make('button','Actualizar comparación editorial',details);refresh.type='button';
 const reportHost=make('div',null,details),reviewHost=make('div',null,details);const ratings=new Map();let report=null;
 make('h3','Revisión de pertinencia (opcional)',reviewHost);
 make('p','Evaluá tanto las fichas seleccionadas como las omitidas. Una ficha omitida no es necesariamente irrelevante. Estos juicios no modifican el catálogo.',reviewHost,'paseo-note');
 const reviewList=make('div',null,reviewHost),notesLabel=make('label','Observaciones para la curaduría posterior',reviewHost),notes=make('textarea',null,notesLabel);notes.maxLength=2000;notes.rows=3;
 const save=make('button','Descargar evaluación (JSON)',details);save.type='button';
 make('p','La evaluación vive en este modal. Al descargar, el archivo local incluye preguntas del paseo, identificadores, motivos del modelo y tus valoraciones; puede contener preguntas propias. No se envía ni se guarda en MariaDB.',details,'paseo-note');
 const status=make('p','',details,'paseo-note');status.setAttribute('role','status');
 function render(){
  report=evaluatePaseoCuration(packet,result,getEditorialVisibility());reportHost.replaceChildren();
  const columns=[['Candidatas',report.candidates],...(report.editorial?[['Editorial abierto',report.editorial]]:[]),[result.reportedModel||result.requestedModel||'IA',report.curated]];
  const total=report.steps.length,metrics=[['Fichas',m=>m.sheets],['Aristas de fichas',m=>m.edges],['Pasos con fichas a ≤2 saltos',m=>`${m.coveredSteps}/${total}`],['Pasos con apoyo directo',m=>`${m.directSteps}/${total}`],['Fichas a 1 salto',m=>m.oneHop],['Fichas a 2 saltos',m=>m.twoHops],['Sin camino comparable ≤2',m=>m.withoutPath],['Pares de fichas con apoyo exacto compartido',m=>m.sharedSupportPairs.length]];
  const wrap=make('div',null,reportHost);wrap.style.overflowX='auto';const table=make('table',null,wrap);table.style.width='100%';table.setAttribute('aria-label','Comparación estructural de fichas');
  const header=make('tr',null,make('thead',null,table));make('th','Indicador',header).scope='col';for(const [name] of columns)make('th',name,header).scope='col';
  const tbody=make('tbody',null,table);for(const [label,fn] of metrics){const tr=make('tr',null,tbody);make('th',label,tr).scope='row';for(const [,m] of columns)make('td',String(fn(m)),tr);}
  if(report.editorial)make('p',`Fuera del alcance comparable del editorial abierto: ${report.editorial.outsideCandidateSheets} fichas y ${report.editorial.concepts} conceptos. Las ramas de fundamentos no forman parte de la selección evaluada.`,reportHost,'paseo-note');
  const diff=report.candidates.sheets-report.curated.sheets;make('p',`El modelo omitió ${diff} de ${report.candidates.sheets} fichas candidatas. Menos fichas no implica mejor explicación.`,reportHost);
  const model=report.model;make('p',`Modelo: ${model.reported||model.requested||'no informado'} · latencia original: ${model.originalLatencyMs??'—'} ms · tokens de entrada/salida: ${model.inputTokens??'—'}/${model.outputTokens??'—'} · ${model.reused?'selección recuperada':'selección de esta solicitud'}.`,reportHost,'paseo-note');
  make('h3','Cobertura por paso',reportHost);const paths=make('ul',null,reportHost);
  for(const step of report.steps){const li=make('li',null,paths);make('strong',step.question,li);for(const [name,m] of columns){const row=m.perStep.find(x=>x.id===step.id),title=id=>report.rows.find(r=>r.id===id)?.title||id;
   make('p',`${name}: ${row.direct.length?row.direct.map(title).join('; '):'sin apoyo directo'}${row.second.length?' · a dos saltos: '+row.second.map(title).join('; '):''}`,li,'paseo-note');}}
  const overlaps=make('details',null,reportHost);make('summary','Coincidencias de apoyo para revisar',overlaps);
  for(const [name,m] of columns){make('h4',name,overlaps);if(!m.sharedSupportPairs.length)make('p','Sin pares con apoyo exacto compartido en estas aristas.',overlaps,'paseo-note');else for(const p of m.sharedSupportPairs){const title=id=>report.rows.find(r=>r.id===id)?.title||id;make('p',`${title(p.a)} / ${title(p.b)}: ${p.references.join('; ')}`,overlaps,'paseo-note');}}
  status.textContent='Comparación actualizada localmente. No se solicitó otra generación.';
 }
 render();
 for(const row of report.rows){const article=make('div',null,reviewList);make('h4',row.title,article);
  make('p',`${row.selected?'Seleccionada por IA':'Omitida por IA'} · distancia candidata: ${row.candidateDistance??'—'}${row.selected?' · distancia en selección: '+(row.curatedDistance??'—'):''}`,article,'paseo-note');
  if(row.reason)make('p','Motivo del modelo: '+row.reason,article);else make('p','No se recibió una justificación individual de la omisión.',article,'paseo-note');
  const label=make('label','Pertinencia para este paseo ',article),select=make('select',null,label);select.setAttribute('aria-label','Pertinencia: '+row.title);for(const [id,name] of REVIEW_OPTIONS){const option=make('option',name,select);option.value=id;}
  select.addEventListener('change',()=>{if(select.value)ratings.set(row.id,select.value);else ratings.delete(row.id);});
 }
 refresh.addEventListener('click',render);details.addEventListener('toggle',()=>{if(details.open)render();});
 save.addEventListener('click',()=>{try{render();const blob=new Blob([JSON.stringify(attachPaseoReview(report,ratings,notes.value),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=doc.createElement('a');a.href=url;a.download=`agora-evaluacion-${report.contextHash.slice(0,12)}.json`;doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Se solicitó la descarga del informe local.';}catch{status.textContent='No se pudo descargar la evaluación.';}});
 bar.append(details);return {destroy(){details.remove();}};
}
