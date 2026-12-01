// N1-U.21.1 · Paseos: el lector decide, el catálogo delimita, la IA explica.
import {nucleusQuery,verifySemanticFocus} from './semanticResearch.js';
import {runSemanticQuery,buildSemanticContext} from './semanticQuery.js';
import {continuationChoices,prepareEditorialContinuation} from './semanticContinuations.js';
export const PASEO_THEMES=Object.freeze([
 Object.freeze({id:'felicidad',title:'La felicidad',question:'¿Qué constituye el bien humano?',nucleus:'n04'}),
 Object.freeze({id:'virtud',title:'La virtud',question:'¿Basta con poseer la virtud para ser feliz?',nucleus:'n05'}),
 Object.freeze({id:'razon',title:'La razón y el deseo',question:'¿Qué significa tener razón?',nucleus:'n12'}),
 Object.freeze({id:'fines',title:'El sentido de nuestras acciones',question:'¿Para qué sirve la felicidad?',nucleus:'n06'}),
]);
const identity=data=>({...data.options,pilot:data.pilot,check:data.check});
export function checkPaseoStep(data,step){
 verifySemanticFocus({id:step.focus,revision:data.options.revision,textHash:data.options.textHash},identity(data));
 if(typeof step.question!=='string'||!step.question.trim()||step.question.length>1000)throw Error('Escribí una pregunta de hasta 1000 caracteres.');
 const result=runSemanticQuery(step.query,data.pilot,data.check,data.options);
 const packet=buildSemanticContext(result,data.check,step.question);
 const ids=[...new Set(result.rows.flatMap(r=>[r.n.id,...(r.s?[r.s.id]:[])]))];
 if(!ids.includes(step.focus))throw Error('El núcleo no pertenece a la consulta.');
 return {result,packet,ids};
}
export function startPaseo(data,id){
 const t=PASEO_THEMES.find(t=>t.id===id);if(!t)throw Error('Temática no disponible.');
 const step={focus:t.nucleus,query:nucleusQuery(t.nucleus),question:t.question,kind:'inicio'};
 checkPaseoStep(data,step);return step;
}
// Traza local exclusivamente para reutilizar el verificador de opciones; no se
// envía al servidor ni se presenta como una traza de OpenRouter.
export function localPaseoTrace(data,step){
 const {result,ids}=checkPaseoStep(data,step);
 return {schema:'agora.semantic-dialogue.v1',consulta:result.query,nucleos:ids,filas:result.rows.length,total:result.total,truncado:result.truncado,sha256:data.options.textHash,revision_catalogo:data.pilot.revision_catalogo};
}
export function verifyPaseoAnswer(data,step,answer){
 const trace=answer?.graphTrace;
 if(typeof answer?.answer!=='string'||!answer.answer.trim()||trace?.consulta!==step.query||trace.presentacion!=='paseo'||(step.previousId&&trace.antecedente!==step.previousId))throw Error('La respuesta no confirmó el contexto del paseo. Verificá la versión de Express.');
 continuationChoices(data,trace,answer.revision);
 const {packet}=checkPaseoStep(data,step);
 const expected=new Map(packet.parrafos.map(p=>[p.id,p]));
 const sources=answer.sources;
 if(!Array.isArray(sources)||sources.length!==expected.size||new Set(sources.map(s=>s.id)).size!==expected.size||new Set(sources.map(s=>s.label)).size!==expected.size||sources.some(s=>!/^E\d+$/.test(s.label)||!expected.has(s.id)||s.es!==expected.get(s.id).es||s.gr!==expected.get(s.id).gr))throw Error('Las fuentes de la respuesta no coinciden con el texto activo.');
 const labels=new Set(sources.map(s=>s.label));const cited=[...answer.answer.matchAll(/\[(E\d+)\]/g)].map(m=>m[1]);
 if(!cited.length||cited.some(l=>!labels.has(l)))throw Error('La respuesta no contiene citas verificadas.');
 return trace;
}
// Máximo tres acciones de contenido. Tras dos elecciones dirigidas, o si no
// queda una salida registrada no visitada, se ofrece una pregunta propia.
export function paseoChoices(data,turn,history){
 const groups=continuationChoices(data,turn.trace,data.options.revision).find(c=>c.id===turn.step.focus);
 if(!groups)throw Error('No se pudo localizar el foco del paseo.');
 const seen=new Set(history.map(t=>t.step.focus));
 const candidates=groups.groups.flatMap(g=>g.items).filter(x=>!seen.has(x.transition.a));
 // Evitar repetir destinos; conservar el orden editorial (retorno, apertura, otras).
 const unique=candidates.filter((x,i)=>candidates.findIndex(y=>y.transition.a===x.transition.a)===i);
 let guided=0;for(let i=history.length-1;i>=0&&history[i].step.kind!=='libre';i--)if(history[i].step.kind==='guiado')guided++;
 const free=guided>=2||!unique.length;
 return {choices:unique.slice(0,free?2:3).map(x=>({from:x.transition.de,to:x.transition.a,question:x.transition.pregunta})),free,horizons:groups.horizons};
}
export function nextPaseoStep(data,turn,history,to){
 const choice=paseoChoices(data,turn,history).choices.find(c=>c.to===to);
 if(!choice)throw Error('La alternativa no pertenece a este paso.');
 const next=prepareEditorialContinuation(data,turn.trace,data.options.revision,choice.from,choice.to);
 const step={focus:next.to,query:next.query,question:next.question,kind:'guiado'};checkPaseoStep(data,step);return step;
}
// Retorno a un foco ya visitado. No se crean aristas editoriales ni consultas libres.
// Si hay varias visitas al mismo foco, la más reciente conserva su consulta exacta.
export function visitedPaseoContexts(data,history){
 const byFocus=new Map();
 for(const [index,t] of history.entries()){
  const id=t.step.focus,n=data.check.nodes.get(id);
  if(!n)throw Error('Núcleo visitado no disponible.');
  const old=byFocus.get(id);
  byFocus.set(id,{focus:id,question:old?.question??t.step.question,index,formulation:n.formulacion,turn:t});
 }
 return [...byFocus.values()];
}
// Heurística léxica local, no interpretación del modelo. Cada palabra de concepto
// cuenta una vez. Empates conservan la visita más reciente. Sin coincidencias,
// conservar el foco actual. Las manifestaciones son las del catálogo activo.
const words=text=>String(text??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ς/g,'σ').match(/[\p{L}\p{N}]+/gu)||[];
const terms=text=>words(text).filter(w=>w.length>=3);
export function suggestPaseoContext(data,history,question){
 const current=history.at(-1)?.step.focus;
 if(!current)throw Error('Todavía no hay un contexto de paseo.');
 const q=new Set(terms(question));
 const ranked=visitedPaseoContexts(data,history).map(c=>{
  const n=data.check.nodes.get(c.focus),matches=new Set();
  for(const m of n.manifestaciones||[]){
   const concept=data.check.concepts.get(m.concepto);
   for(const label of [m.id,concept?.label,concept?.gr]){
    const ws=terms(label);if(ws.length&&ws.every(w=>q.has(w)))matches.add(m.concepto);
   }
  }
  return {focus:c.focus,index:c.index,score:matches.size,concepts:[...matches]};
 }).sort((a,b)=>b.score-a.score||b.index-a.index);
 const best=ranked[0];return best?.score?best:{focus:current,index:history.length-1,score:0,concepts:[]};
}
export function freePaseoStep(data,turn,history,question,target=turn.step.focus){
 if(!paseoChoices(data,turn,history).free)throw Error('La pregunta libre todavía no está disponible en este paso.');
 // Mantener el comportamiento anterior si se consulta el foco actual; al
 // retornar, usar la consulta y el antecedente de esa visita, no los del último nodo.
 const selected=target===turn.step.focus?turn:visitedPaseoContexts(data,history).find(c=>c.focus===target)?.turn;
 if(!selected)throw Error('La pregunta propia solo puede retornar a un núcleo visitado.');
 const step={focus:selected.step.focus,query:selected.step.query,question:String(question??'').trim(),kind:'libre',...(selected.requestId?{previousId:selected.requestId}:{})};
 checkPaseoStep(data,step);return step;
}
// Alternativa de lectura, no una respuesta generada ni una respuesta a texto libre.
export function editorialPaseo(data,step){
 const {packet}=checkPaseoStep(data,step);const n=data.check.nodes.get(step.focus);
 const sources=packet.parrafos.map(p=>({id:p.id,reference:`EN I · §${p.id.split(':p').at(-1)}`,es:p.es,gr:p.gr,title:'Párrafo bilingüe completo'}));
 return {step,trace:localPaseoTrace(data,step),text:n.formulacion,limit:n.limite,sources,editorial:true};
}
