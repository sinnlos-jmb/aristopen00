// N1-U.21.2a · Repertorio compartido, independiente de la auditoría y la sesión.
import {createHash} from 'node:crypto';
import {PASEO_THEMES} from '../../public/js/lab/paseos.js';
import {nucleusQuery} from '../../public/js/lab/semanticResearch.js';
import {selectedTransitionQuery} from '../../public/js/lab/semanticContinuations.js';
import {publicSemanticTrace,validateSemanticCitations} from './semanticDialogue.js';

// Cambiar si cambia el prompt de Paseos o la política de construcción del expediente.
export const PASEO_PROMPT_VERSION='agora.llm.semantic.v2/paseo.v1';
const sha=value=>createHash('sha256').update(JSON.stringify(value),'utf8').digest('hex');
const hash64=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const fail=(status,message)=>Object.assign(new Error(message),{status});
const labelPattern=/\[(E\d+)\]/g;

// El cliente no decide qué se publica. Solo coincidencia EXACTA con pregunta y
// consulta canónicas; no se almacena texto libre ni contexto conversacional.
export function canonicalPaseo(body,pilot){
 if(body.mode!=='semantica'||body.semanticPresentation!=='paseo'||body.semanticPreviousId!==undefined||body.historyIds?.length||body.sourceIds?.length)return null;
 const candidates=[];
 for(const t of PASEO_THEMES)if(body.semanticQuery===nucleusQuery(t.nucleus)&&body.question===t.question)candidates.push({kind:'inicio',from:null,to:t.nucleus});
 for(const t of pilot.transiciones||[])if(body.semanticQuery===selectedTransitionQuery(t.de,t.a)&&body.question===t.pregunta)candidates.push({kind:'guiado',from:t.de,to:t.a});
 return candidates.length===1?candidates[0]:null;
}

