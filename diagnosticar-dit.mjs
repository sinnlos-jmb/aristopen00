// Ágora · diagnóstico directo de DIT; Node 22. No usa Express ni MariaDB.
// Desde la raíz: node --env-file=.env diagnosticar-dit.mjs
// Solo con autorización explícita: añadir --generar luna o --generar sol.
import {pathToFileURL} from 'node:url';
const BASE='https://api.dit.ai';
const MODELS={luna:'gpt-6-luna',sol:'gpt-6.2-sol'};
export async function diagnose({env=process.env,args=[],request=globalThis.fetch,log=console.log}={}){
 const key=(env.DIT_API_KEY||'').trim();
 const secrets=[key,env.OPENROUTER_API_KEY,env.NVIDIA_API_KEY,env.DB_PASSWORD,env.EDITOR_TOKEN].filter(x=>typeof x==='string'&&x.length>=4);
 const safe=value=>{let s=String(value??'');for(const secret of secrets)s=s.split(secret).join('[REDACTADO]');return s.replace(/Bearer\s+[^\s"',;<>]+/gi,'Bearer [REDACTADO]').replace(/\b(?:sk|nvapi|dit)[-_][A-Za-z0-9_-]{8,}\b/gi,'[REDACTADO]').replace(/[\x00-\x1f\x7f]/g,' ').slice(0,500);};
 if(!key){log('DIT_API_KEY: ausente o vacía. Revisá el .env y el directorio de ejecución.');return 1;}
 if(/^Bearer\s/i.test(key)||/\s/.test(key)||/^['"]|['"]$/.test(key)){log('DIT_API_KEY: formato sospechoso. Usá solamente el token, sin prefijo Bearer ni espacios internos.');return 1;}
 if(args.length&&!(args.length===2&&args[0]==='--generar'&&Object.hasOwn(MODELS,args[1]))){log('Uso: sin argumentos (catálogo), o --generar luna / --generar sol.');return 1;}
 log('DIT_API_KEY: presente (valor oculto).');
 async function call(path,body){
  log(`${body?'POST':'GET'} ${BASE}${path}`);
  let r;try{r=await request(BASE+path,{method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(120000),headers:{Authorization:`Bearer ${key}`,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});}catch(e){log(`Error de conexión: ${safe(e.name)}${e.cause?.code?' · '+safe(e.cause.code):''}`);return null;}
  log(`HTTP ${r.status} · ${safe(r.headers.get('content-type')||'sin tipo de contenido')}`);
  for(const h of ['x-request-id','request-id','cf-ray']){const v=r.headers.get(h);if(v)log(`${h}: ${safe(v)}`);}
  let data;try{data=await r.json();}catch{log('Respuesta no JSON. Puede ser un bloqueo intermedio (proxy/WAF) u otro error del servicio. No se muestra el cuerpo.');return {ok:false,status:r.status};}
  if(!r.ok||data?.error){const e=data?.error;for(const [k,v] of Object.entries({code:e?.code??data?.code,type:e?.type??data?.type,message:typeof e==='string'?e:e?.message??data?.message??data?.detail,request_id:data?.request_id})){if(typeof v==='string'||typeof v==='number')log(`${k}: ${safe(v)}`);}return {ok:false,status:r.status};}
  return {ok:true,data};
 }
 const catalog=await call('/v1/models');
 if(!catalog?.ok){log('No se autorizó el catálogo. No se enviará una generación.');return 2;}
 const items=Array.isArray(catalog.data?.data)?catalog.data.data:[];
 for(const model of Object.values(MODELS)){const m=items.find(x=>x?.id===model);log(m?`${model}: listado · estado ${safe(m.status||'no informado')} · protocolos ${safe(Array.isArray(m.supported_protocols)?m.supported_protocols.join(', '):'no informados')}`:`${model}: no aparece con ese ID exacto en el catálogo de esta clave.`);}
 if(!args.length){log('Fin: solo consulta de catálogo, sin generación.');return 0;}
 const model=MODELS[args[1]];
 if(!items.some(x=>x?.id===model)){log('No se generará: el modelo solicitado no aparece con ese ID exacto.');return 2;}
 log(`Prueba mínima de ${model}. Puede generar un cargo en DIT.`);
 const result=await call('/v1/chat/completions',{model,messages:[{role:'user',content:'Respondé únicamente: OK'}],stream:false,max_tokens:64});
 if(!result?.ok)return 3;
 const d=result.data;log(`Modelo informado: ${safe(d.model||'no informado')}`);log(`Respuesta visible: ${typeof d.choices?.[0]?.message?.content==='string'&&d.choices[0].message.content.trim()?'sí':'no'}`);log(`Motivo de fin: ${safe(d.choices?.[0]?.finish_reason||'no informado')}`);log('Fin: se realizó una única solicitud de generación.');return 0;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{process.exitCode=await diagnose({args:process.argv.slice(2)});}catch(e){console.error('Diagnóstico interrumpido:',e.name);process.exitCode=1;}}
