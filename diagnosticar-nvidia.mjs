// Diagnóstico independiente de NVIDIA, Node 22. Una solicitud por ejecución.
import {pathToFileURL} from 'node:url';
export async function diagnose({env=process.env,args=[],request=globalThis.fetch,log=console.log}={}){
 const key=(env.NVIDIA_API_KEY||'').trim();
 if(!key||/^Bearer\s/i.test(key)||/\s/.test(key)){log('NVIDIA_API_KEY ausente o con formato inválido.');return 1;}
 if(args.length>1||(args.length&&!['--agora','--none'].includes(args[0]))){log('Uso: sin argumentos, --agora o --none');return 1;}
 const secrets=[key,env.DIT_API_KEY,env.OPENROUTER_API_KEY,env.DB_PASSWORD,env.EDITOR_TOKEN].filter(x=>typeof x==='string'&&x.length>=4);
 const safe=value=>{let s=String(value??'');for(const secret of secrets)s=s.split(secret).join('[REDACTADO]');return s.replace(/Bearer\s+[^\s"',;<>]+/gi,'Bearer [REDACTADO]').replace(/\b(?:sk|nvapi|dit)[-_][A-Za-z0-9_-]{8,}\b/gi,'[REDACTADO]').replace(/[\x00-\x1f\x7f]/g,' ').slice(0,1500);};
 const agora=args[0]==='--agora';
 const limit=Number(env.AGORA_PASEO_MAX_TOKENS||1800);
 const body={model:'mistralai/mistral-large-4-1t-a52b',messages:agora?[{role:'system',content:'Respondé en español de forma breve.'},{role:'user',content:'Respondé únicamente: OK'}]:[{role:'user',content:[{type:'text',text:'Respondé únicamente: OK'}]}],stream:false,max_tokens:agora?(Number.isInteger(limit)&&limit>=256&&limit<=4096?limit:1800):4096,temperature:agora?0.2:0.5,reasoning_effort:args[0]==='--none'?'none':'high',...(!agora?{top_p:1,frequency_penalty:0,presence_penalty:0}:{})};
 log('NVIDIA_API_KEY: presente (valor oculto).');
 log('POST https://integrate.api.nvidia.com/v1/chat/completions');
 log(`Perfil: ${agora?'Ágora (mensajes de prueba)': 'ejemplo NVIDIA, solo texto'} · reasoning_effort=${body.reasoning_effort} · max_tokens=${body.max_tokens}`);
 log('Una solicitud de generación; puede consumir cuota del proveedor.');
 let r;const start=Date.now();try{r=await request('https://integrate.api.nvidia.com/v1/chat/completions',{method:'POST',redirect:'error',signal:AbortSignal.timeout(180000),headers:{Authorization:`Bearer ${key}`,Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify(body)});}catch(e){log(`Error de conexión: ${safe(e.name)}${e.cause?.code?' · '+safe(e.cause.code):''}`);return 2;}
 log(`HTTP ${r.status} · ${Date.now()-start} ms · ${safe(r.headers.get('content-type')||'sin tipo de contenido')}`);
 for(const h of ['x-request-id','request-id','nv-request-id','nvcf-reqid']){const v=r.headers.get(h);if(v)log(`${h}: ${safe(v)}`);}
 let d;try{d=await r.json();}catch{log('Respuesta no JSON; no se muestra el cuerpo.');return 3;}
 if(!r.ok||d?.error){const e=d?.error;for(const [k,v] of Object.entries({code:e?.code??d?.code,type:e?.type??d?.type,title:d?.title,message:typeof e==='string'?e:e?.message??d?.message??d?.detail,request_id:d?.request_id})){if(v!==undefined&&v!==null)log(`${k}: ${safe(typeof v==='object'?JSON.stringify(v):v)}`);}return 3;}
 const c=d?.choices?.[0];const content=typeof c?.message?.content==='string'?c.message.content:Array.isArray(c?.message?.content)?c.message.content.filter(x=>['text','output_text'].includes(x?.type)).map(x=>x.text||'').join(' '):'';
 log(`Modelo: ${safe(d.model||'no informado')}`);log(`Motivo de fin: ${safe(c?.finish_reason||'no informado')}`);log(`Respuesta visible: ${content.trim()?safe(content):'(vacía)'}`);log(`Tokens de salida: ${safe(d.usage?.completion_tokens??'no informados')}`);return content.trim()?0:4;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{process.exitCode=await diagnose({args:process.argv.slice(2)});}catch(e){console.error('Diagnóstico interrumpido:',e.name);process.exitCode=1;}}