// Además del hash textual y la revisión MariaDB, se firma el expediente completo
// reconstruido (incluidas relaciones/justificaciones). Un cambio del JSON del
// catálogo con el mismo texto invalida solo los contextos afectados.
export function paseoMemoryContext(body,found){
 const step=canonicalPaseo(body,found.semanticData.pilot);
 const trace=found.graphTrace,packet=trace?.semanticContext;
 if(!step||found.history?.length||!packet||trace.presentacion!=='paseo'||trace.antecedente!==undefined||trace.modo!=='manual'||trace.consulta!==body.semanticQuery||packet.pregunta!==body.question||packet.revision_activa!==body.revision||packet.sha256_activo!==body.semanticHash||!hash64(body.semanticHash)||packet.truncado||!packet.parrafos?.length)return null;
 const identity={...step,question:body.question,query:body.semanticQuery,revision:body.revision,textHash:body.semanticHash,catalogRevision:packet.revision_catalogo,contextHash:sha(packet),promptVersion:PASEO_PROMPT_VERSION};
 return {...identity,key:sha(identity)};
}
function sourceMap(sources){
 if(!Array.isArray(sources)||!sources.length||sources.some(s=>typeof s?.id!=='string'||!/^EN:1:p[1-9]\d*$/.test(s.id)||typeof s.label!=='string'||!/^E[1-9]\d*$/.test(s.label))||new Set(sources.map(s=>s.id)).size!==sources.length||new Set(sources.map(s=>s.label)).size!==sources.length)throw Error('Identidades de fuentes inválidas.');
 return sources.map(({id,label})=>({id,label}));
}
// Etiquetas canónicas para desduplicar una misma explicación entre sesiones.
function remap(answer,from,to){
 const previous=sourceMap(from),current=sourceMap(to),dest=new Map(current.map(s=>[s.id,s.label]));
 if(previous.length!==current.length||previous.some(s=>!dest.has(s.id)))throw Error('Conjunto de fuentes distinto.');
 validateSemanticCitations(answer,previous);
 const lookup=new Map(previous.map(s=>[s.label,dest.get(s.id)]));
 const text=answer.replace(labelPattern,(_,label)=>`[${lookup.get(label)}]`);
 validateSemanticCitations(text,current);return text;
}
export function createPaseoMemory({enabled=process.env.AGORA_PASEO_MEMORY_ENABLED==='1',db=null}={}){
 const getDB=async()=>db||(await import('../utils/db.js')).getPool();
 return {
  enabled,
  async store(body,found,llm,provider='openrouter'){
   if(!enabled||llm.incomplete||llm.finishReason!=='stop'||typeof llm.answer!=='string'||!llm.answer.trim()||llm.answer.length>=9000||typeof llm.model!=='string'||!llm.model.trim()||llm.model.length>160)return false;
   const ctx=paseoMemoryContext(body,found);if(!ctx)return false;
   const current=sourceMap(found.sources),sources=current.map((s,i)=>({id:s.id,label:`E${i+1}`}));
   const answer=remap(llm.answer,current,sources);
   if(typeof provider!=='string'||! /^[a-z][a-z0-9_-]{0,39}$/.test(provider))throw Error('Proveedor inválido.');
   const variant=sha({answer,provider,model:llm.model,sources});
   await (await getDB()).query(`INSERT INTO paseo_explicaciones
    (clave_contexto,clave_variante,tipo_paso,nucleo_origen,nucleo_destino,pregunta,consulta,revision_corpus,revision_catalogo,sha256_texto,sha256_contexto,prompt_version,proveedor,modelo,respuesta,fuentes_json,tokens_entrada,tokens_salida)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE id=id`,[
    ctx.key,variant,ctx.kind,ctx.from,ctx.to,ctx.question,ctx.query,ctx.revision,ctx.catalogRevision,ctx.textHash,ctx.contextHash,ctx.promptVersion,provider,llm.model,answer,JSON.stringify(sources),
    Number.isSafeInteger(llm.usage?.promptTokens)&&llm.usage.promptTokens>=0?llm.usage.promptTokens:null,Number.isSafeInteger(llm.usage?.completionTokens)&&llm.usage.completionTokens>=0?llm.usage.completionTokens:null]);
   return true; // Incluye la variante ya existente, sin alterar su estado editorial.
  },
  async reuse(body,found,{memoryId=null}={}){
   if(memoryId!==null&&(typeof memoryId!=='string'||! /^[1-9]\d{0,19}$/.test(memoryId)))throw fail(400,'Identidad de explicación inválida.');
   if(!enabled)throw fail(503,'La memoria de Paseos no está habilitada.');
   const ctx=paseoMemoryContext(body,found);if(!ctx)throw fail(400,'Solo se pueden reutilizar pasos editoriales sin antecedentes personales.');
   const rows=await (await getDB()).query(`SELECT id,clave_contexto,clave_variante,tipo_paso,nucleo_origen,nucleo_destino,pregunta,consulta,revision_corpus,revision_catalogo,sha256_texto,sha256_contexto,prompt_version,proveedor,modelo,respuesta,fuentes_json,estado_editorial
    FROM paseo_explicaciones WHERE clave_contexto=? AND estado_editorial IN ('propuesto','aprobado')${memoryId===null?'':' AND id=?'}
    ORDER BY (estado_editorial='aprobado') DESC,id DESC LIMIT 10`,memoryId===null?[ctx.key]:[ctx.key,memoryId]);
   for(const row of rows){
    try{
     // La huella no sustituye la comprobación del registro devuelto.
     if(row.clave_contexto!==ctx.key||row.tipo_paso!==ctx.kind||row.nucleo_origen!==ctx.from||row.nucleo_destino!==ctx.to||row.pregunta!==ctx.question||row.consulta!==ctx.query||row.revision_corpus!==ctx.revision||row.revision_catalogo!==ctx.catalogRevision||row.sha256_texto!==ctx.textHash||row.sha256_contexto!==ctx.contextHash||row.prompt_version!==ctx.promptVersion||!['propuesto','aprobado'].includes(row.estado_editorial)||typeof row.modelo!=='string'||!row.modelo.trim()||typeof row.proveedor!=='string'||typeof row.respuesta!=='string'||!row.respuesta.trim()||row.respuesta.length>=9000)continue;
     const stored=sourceMap(typeof row.fuentes_json==='string'?JSON.parse(row.fuentes_json):row.fuentes_json);
     if(row.clave_variante!==sha({answer:row.respuesta,provider:row.proveedor,model:row.modelo,sources:stored}))continue;
     const answer=remap(row.respuesta,stored,found.sources);
     return {answer,model:row.modelo,provider:row.proveedor,revision:found.revision,sources:found.sources,fichas:[],graphTrace:publicSemanticTrace(found.graphTrace),promptVersion:ctx.promptVersion,incomplete:false,usage:null,reused:true,memoryId:String(row.id),memoryState:row.estado_editorial};
    }catch{/* Variante dañada o incompatible: nunca mostrarla. */}
   }
   return null;
  }
 };
}
