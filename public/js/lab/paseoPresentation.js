// N1-U.21.2b · Consentimiento y procedencia de cada paso; sin acceso al proveedor.
import {checkPaseoStep,verifyPaseoAnswer} from './paseos.js';
export const PASEO_MODES=Object.freeze({reuse:'Reutilizar explicaciones',generate:'Generar con IA',editorial:'Lectura editorial'});
// Los perfiles se anuncian desde el servidor; nunca se transmiten claves ni URLs.
const PROFILE_PROVIDERS=Object.freeze({'openrouter':'openrouter','dit-luna':'dit','dit-sol':'dit','dit-terra':'dit','nvidia-mistral':'nvidia','openai-luna':'openai','openai-terra':'openai','openai-sol':'openai','openai-gpt54':'openai','openai-gpt54-mini':'openai'});
export function paseoCapabilities(status){
 const base={memory:status?.paseoMemoryEnabled===true,configured:status?.configured===true,remaining:Number.isInteger(status?.remaining)&&status.remaining>=0?status.remaining:null};
 if(!Array.isArray(status?.paseoProfiles))return base; // servidor 21.2a: solo OpenRouter
 const profiles=status.paseoProfiles.filter(p=>p&&Object.hasOwn(PROFILE_PROVIDERS,p.id)&&p.provider===PROFILE_PROVIDERS[p.id]&&typeof p.label==='string'&&typeof p.model==='string'&&p.model.trim()).map(({id,provider,label,model})=>({id,provider,label,model}));
 const unique=profiles.filter((p,i)=>profiles.findIndex(x=>x.id===p.id)===i);
 return {...base,configured:unique.length>0,profiles:unique,profile:unique.some(p=>p.id===status.paseoDefaultProfile)?status.paseoDefaultProfile:null};
}
export const activePaseoProfile=c=>c.profiles?.find(p=>p.id===c.profile)||null;
export function setPaseoProfile(c,id){if(!c.profiles?.some(p=>p.id===id))return false;c.profile=id;return true;}
export const canGenerate=c=>c.configured&&c.remaining!==0&&(!c.profiles||!!activePaseoProfile(c));
export const defaultPaseoMode=c=>c.memory?'reuse':'editorial';
export function availablePaseoMode(mode,c){
 return mode==='reuse'?c.memory:mode==='generate'?canGenerate(c):mode==='editorial';
}
export function paseoRequest(data,step,mode,cap,requestId){
 if(!['reuse','generate'].includes(mode)||!availablePaseoMode(mode,cap))throw Error('Este modo no está disponible.');
 if(mode==='reuse'&&(step.kind==='libre'||step.previousId))throw Error('Una pregunta propia no se recupera de la memoria compartida.');
 checkPaseoStep(data,step);
 return {mode:'semantica',semanticPresentation:'paseo',requestId,question:step.question,revision:data.options.revision,semanticHash:data.options.textHash,semanticQuery:step.query,...(mode==='reuse'?{semanticReuse:true}:{...(step.previousId?{semanticPreviousId:step.previousId}:{}),...(cap.profiles?{paseoProfile:activePaseoProfile(cap).id}:{})})};
}
export function receivedPaseoTurn(data,step,answer,mode,requestId,cap=null){
 const trace=verifyPaseoAnswer(data,step,answer);
 if(mode==='reuse'){
  if(answer.reused!==true||!['propuesto','aprobado'].includes(answer.memoryState)||typeof answer.memoryId!=='string'||!/^[1-9]\d*$/.test(answer.memoryId)||answer.incomplete!==false||answer.usage!==null||trace.antecedente!==undefined)throw Error('El servidor no confirmó una recuperación válida. Revisá la versión de Express y el cupo antes de reintentar.');
 }else if(mode!=='generate'||answer.reused===true)throw Error('La procedencia de la explicación no coincide con el modo elegido.');
 if(mode==='generate'&&cap?.profiles){const profile=activePaseoProfile(cap);if(!profile||answer.providerProfile!==profile.id||answer.provider!==profile.provider||answer.requestedModel!==profile.model)throw Error('El servidor no confirmó el perfil de generación elegido. Revisá la versión de Express.');}
 // Una recuperación no fue registrada como turno de IA en la sesión del servidor.
 return {step,trace,text:answer.answer,sources:answer.sources,model:answer.model,provider:answer.provider, incomplete:answer.incomplete,...(mode==='reuse'?{reused:true,memoryId:answer.memoryId,memoryState:answer.memoryState}:{requestId,memoryStored:answer.memoryStored===true,providerProfile:answer.providerProfile,requestedModel:answer.requestedModel,reportedModel:answer.reportedModel,providerLatencyMs:Number.isFinite(answer.providerLatencyMs)&&answer.providerLatencyMs>=0?answer.providerLatencyMs:null,usage:answer.usage??null})};
}
