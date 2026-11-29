// Comparación explícita de dos generaciones REALES. No lee ni muestra claves.
// node public/scripts/comparar-paseos-modelos.mjs --generar [origen] [tema] [perfil A] [perfil B]
import {randomUUID} from 'node:crypto';
import {PASEO_THEMES} from '../js/lab/paseos.js';
import {nucleusQuery} from '../js/lab/semanticResearch.js';
import {isDeepStrictEqual} from 'node:util';

if(process.argv[2]!=='--generar'){
 console.log('Uso: node public/scripts/comparar-paseos-modelos.mjs --generar [http://localhost:3000] [felicidad|virtud|razon|fines] [openai-luna] [openai-terra]\nEjecuta hasta dos generaciones (por defecto OpenAI Luna y Terra), una por modelo. No hay reintento automático.');
 process.exit(0);
}
const base=new URL(process.argv[3]||'http://localhost:3000');
if(!['http:','https:'].includes(base.protocol)||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('Indicá solo el origen de tu instalación, sin credenciales.');
const theme=PASEO_THEMES.find(t=>t.id===(process.argv[4]||'felicidad'));
if(!theme)throw Error('Tema no admitido.');
let cookie='';
async function api(path,body){
 const r=await fetch(new URL(path,base),{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(330000),headers:{...(cookie?{Cookie:cookie}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});
 const signed=r.headers.get('set-cookie');if(signed)cookie=signed.split(';')[0];
 let data;try{data=await r.json();}catch{throw Error(`Respuesta no JSON (HTTP ${r.status}).`);}
 if(!r.ok)throw Error(data.error||`HTTP ${r.status}`);return data;
}
try{
 const before=await api('/api/llm/session');
 const profiles=[process.argv[5]||'openai-luna',process.argv[6]||'openai-terra'];
 if(profiles[0]===profiles[1])throw Error('Elegí dos perfiles distintos.');
 if(!profiles.every(id=>before.paseoProfiles?.some(p=>p.id===id)))throw Error('Los dos perfiles elegidos no están habilitados. Revisá el .env y reiniciá Express.');
 if(!Number.isInteger(before.remaining)||before.remaining<2)throw Error('Se requieren dos generaciones disponibles en esta sesión de diagnóstico.');
 const lectura=await api('/api/labo/lectura');
 if(!lectura.revision||! /^[a-f0-9]{64}$/.test(lectura.sha256_texto||''))throw Error('No se confirmó el corpus activo.');
 const body={mode:'semantica',semanticPresentation:'paseo',question:theme.question,semanticQuery:nucleusQuery(theme.nucleus),revision:lectura.revision,semanticHash:lectura.sha256_texto};
 console.log(`# Comparación de Paseos · ${theme.title}\n\n${body.question}\n\nConsulta: ${body.semanticQuery}\nRevisión: ${body.revision}\nSHA-256: ${body.semanticHash}\n\nSe solicitan dos generaciones; no se reutilizan explicaciones.\n`);
 const results=[];
 for(const id of profiles){
  console.error(`Solicitando ${id}…`);
  const a=await api('/api/llm/chat',{...body,requestId:randomUUID(),paseoProfile:id});
  const expected=before.paseoProfiles.find(p=>p.id===id),trace=a.graphTrace,info=trace?.providerInfo;
  if(a.reused===true||a.providerProfile!==id||a.provider!==expected.provider||a.requestedModel!==expected.model||a.revision!==body.revision||trace?.consulta!==body.semanticQuery||trace.sha256!==body.semanticHash||trace.antecedente!==undefined||! /^[a-f0-9]{64}$/.test(info?.contextHash||'')||typeof a.answer!=='string'||!a.answer.trim()||a.incomplete||a.finishReason!=='stop')throw Error(`${id}: respuesta incompleta o contexto/procedencia no confirmados. No se hará otro intento.`);
  const labels=new Set((a.sources||[]).map(s=>s.label)),cited=[...a.answer.matchAll(/\[(E\d+)\]/g)].map(m=>m[1]);
  if(!cited.length||cited.some(l=>!labels.has(l)))throw Error(`${id}: citas no confirmadas.`);
  results.push(a);
  console.log(`## ${expected.label}\n\nSolicitado: ${a.requestedModel}\nInformado por el proveedor: ${a.reportedModel??'no informado'}\nLatencia proveedor (ms): ${a.providerLatencyMs??'—'}\nTokens entrada / salida: ${a.usage?.promptTokens??'—'} / ${a.usage?.completionTokens??'—'}\nGuardada: ${a.memoryStored===true?'sí':'no'}\nCupo restante: ${a.remaining}\n\n${a.answer}\n`);
 }
 const [a,b]=results;
 if(a.promptVersion!==b.promptVersion||a.graphTrace.providerInfo.contextHash!==b.graphTrace.providerInfo.contextHash||!isDeepStrictEqual(a.sources,b.sources))throw Error('Los expedientes o las fuentes no coinciden. No es una comparación controlada.');
 const after=await api('/api/llm/session');
 if(after.remaining!==before.remaining-2)throw Error('No se confirmó el consumo esperado de dos generaciones.');
 console.log(`## Fuentes comunes\n\n${a.sources.map(s=>`- [${s.label}] ${s.reference} (${s.id})`).join('\n')}\n\nHuella del expediente: ${a.graphTrace.providerInfo.contextHash}\nPrompt: ${a.promptVersion}\nCupo: ${before.remaining} → ${after.remaining}\n\nOK: mismo expediente y fuentes. Compará la calidad de las dos explicaciones, no solo su extensión. Los tokens no son una factura; consultá el cargo real de cada proveedor.`);
}catch(e){console.error(e.message);process.exitCode=1;}
