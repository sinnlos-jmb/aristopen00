// N1-U.21.3c · Adaptador de Responses API, sin SDK ni estado remoto de conversación.
import {positiveInteger,milliseconds,modelId} from './providerConfig.js';
const fail=message=>Object.assign(new Error(message),{status:502});
const URL='https://api.openai.com/v1/responses';
function effort(env,name,fallback,sol=false,gpt54=false){
 const value=env[name]===undefined?fallback:String(env[name]).trim();
 if(!['none','low','medium','high','xhigh','max'].includes(value)||(sol&&value==='none')||(gpt54&&value==='max'))throw Error(`Configuración inválida: ${name}. Revisá .env y reiniciá Express.`);
 return value;
}
export function openAIProfiles(env,common){
 const apiKey=String(env.OPENAI_API_KEY??'').trim();if(!apiKey)return [];
 const solEnabled=env.OPENAI_PASEO_SOL_ENABLED??'0';
 if(!['0','1'].includes(solEnabled))throw Error('Configuración inválida: OPENAI_PASEO_SOL_ENABLED (0 o 1).');
 const flag=name=>{const v=env[name]??'0';if(!['0','1'].includes(v))throw Error(`Configuración inválida: ${name} (0 o 1).`);return v==='1';};
 const gpt54=flag('OPENAI_PASEO_GPT54_ENABLED'),gpt54mini=flag('OPENAI_PASEO_GPT54_MINI_ENABLED');
 const maxTokens=positiveInteger(env,'OPENAI_MAX_TOKENS',common.maxTokens),timeoutMs=milliseconds(env,'OPENAI_TIMEOUT_MS',120000);
 const commonEffort=effort(env,'OPENAI_REASONING_EFFORT','low');
 return [['luna','GPT-6 Luna','gpt-6-luna'],['terra','GPT-6.1 Terra','gpt-6.1-terra'],...(gpt54?[['gpt54','GPT-5.4','gpt-5.4']]:[]),...(gpt54mini?[['gpt54-mini','GPT-5.4 Mini','gpt-5.4-mini']]:[]),...(solEnabled==='1'?[['sol','GPT-6.2 Sol','gpt-6.2-sol']]:[])].map(([id,label,model])=>{
  const prefix=`OPENAI_${id.toUpperCase().replaceAll('-','_')}`;
  return {id:`openai-${id}`,provider:'openai',label:`OpenAI · ${label}`,model:modelId(env,`${prefix}_MODEL`,model),apiKey,url:URL,maxTokens:positiveInteger(env,`${prefix}_MAX_TOKENS`,maxTokens),timeoutMs:milliseconds(env,`${prefix}_TIMEOUT_MS`,timeoutMs),reasoningEffort:effort(env,`${prefix}_REASONING_EFFORT`,commonEffort,id==='sol',id.startsWith('gpt54'))};
 });
}
export function openAIOptions(profile,messages,signal){
 return {method:'POST',redirect:'error',signal,headers:{Authorization:`Bearer ${profile.apiKey}`,'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({model:profile.model,input:messages,stream:false,store:false,max_output_tokens:profile.maxTokens,reasoning:{effort:profile.reasoningEffort}})};
}
// Normalizar solamente el texto público; nunca razonamiento, herramientas o refusals.
export function normalizeOpenAIResponse(payload){
 if(!payload||payload.error||!['completed','incomplete'].includes(payload.status))throw fail('OpenAI no devolvió una respuesta completada o utilizable.');
 const incomplete=payload.status==='incomplete';
 if(incomplete&&payload.incomplete_details?.reason!=='max_output_tokens')throw fail('OpenAI interrumpió la respuesta por una causa distinta del límite de tokens.');
 if(!Array.isArray(payload.output))throw fail('OpenAI devolvió una estructura de salida inválida.');
 const blocks=payload.output.filter(x=>x?.type==='message'&&x.role==='assistant').flatMap(x=>Array.isArray(x.content)?x.content:[]);
 if(blocks.some(x=>x?.type==='refusal'))throw fail('OpenAI rechazó la generación solicitada.');
 const content=blocks.filter(x=>x?.type==='output_text'&&typeof x.text==='string').map(x=>x.text).join('\n');
 const n=v=>Number.isSafeInteger(v)&&v>=0?v:null;
 return {model:typeof payload.model==='string'?payload.model:undefined,choices:[{finish_reason:incomplete?'length':'stop',message:{content}}],usage:payload.usage?{prompt_tokens:n(payload.usage.input_tokens),completion_tokens:n(payload.usage.output_tokens),completion_tokens_details:{reasoning_tokens:n(payload.usage.output_tokens_details?.reasoning_tokens)}}:null};
}
