// N1-U.22.3 · Evaluación humana, local y sin puntuación global.
export const EVALUATION_VERSION='agora.philosophy-evaluation.v1';
export const WALK_VERSION='agora.paseo-review.v1';
export const MAX_REVIEW_FILES=6,MAX_REVIEW_BYTES=2*1024*1024;
export const CRITERIA=Object.freeze([
 ['rigor','Rigor filosófico','Distingue conceptos y conserva los límites del argumento; no da por resueltas cuestiones abiertas.'],
 ['fuentes','Fundamentación','Los pasajes y las voces son pertinentes; las citas y atribuciones requieren revisión humana.'],
 ['articulacion','Articulación','Integra las fuentes en el razonamiento; explica por qué una cuestión conduce a otra.'],
 ['dialogo','Interlocución','Atiende la inquietud concreta, responde con naturalidad y permite continuar el pensamiento.'],
 ['exploracion','Exploración gráfica','Rótulos concisos, relaciones significativas y control de la navegación; no equivale a contar aristas.'],
 ['lectura','Deseo de leer','Suscita una pregunta propia o el interés por volver al texto de Aristóteles.']
]);
export const RATINGS=Object.freeze([['','Sin evaluar / no aplicable'],['0','Insuficiente'],['1','Parcial'],['2','Satisfactorio'],['3','Muy logrado']]);
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=(x,max=200000)=>typeof x==='string'&&x.length<=max;
const num=x=>Number.isSafeInteger(x)&&x>=0?x:null;
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const srcs=x=>Array.isArray(x)?x.slice(0,60).map(s=>({id:String(s?.id??''),label:String(s?.label??''),es:String(s?.es??''),gr:String(s?.gr??''),reference:String(s?.reference??''),text:String(s?.text??''),author:String(s?.author??''),work:String(s?.work??'')})):[];
export function makeWalkReview(graph,history,conclusion=null,visibleGraph=null){
 need(graph&&Array.isArray(graph.nodes)&&Array.isArray(history)&&history.length>0&&history.length<=24&&graph.nodes.length===history.length,'Paseo incompleto.');
 return {schema:WALK_VERSION,themeId:graph.themeId,revision:graph.revision,textHash:graph.textHash, catalogRevision:graph.catalogRevision,turns:history.map(t=>({question:t.step.question,focus:t.step.focus,kind:t.step.kind,answer:t.text,origin:t.editorial?'editorial':t.reused?'memoria':'ia',model:t.model??null,incomplete:t.incomplete===true,sources:srcs(t.sources),usage:t.usage??null})),visibleGraph,conclusion:conclusion?{model:conclusion.model,conclusion:conclusion.conclusion,shared:conclusion.shared,stored:conclusion.stored,reused:conclusion.reused}:null};
}
// Los archivos son datos locales no autenticados; su formato no certifica contenido.
export function normalizeReview(record){
 need(obj(record),'Archivo JSON inválido.');
 if(record.schema===WALK_VERSION){
  need(Array.isArray(record.turns)&&record.turns.length>0&&record.turns.length<=24&&record.turns.every(t=>obj(t)&&str(t.question,12000)&&str(t.answer)&&str(t.focus,100)&&['inicio','guiado','libre'].includes(t.kind)&&['editorial','memoria','ia'].includes(t.origin)),'Recorrido no válido.');
  return {kind:'paseo',title:record.turns.map(t=>t.question).join(' → '),model:[...new Set(record.turns.map(t=>t.model||t.origin))].join(' / '),format:'texto y exploración',complete:!record.turns.some(t=>t.incomplete),turns:record.turns.map(t=>({...t,sources:srcs(t.sources)})),revision:record.revision,raw:record};
 }
 const q=record.request,r=record.response;
 need(obj(q)&&obj(r)&&r.schema==='agora.bot-lab.v1'&&str(q.requestId,64)&&q.requestId===r.requestId&&str(q.prompt,12000)&&q.prompt.trim()&&str(q.context,12000)&&str(r.raw)&&['texto','json','cytoscape'].includes(q.format)&&q.format===r.format&&['maestro','investigador'].includes(q.role),'No es una exportación compatible del Banco de bots.');
 return {kind:'bot',title:q.prompt,model:String(r.reportedModel||r.requestedModel||q.profile||'no informado'),format:q.format,complete:r.status==='valid',turns:[{question:q.prompt,answer:r.raw,sources:[...srcs(r.research?.sources),...srcs(r.research?.interpreters?.sources)]}],revision:r.research?.revision??null,history:!!q.previousId||(num(r.historyTurns)??0)>0,raw:record};
}
// No declara equivalencia causal: advierte sobre variables que cambiaron.
export function comparisonNotes(a,b){
 if(a.kind!==b.kind)return ['Experimentos diferentes; comparación descriptiva, no controlada.'];
 if(a.kind==='paseo'){
  const k=x=>JSON.stringify([x.raw.themeId,x.raw.revision,x.raw.textHash,x.raw.catalogRevision,x.turns.map(t=>[t.kind,t.focus,t.question])]);
  return k(a)===k(b)?['Mismo itinerario y revisiones declaradas; la experiencia y las explicaciones pueden diferir.']:['Itinerarios o revisiones diferentes; no atribuir diferencias a un modelo.'];
 }
 const q=a.raw.request,p=b.raw.request,x=a.raw.response,y=b.raw.response;
 const diffs=[];
 for(const [k,label] of [['prompt','pregunta'],['context','contexto'],['role','función'],['format','formato'],['length','extensión'],['access','acceso'],['bibliography','bibliografía']])if((q[k]??(k==='access'?'libre':null))!==(p[k]??(k==='access'?'libre':null)))diffs.push(label);
 for(const k of ['maxTokens','temperature','reasoningEffort'])if((x.settings?.[k]??q[k]??null)!==(y.settings?.[k]??p[k]??null))diffs.push(k);
 if(a.revision!==b.revision)diffs.push('revisión documental declarada');
 if(a.history||b.history)diffs.push('antecedentes de diálogo (exportación de un turno, no de toda la cadena)');
 return diffs.length?['Variables diferentes o no comparables: '+diffs.join(', ')+'.']:['Mismas variables de solicitud comprobables, salvo modelo/proveedor; no es una prueba causal ni controla la variabilidad de generación.'];
}
export function buildEvaluation(records,ratings,notes,observation=''){
 need(records.length>0&&records.length<=MAX_REVIEW_FILES,'Cantidad de pruebas inválida.');
 return {schema:EVALUATION_VERSION,criteria:CRITERIA.map(([id,label,description])=>({id,label,description})),observation:String(observation).slice(0,4000),cases:records.map((r,i)=>({record:r.raw,ratings:Object.fromEntries(CRITERIA.filter(([id])=>['0','1','2','3'].includes(ratings[i]?.[id])).map(([id])=>[id,Number(ratings[i][id])])),notes:String(notes[i]??'').slice(0,4000)})),comparisons:records.slice(1).map((r,i)=>({a:1,b:i+2,notes:comparisonNotes(records[0],r)})),state:'evaluacion_manual_no_aprobacion_editorial'};
}
