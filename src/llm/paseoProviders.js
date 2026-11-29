// N1-U.21.3 · Perfiles de servidor para generación manual de Paseos.
// El navegador elige un ID cerrado, nunca URL, credencial, modelo ni parámetros.
const fail=(status,message)=>Object.assign(new Error(message),{status});
const key=x=>typeof x==='string'?x.trim():'';
const bounded=(value,fallback,min,max)=>{const n=Number(value||fallback);return Number.isInteger(n)&&n>=min&&n<=max?n:fallback;};
const DIT='https://api.dit.ai/v1/chat/completions';
const NVIDIA='https://integrate.api.nvidia.com/v1/chat/completions';
const OR='https://openrouter.ai/api/v1/chat/completions';
const ids=new Set(['openrouter','dit-luna','dit-sol','dit-terra','nvidia-mistral']);
export function validatePaseoProfile(body){
 if(body.paseoProfile===undefined)return {};
 if(typeof body.paseoProfile!=='string'||!ids.has(body.paseoProfile)||body.mode!=='semantica'||body.semanticPresentation!=='paseo'||typeof body.semanticQuery!=='string'||body.semanticReuse!==undefined)throw fail(400,'Perfil inválido: solo generación manual de Paseos.');
 return {paseoProfile:body.paseoProfile};
}
export function createPaseoProviders({env=process.env,openrouterKey='',openrouterModel='openrouter/free',timeoutMs=60000,maxTokens=1800}={}){
 const common={maxTokens:bounded(env.AGORA_PASEO_MAX_TOKENS,maxTokens,256,4096)};
 const ditKey=key(env.DIT_API_KEY),nvKey=key(env.NVIDIA_API_KEY);
 const ditTimeout=bounded(env.DIT_TIMEOUT_MS,120000,1000,300000),nvTimeout=bounded(env.NVIDIA_TIMEOUT_MS,120000,1000,300000);
 const profiles=[
  {...common,id:'openrouter',provider:'openrouter',label:'OpenRouter',model:openrouterModel,url:OR,apiKey:key(openrouterKey),timeoutMs},
  {...common,id:'dit-luna',provider:'dit',label:'DIT · GPT-6 Luna',model:'gpt-6-luna',url:DIT,apiKey:ditKey,timeoutMs:ditTimeout},
  {...common,id:'dit-sol',provider:'dit',label:'DIT · GPT-6.2 Sol',model:'gpt-6.2-sol',url:DIT,apiKey:ditKey,timeoutMs:ditTimeout},
  ...(key(env.DIT_TERRA_MODEL)?[{...common,id:'dit-terra',provider:'dit',label:'DIT · Terra',model:key(env.DIT_TERRA_MODEL),url:DIT,apiKey:ditKey,timeoutMs:ditTimeout}]:[]),
  {...common,id:'nvidia-mistral',provider:'nvidia',label:'NVIDIA · Mistral Large 4',model:'mistralai/mistral-large-4-1t-a52b',url:NVIDIA,apiKey:nvKey,timeoutMs:nvTimeout,reasoningEffort:env.NVIDIA_REASONING_EFFORT==='high'?'high':'none'},
 ].filter(p=>p.apiKey);
 const index=new Map(profiles.map(p=>[p.id,Object.freeze(p)]));
 const requested=key(env.AGORA_PASEO_PROFILE);
 // No sustituir un perfil configurado explícitamente pero ausente por otro de pago.
 const defaultId=requested?(index.has(requested)?requested:null):profiles[0]?.id??null;
 return Object.freeze({defaultId,list:()=>profiles.map(({id,provider,label,model})=>({id,provider,label,model})),select(id){const p=index.get(id??defaultId);if(!p)throw fail(503,'El perfil de generación de Paseos no está configurado. Elegí otro perfil habilitado.');return p;}});
}
export function paseoProviderOptions(profile,messages,signal,env=process.env){
 const headers={'Authorization':`Bearer ${profile.apiKey}`,'Content-Type':'application/json','Accept':'application/json'};
 if(profile.provider==='openrouter')Object.assign(headers,{'HTTP-Referer':env.OPENROUTER_SITE_URL||'http://localhost:3000','X-Title':'Ágora · Ética nicomáquea'});
 return {method:'POST',redirect:'error',signal,headers,body:JSON.stringify({model:profile.model,stream:false,temperature:0.2,max_tokens:profile.maxTokens,messages,...(profile.provider==='nvidia'?{reasoning_effort:profile.reasoningEffort}: {})})};
}
