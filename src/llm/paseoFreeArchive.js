// Archivo editorial de preguntas libres verificadas en el cierre; no se usa en
// canonicalPaseo ni en la recuperación compartida. Sin IDs de sesión o cuenta.
import {createHash} from 'node:crypto';
const VERSION='agora.paseo-free-archive.v1';
const sha=x=>createHash('sha256').update(JSON.stringify(x),'utf8').digest('hex');
const count=x=>Number.isSafeInteger(x)&&x>=0?x:null;
export function freeArchiveRows(ctx){
 if(ctx.shared!==false||!Array.isArray(ctx.freeRecords))return [];
 const p=ctx.packet, rows=[];
 for(const r of ctx.freeRecords){
  const t=p.steps[r.index];
  if(t?.kind!=='libre'||!r.model||typeof r.model!=='string'||r.model.length>160||typeof r.provider!=='string'||! /^[a-z][a-z0-9_-]{0,39}$/.test(r.provider)||!Array.isArray(r.sourceIds)||!r.sourceIds.length||new Set(r.sourceIds).size!==r.sourceIds.length||r.sourceIds.some(id=>!/^EN:1:p[1-9]\d*$/.test(id)||!p.readings.some(x=>x.id===id)))throw Error('Turno libre sin procedencia verificable.');
  const sources=r.sourceIds.map((id,i)=>({id,label:`E${i+1}`}));
  const labels=new Map(sources.map(s=>[s.id,s.label]));let cited=0;
  const answer=t.answer.replace(/\[(EN:1:p\d+)\]/g,(_,id)=>{if(!labels.has(id))throw Error('Cita ajena al paso libre.');cited++;return `[${labels.get(id)}]`;});
  if(!cited||!answer.trim()||answer.length>=9000)throw Error('Explicación libre no almacenable.');
  const prior=p.steps.slice(0,r.index).map(({focus,kind,question,query,answer})=>({focus,kind,question,query,answer}));
  const context={schema:VERSION,themeId:p.themeId,prior,step:{focus:t.focus,question:t.question,query:t.query,context:t.context},sources:r.sourceIds,revision:p.revision,catalogRevision:p.catalogRevision,textHash:p.textHash};
  const contextHash=sha(context),key=sha([VERSION,contextHash]),variant=sha({answer,provider:r.provider,model:r.model,sources});
  rows.push([key,variant,'libre',p.steps[r.index-1]?.focus??null,t.focus,t.question,t.query,p.revision,p.catalogRevision,p.textHash,contextHash,VERSION,r.provider,r.model,answer,JSON.stringify(sources),count(r.inputTokens),count(r.outputTokens),JSON.stringify(context)]);
 }
 if(rows.length!==p.steps.filter(t=>t.kind==='libre').length)throw Error('Archivo libre incompleto.');
 return rows;
}
export function createFreeArchive({db=null}={}){
 const getDB=async()=>db||(await import('../utils/db.js')).getPool();
 return {async store(ctx){const rows=freeArchiveRows(ctx);if(!rows.length)return 0;const pool=await getDB();for(const row of rows)await pool.query(`INSERT INTO paseo_explicaciones
 (clave_contexto,clave_variante,tipo_paso,nucleo_origen,nucleo_destino,pregunta,consulta,revision_corpus,revision_catalogo,sha256_texto,sha256_contexto,prompt_version,proveedor,modelo,respuesta,fuentes_json,tokens_entrada,tokens_salida,contexto_previo_json)
 VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE id=id`,row);return rows.length;}};
}
