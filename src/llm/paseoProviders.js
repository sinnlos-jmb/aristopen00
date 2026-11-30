// N1-U.21.3a · Perfiles de servidor para generación manual de Paseos.
// El navegador elige un ID cerrado, nunca URL, credencial, modelo ni parámetros.
const fail=(status,message)=>Object.assign(new Error(message),{status});
const key=x=>typeof x==='string'?x.trim():'';
import {readProviderEnv,positiveInteger,milliseconds,temperature,modelId,reasoningEffort,openRouterGeneration} from './providerConfig.js';
import {openAIProfiles,openAIOptions} from './openaiResponses.js';
const DIT='https://api.dit.ai/v1/chat/completions';
const NVIDIA='https://integrate.api.nvidia.com/v1/chat/completions';
const OR='https://openrouter.ai/api/v1/chat/completions';
const ids=new Set(['openrouter','dit-luna','dit-sol','dit-terra','nvidia-mistral','openai-luna','openai-terra','openai-sol','openai-gpt54','openai-gpt54-mini']);
export function validatePaseoProfile(body){
 if(body.paseoProfile===undefined)return {};
 if(typeof body.paseoProfile!=='string'||!ids.has(body.paseoProfile)||body.mode!=='semantica'||body.semanticPresentation!=='paseo'||typeof body.semanticQuery!=='string'||body.semanticReuse!==undefined)throw fail(400,'Perfil inválido: solo generación manual de Paseos.');
 return {paseoProfile:body.paseoProfile};
}
export function createPaseoProviders({env=readProviderEnv(),openrouterKey=env.OPENROUTER_API_KEY||'',openrouterModel=modelId(env,'OPENROUTER_MODEL','openrouter/free'),timeoutMs,maxTokens,openrouterTemperature}={}){
 const general=openRouterGeneration(env);
 const common={maxTokens:positiveInteger(env,'AGORA_PASEO_MAX_TOKENS',maxTokens??general.maxTokens),temperature:temperature(env,'AGORA_PASEO_TEMPERATURE',openrouterTemperature??general.temperature)};
 const ditKey=key(env.DIT_API_KEY),nvKey=key(env.NVIDIA_API_KEY);
 const dit={maxTokens:positiveInteger(env,'DIT_MAX_TOKENS',common.maxTokens),timeoutMs:milliseconds(env,'DIT_TIMEOUT_MS',120000),temperature:temperature(env,'DIT_TEMPERATURE',common.temperature)};
 const nv={maxTokens:positiveInteger(env,'NVIDIA_MAX_TOKENS',common.maxTokens),timeoutMs:milliseconds(env,'NVIDIA_TIMEOUT_MS',120000),temperature:temperature(env,'NVIDIA_TEMPERATURE',common.temperature)};
 const profiles=[
  {id:'openrouter',provider:'openrouter',label:'OpenRouter',model:openrouterModel,url:OR,apiKey:key(openrouterKey),timeoutMs:timeoutMs??general.timeoutMs,maxTokens:positiveInteger(env,'OPENROUTER_PASEO_MAX_TOKENS',common.maxTokens),temperature:temperature(env,'OPENROUTER_PASEO_TEMPERATURE',common.temperature)},
  {...dit,id:'dit-luna',provider:'dit',label:'DIT · GPT-6 Luna',model:modelId(env,'DIT_LUNA_MODEL','gpt-6-luna'),url:DIT,apiKey:ditKey},
  {...dit,id:'dit-sol',provider:'dit',label:'DIT · GPT-6.2 Sol',model:modelId(env,'DIT_SOL_MODEL','gpt-6.2-sol'),url:DIT,apiKey:ditKey},
  ...(key(env.DIT_TERRA_MODEL)?[{...dit,id:'dit-terra',provider:'dit',label:'DIT · Terra',model:modelId(env,'DIT_TERRA_MODEL'),url:DIT,apiKey:ditKey}]:[]),
  {...nv,id:'nvidia-mistral',provider:'nvidia',label:'NVIDIA · Mistral Large 4',model:modelId(env,'NVIDIA_MODEL','mistralai/mistral-large-4-1t-a52b'),url:NVIDIA,apiKey:nvKey,reasoningEffort:reasoningEffort(env,'NVIDIA_REASONING_EFFORT')},
  ...openAIProfiles(env,common),
 ].filter(p=>p.apiKey);
 const index=new Map(profiles.map(p=>[p.id,Object.freeze(p)]));
 const requested=key(env.AGORA_PASEO_PROFILE);
 // No sustituir un perfil configurado explícitamente pero ausente por otro de pago.
 const defaultId=requested?(index.has(requested)?requested:null):profiles[0]?.id??null;
 return Object.freeze({defaultId,list:()=>profiles.map(({id,provider,label,model,maxTokens,timeoutMs,temperature,reasoningEffort})=>({id,provider,label,model,maxTokens,timeoutMs,temperature,...(reasoningEffort===undefined?{}:{reasoningEffort})})),select(id){const p=index.get(id??defaultId);if(!p)throw fail(503,'El perfil de generación de Paseos no está configurado. Elegí otro perfil habilitado.');return p;}});
}
export function paseoProviderOptions(profile,messages,signal,env=process.env){
 const headers={'Authorization':`Bearer ${profile.apiKey}`,'Content-Type':'application/json','Accept':'application/json'};
 if(profile.provider==='openai')return openAIOptions(profile,messages,signal);
 if(profile.provider==='openrouter')Object.assign(headers,{'HTTP-Referer':env.OPENROUTER_SITE_URL||'http://localhost:3000','X-Title':'Ágora · Ética nicomáquea'});
 return {method:'POST',redirect:'error',signal,headers,body:JSON.stringify({model:profile.model,stream:false,temperature:profile.temperature,max_tokens:profile.maxTokens,messages,...(profile.provider==='nvidia'?{reasoning_effort:profile.reasoningEffort}: {})})};
}
