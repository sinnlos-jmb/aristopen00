// N1-U.21.4e.2b · Recuperación interpretativa canónica, no evidencia primaria.
import {createHash} from 'node:crypto';
import {validateConclusion,CONCLUSION_VERSION} from '../../public/js/lab/paseoConclusion.js';
const sha=x=>createHash('sha256').update(JSON.stringify(x),'utf8').digest('hex');
const parse=x=>typeof x==='string'?JSON.parse(x):x;
const nodeId=x=>typeof x==='string'&&/^n\d{2,8}$/.test(x);
const rowId=x=>/^[1-9]\d{0,19}$/.test(String(x));
const states=new Set(['aprobado','propuesto']);
const distinct=a=>[...new Set(a)];
const sameSet=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
export const INTERPRETIVE_MEMORY_VERSION='agora.paseo-interpretive.v1';

// No se admiten identidades del navegador: found procede de explore/evidence.
function activeContext(found){
 const trace=found?.graphTrace,p=trace?.semanticContext;
 if(trace?.schema!=='agora.semantic-dialogue.v1'||trace.presentacion!=='paseo'||!p||p.truncado||trace.sha256!==p.sha256_activo||found.revision!==p.revision_activa||trace.revision_catalogo!==p.revision_catalogo||!Array.isArray(trace.nucleos)||!trace.nucleos.length||trace.nucleos.length>24||!trace.nucleos.every(nodeId)||!Array.isArray(found.sources)||!Array.isArray(p.parrafos))return null;
 const sources=new Map(found.sources.filter(s=>p.parrafos.some(q=>q.id===s.id&&q.es===s.es&&q.gr===s.gr)).map(s=>[s.id,s]));
 if(!sources.size)return null;
 return {revision:found.revision,catalogRevision:p.revision_catalogo,textHash:p.sha256_activo,nuclei:distinct(trace.nucleos),sources};
}
function candidate(row,ctx,prompt){
 try{
  if(!rowId(row.id)||row.alcance!=='canonico'||!states.has(row.estado_editorial)||row.revision_corpus!==ctx.revision||row.revision_catalogo!==ctx.catalogRevision||row.sha256_texto!==ctx.textHash||row.prompt_version!==CONCLUSION_VERSION||typeof row.modelo!=='string'||!row.modelo.trim()||row.modelo.length>160)return null;
  const packet=parse(row.expediente_json),nuclei=parse(row.nucleos_json);
  if(!packet||packet.schema!==CONCLUSION_VERSION||packet.revision!==ctx.revision||packet.catalogRevision!==ctx.catalogRevision||packet.textHash!==ctx.textHash||packet.themeId!==row.tema||!Array.isArray(packet.steps)||!packet.steps.length||packet.steps.length>24||packet.steps.some(s=>!nodeId(s.focus)||!['inicio','guiado'].includes(s.kind))||!Array.isArray(nuclei)||!nuclei.every(nodeId)||!sameSet(distinct(nuclei),distinct(packet.steps.map(s=>s.focus)))||sha([CONCLUSION_VERSION,prompt,packet])!==row.clave_contexto)return null;
  const sharedNuclei=distinct(nuclei).filter(n=>ctx.nuclei.includes(n));if(!sharedNuclei.length)return null;
  const c=validateConclusion(packet,parse(row.conclusion_json));
  if(sha([c,row.modelo,row.modelo_solicitado])!==row.clave_variante)return null;
  const readings=c.readings.flatMap(r=>{const s=ctx.sources.get(r.id),p=packet.readings.find(q=>q.id===r.id);return s&&p&&s.es===p.es&&s.gr===p.gr?[{id:r.id,reason:r.reason.slice(0,700)}]:[];});
  if(!readings.length)return null;
  // Si solo coincide una parte de la selección de Sol, no trasladar el resumen global.
  const complete=readings.length===c.readings.length;
  return {id:String(row.id),model:row.modelo,state:row.estado_editorial,nuclei:sharedNuclei,readings,complete,...(complete?{summary:c.summary.slice(0,1800),distinctions:c.distinctions.slice(0,3).map(s=>s.slice(0,400))}:{})};
 }catch{return null;}
}
export function createInterpretiveRecall({getDB,prompt}){
 return async function recall(found){
  const ctx=activeContext(found);if(!ctx)return [];
  const where=ctx.nuclei.map(()=>"JSON_CONTAINS(nucleos_json, JSON_QUOTE(?))=1").join(' OR ');
  const rows=await (await getDB()).query(`SELECT id,clave_contexto,clave_variante,revision_corpus,revision_catalogo,sha256_texto,prompt_version,tema,nucleos_json,expediente_json,conclusion_json,modelo,modelo_solicitado,alcance,estado_editorial
   FROM paseo_conclusiones WHERE alcance='canonico' AND estado_editorial IN ('aprobado','propuesto') AND revision_corpus=? AND revision_catalogo=? AND sha256_texto=? AND prompt_version=? AND (${where}) ORDER BY (estado_editorial='aprobado') DESC,id DESC LIMIT 12`,[ctx.revision,ctx.catalogRevision,ctx.textHash,CONCLUSION_VERSION,...ctx.nuclei]);
  const seen=new Set();
  return rows.slice(0,12).map(r=>candidate(r,ctx,prompt)).filter(Boolean).sort((a,b)=>Number(b.state==='aprobado')-Number(a.state==='aprobado')||b.readings.length-a.readings.length||b.nuclei.length-a.nuclei.length).filter(r=>{if(seen.has(r.id))return false;seen.add(r.id);return true;}).slice(0,2);
 };
}
// Solo procedencia visible; nunca el expediente histórico ni el texto de la memoria.
export function interpretiveTrace(status,items=[]){
 return {schema:INTERPRETIVE_MEMORY_VERSION,status,items:items.map(({id,model,state,nuclei,readings,scope,kind,affinity,terms})=>({id,model,state,nuclei,sourceIds:readings.map(r=>r.id),...(scope==='sesion'?{scope,kind,affinity:Math.round(affinity*100)/100,terms}:{})}))};
}
