// N1-U.21.2b · Consentimiento y procedencia de cada paso; sin acceso al proveedor.
import {checkPaseoStep,verifyPaseoAnswer} from './paseos.js';
export const PASEO_MODES=Object.freeze({reuse:'Reutilizar explicaciones',generate:'Generar con IA',editorial:'Lectura editorial'});
export function paseoCapabilities(status){
 return {memory:status?.paseoMemoryEnabled===true,configured:status?.configured===true,remaining:Number.isInteger(status?.remaining)&&status.remaining>=0?status.remaining:null};
}
export const canGenerate=c=>c.configured&&c.remaining!==0;
export const defaultPaseoMode=c=>c.memory?'reuse':'editorial';
export function availablePaseoMode(mode,c){
 return mode==='reuse'?c.memory:mode==='generate'?canGenerate(c):mode==='editorial';
}
export function paseoRequest(data,step,mode,cap,requestId){
 if(!['reuse','generate'].includes(mode)||!availablePaseoMode(mode,cap))throw Error('Este modo no está disponible.');
 if(mode==='reuse'&&(step.kind==='libre'||step.previousId))throw Error('Una pregunta propia no se recupera de la memoria compartida.');
 checkPaseoStep(data,step);
 return {mode:'semantica',semanticPresentation:'paseo',requestId,question:step.question,revision:data.options.revision,semanticHash:data.options.textHash,semanticQuery:step.query,...(mode==='reuse'?{semanticReuse:true}:step.previousId?{semanticPreviousId:step.previousId}:{})};
}
export function receivedPaseoTurn(data,step,answer,mode,requestId){
 const trace=verifyPaseoAnswer(data,step,answer);
 if(mode==='reuse'){
  if(answer.reused!==true||!['propuesto','aprobado'].includes(answer.memoryState)||typeof answer.memoryId!=='string'||!/^[1-9]\d*$/.test(answer.memoryId)||answer.incomplete!==false||answer.usage!==null||trace.antecedente!==undefined)throw Error('El servidor no confirmó una recuperación válida. Revisá la versión de Express y el cupo antes de reintentar.');
 }else if(mode!=='generate'||answer.reused===true)throw Error('La procedencia de la explicación no coincide con el modo elegido.');
 // Una recuperación no fue registrada como turno de IA en la sesión del servidor.
 return {step,trace,text:answer.answer,sources:answer.sources,model:answer.model,provider:answer.provider, incomplete:answer.incomplete,...(mode==='reuse'?{reused:true,memoryId:answer.memoryId,memoryState:answer.memoryState}:{requestId,memoryStored:answer.memoryStored===true})};
}
