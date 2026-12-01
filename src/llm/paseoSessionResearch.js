// N1-U.21.4e.2c · Afinidad de preguntas dentro de una sesión autenticada.
// No lee archivo_libre de MariaDB, no publica ni sustituye una respuesta por otra.
import {validateConclusion,CONCLUSION_VERSION} from '../../public/js/lab/paseoConclusion.js';
const stop=new Set('que cual cuales como cuando donde para por porque una uno unas unos los las del con sin sobre entre este esta estos estas eso esa ese asi hay puede pueden podria podrias decir dicho manera significado termino terminos explicacion explicar incluir incluyendo reformular bien esta ser son se al el la de y o en un no si es lo su sus mas menos'.split(' '));
const normalize=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const aliases=new Map(Object.entries({ergon:'ergon',erga:'ergon',ergoi:'ergon','εργον':'ergon','εργα':'ergon',obra:'ergon',obras:'ergon',funcion:'ergon',funciones:'ergon',energeia:'energeia','ενεργεια':'energeia',actividad:'energeia',actividades:'energeia',eudaimonia:'felicidad','ευδαιμονια':'felicidad',feliz:'felicidad',felices:'felicidad',felicidad:'felicidad',virtudes:'virtud',virtud:'virtud','αρετη':'virtud',anima:'alma','ψυχη':'alma',alma:'alma',completa:'completo',completas:'completo',completos:'completo'}));
const concepts=new Set(['ergon','energeia','felicidad','virtud','alma','completo']);
function tokens(s){return new Set((normalize(s).match(/[\p{L}\p{N}]+/gu)||[]).filter(x=>x.length>2&&!stop.has(x)).map(x=>aliases.get(x)||x));}
export function questionAffinity(a,b){
 const x=tokens(a),y=tokens(b),shared=[...x].filter(t=>y.has(t)),terms=shared.filter(t=>concepts.has(t));
 const score=x.size&&y.size?shared.length/Math.sqrt(x.size*y.size):0;
 return {score,terms,related:shared.length>=2&&(score>=0.42||(terms.length>=2&&score>=0.25))};
}
const sameSource=(a,b)=>a?.id===b?.id&&typeof a?.es==='string'&&typeof a?.gr==='string'&&a.es===b.es&&a.gr===b.gr;
const matches=(old,active)=>old.filter(p=>active.some(q=>sameSource(p,q)));
const identity=(p,q)=>p.revision===q.revision&&p.catalogRevision===q.catalogRevision&&p.textHash===q.textHash;
const trim=(s,n)=>String(s||'').slice(0,n);
const ids=(xs)=>[...new Set(xs)];
function turnMaterial(result,record,ctx,question,i){
 const t=result?.graphTrace;
 if(!record||!result||result.incomplete||result.finishReason!=='stop'||t?.schema!=='agora.semantic-dialogue.v1'||t.presentacion!=='paseo'||t.truncado||!identity({revision:result.revision,catalogRevision:t.revision_catalogo,textHash:t.sha256},ctx)||!Array.isArray(result.sources)||typeof result.answer!=='string')return null;
 const affinity=questionAffinity(question,record.question);if(!affinity.related)return null;
 const sources=matches(result.sources,ctx.sources);if(!sources.length)return null;
 const labels=new Map(result.sources.map(p=>[p.label,p.id]));
 const cited=[...result.answer.matchAll(/\[(E\d+)\]/g)].map(m=>labels.get(m[1]));
 if(!cited.length||cited.some(id=>!id||!sources.some(p=>p.id===id)))return null;
 return {id:`sesion-respuesta-${i}`,kind:'respuesta',scope:'sesion',state:'propuesto',model:trim(result.model,160),nuclei:ids(t.nucleos||[]),readings:sources.map(p=>({id:p.id})),question:trim(record.question,1000),summary:trim(result.answer.replace(/\[(E\d+)\]/g,(_,l)=>`(${labels.get(l)})`),1800),affinity:affinity.score,terms:affinity.terms};
}
function conclusionMaterial(entry,ctx,questions,i){
 const p=entry.packet;if(!identity(p,ctx)||!Array.isArray(p.readings))return null;
 const free=p.steps.filter(s=>s.kind==='libre');
 let best=null;
 for(const q of questions)for(const s of free){const a=questionAffinity(q,s.question);if(a.related&&(!best||a.score>best.affinity.score))best={question:s.question,affinity:a};}
 if(!best)return null;
 const shared=matches(p.readings,ctx.sources);if(!shared.length)return null;
 const c=entry.conclusion,readings=c.readings.filter(r=>shared.some(s=>s.id===r.id)).map(r=>({id:r.id,reason:trim(r.reason,500)}));
 if(!readings.length)return null;
 const complete=shared.length===p.readings.length;
 return {id:`sesion-cuaderno-${i}`,kind:'cuaderno',scope:'sesion',state:'propuesto',model:entry.model,nuclei:ids(p.steps.map(s=>s.focus)),readings,question:trim(best.question,1000),affinity:best.affinity.score,terms:best.affinity.terms,complete,...(complete?{summary:trim(c.summary,2200),distinctions:c.distinctions.slice(0,3).map(s=>trim(s,500))}:{})};
}
const rank=xs=>xs.filter(Boolean).sort((a,b)=>b.affinity-a.affinity||b.readings.length-a.readings.length).slice(0,1);
export function createSessionResearchMemory(){
 const notebooks=new WeakMap();
 function related(session,ctx,questions,exclude=new Set()){
  if(!session||!questions.length||!Array.isArray(ctx.sources)||!ctx.sources.length)return [];
  const turns=[];let i=0;
  for(const [id,r] of session.requests||[]){i++;if(r.status!=='done'||exclude.has(id))continue;for(const q of questions){const item=turnMaterial(r.result,session.turns?.get(id),ctx,q,i);if(item)turns.push(item);}}
  const books=(notebooks.get(session)||[]).filter(e=>e.key!==ctx.key).map((e,i)=>conclusionMaterial(e,ctx,questions,i+1));
  return [...rank(turns),...rank(books)];
 }
 return {
  forTurn(session,found,question){const t=found?.graphTrace,p=t?.semanticContext;if(!p||p.truncado||t.schema!=='agora.semantic-dialogue.v1'||t.presentacion!=='paseo'||t.sha256!==p.sha256_activo||t.revision_catalogo!==p.revision_catalogo||found.revision!==p.revision_activa)return [];
   const sources=matches(found.sources||[],p.parrafos||[]);return related(session,{revision:found.revision,catalogRevision:p.revision_catalogo,textHash:p.sha256_activo,sources},[question]);},
  forConclusion(session,ctx,exclude=new Set()){if(ctx.shared)return [];const p=ctx.packet;return related(session,{...p,key:ctx.key,sources:p.readings},p.steps.filter(s=>s.kind==='libre').map(s=>s.question),exclude);},
  remember(session,ctx,result){if(!session||ctx.shared||ctx.packet.schema!==CONCLUSION_VERSION||!ctx.packet.steps.some(s=>s.kind==='libre'))return;const c=validateConclusion(ctx.packet,result.conclusion);const old=notebooks.get(session)||[];notebooks.set(session,[...old.filter(e=>e.key!==ctx.key),{key:ctx.key,packet:structuredClone(ctx.packet),conclusion:structuredClone(c),model:trim(result.model,160)}].slice(-12));}
 };
}
export function relatedResearchTrace(items=[]){return items.map(({id,kind,scope,state,model,nuclei,readings,affinity,terms})=>({id,kind,scope,state,model,nuclei,sourceIds:readings.map(r=>r.id),affinity:Math.round(affinity*100)/100,terms}));}
