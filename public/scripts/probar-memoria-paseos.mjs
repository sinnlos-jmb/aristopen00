// Diagnóstico de solo lectura. No pide una generación ni envía claves al proveedor.
// node public/scripts/probar-memoria-paseos.mjs [http://localhost:3000]
import {randomUUID} from 'node:crypto';
import {PASEO_THEMES} from '../js/lab/paseos.js';
import {nucleusQuery} from '../js/lab/semanticResearch.js';
const base=new URL(process.argv[2]||'http://localhost:3000');
if(!['http:','https:'].includes(base.protocol)||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('Indicá solo el origen de tu instalación, sin credenciales.');
let cookie='';
async function api(path,body){
 const r=await fetch(new URL(path,base),{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(30000),headers:{...(cookie?{Cookie:cookie}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});
 const signed=r.headers.get('set-cookie');if(signed)cookie=signed.split(';')[0];
 return {status:r.status,data:await r.json()};
}
try{
 const {status:sessionStatus,data:session}=await api('/api/llm/session');
 if(sessionStatus!==200||!session.paseoMemoryEnabled)throw Error('Memoria no habilitada: verificá AGORA_PASEO_MEMORY_ENABLED=1 y reiniciá Express.');
 const {status:corpusStatus,data:lectura}=await api('/api/labo/lectura');
 if(corpusStatus!==200||!lectura.revision||!lectura.sha256_texto)throw Error('No se pudo verificar la lectura activa.');
 const t=PASEO_THEMES.find(t=>t.id==='felicidad');
 const {status,data}=await api('/api/llm/chat',{mode:'semantica',semanticPresentation:'paseo',semanticReuse:true,requestId:randomUUID(),question:t.question,semanticQuery:nucleusQuery(t.nucleus),revision:lectura.revision,semanticHash:lectura.sha256_texto});
 const {status:afterStatus,data:after}=await api('/api/llm/session');
 if(afterStatus!==200||!Number.isInteger(session.remaining)||session.remaining!==after.remaining)throw Error('No se pudo confirmar la conservación del cupo.');
 console.log(`Cupo antes y después: ${session.remaining} → ${after.remaining}`);
 if(status===404){console.log('Sin explicación compatible. Entrá en Paseos y generá La felicidad antes de repetir esta prueba.');process.exitCode=2;}
 else if(status!==200||data.reused!==true)throw Error(data.error||`Recuperación inesperada: HTTP ${status}`);
 else{console.log(`Variante ${data.memoryId} · ${data.memoryState} · ${data.provider}/${data.model}`);console.log(data.answer);console.log(`Fuentes reconstruidas: ${data.sources.length}`);console.log('OK: recuperación sin generación.');}
}catch(e){console.error(e.message);process.exitCode=1;}
