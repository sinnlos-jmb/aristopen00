import {createHash} from 'node:crypto';
import {validateConclusion,CONCLUSION_VERSION} from '../../public/js/lab/paseoConclusion.js';
const sha=x=>createHash('sha256').update(JSON.stringify(x),'utf8').digest('hex');
const parse=x=>typeof x==='string'?JSON.parse(x):x;
const validId=x=>/^[1-9]\d{0,19}$/.test(String(x));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function itineraryIdentity(packet){
 if(packet?.schema!==CONCLUSION_VERSION||!Array.isArray(packet.steps)||!packet.steps.length||packet.steps.length>24||!packet.steps.every((s,i)=>s&&s.kind===(i?'guiado':'inicio')&&typeof s.focus==='string'&&typeof s.question==='string'&&typeof s.query==='string'))return null;
 if(!Array.isArray(packet.readings)||!Array.isArray(packet.bibliography))return null;
 return sha([packet.schema,packet.themeId,packet.revision,packet.textHash,packet.catalogRevision,packet.steps.map(({focus,kind,question,query,formulation,limit,context})=>({focus,kind,question,query,formulation,limit,context})),packet.readings,packet.bibliography]);
}
export function createItineraryRecall({getDB,prompt}){
 return async function itinerary(ctx){
  const identity=ctx.shared===true?itineraryIdentity(ctx.packet):null;
  if(!identity)return {status:'private',matches:[],scanned:0,truncated:false};
  const p=ctx.packet;
  // Filtrado de revisión y ámbito antes de recuperar expedientes; nunca se leen archivos libres.
  const rows=await (await getDB()).query("SELECT id,alcance,estado_editorial,tema,revision_corpus,revision_catalogo,sha256_texto,prompt_version,clave_contexto,clave_variante,expediente_json,conclusion_json,modelo,modelo_solicitado FROM paseo_conclusiones WHERE alcance='canonico' AND estado_editorial IN ('aprobado','propuesto') AND tema=? AND revision_corpus=? AND revision_catalogo=? AND sha256_texto=? AND prompt_version=? ORDER BY (estado_editorial='aprobado') DESC,id DESC LIMIT 101",[p.themeId,p.revision,p.catalogRevision,p.textHash,CONCLUSION_VERSION]);
  const matches=[],seen=new Set();let incompatible=0,otherItinerary=0,compatible=0;
  for(const r of rows.slice(0,100))try{
   if(r.alcance!=='canonico'||!['aprobado','propuesto'].includes(r.estado_editorial)||r.tema!==p.themeId||r.revision_corpus!==p.revision||r.revision_catalogo!==p.catalogRevision||r.sha256_texto!==p.textHash||r.prompt_version!==CONCLUSION_VERSION||!validId(r.id)||typeof r.modelo!=='string'||typeof r.modelo_solicitado!=='string')throw Error('Metadatos incompatibles');
   const old=parse(r.expediente_json);if(sha([CONCLUSION_VERSION,prompt,old])!==r.clave_contexto||!itineraryIdentity(old))throw Error('Expediente inválido');
   const conclusion=validateConclusion(old,parse(r.conclusion_json));if(sha([conclusion,r.modelo,r.modelo_solicitado])!==r.clave_variante)throw Error('Variante inválida');
   if(itineraryIdentity(old)!==identity||!same(old.readings,p.readings)||!same(old.bibliography,p.bibliography)){otherItinerary++;continue;}
   validateConclusion(p,conclusion);if(seen.has(String(r.id)))continue;seen.add(String(r.id));compatible++;
   if(matches.length<6)matches.push({memoryId:String(r.id),contextHash:r.clave_contexto,match:r.clave_contexto===ctx.key?'exact':'itinerary',memoryState:r.estado_editorial,model:r.modelo,requestedModel:r.modelo_solicitado,conclusion});
  }catch{incompatible++;}
  return {status:'ok',matches,scanned:Math.min(rows.length,100),incompatible,otherItinerary,compatible,truncated:rows.length>100||compatible>matches.length};
 };
}
