// N1-U.21.4e.1b · Consentimiento efímero, controlado por la sesión del servidor.
import {conclusionPacket,validateConclusionRequest} from './paseoConclusion.js';
import {createFreeArchive} from './paseoFreeArchive.js';
import {passportDecision,passportAllowsArchive} from './paseoPassportPolicy.js';
import {personalArchiveAuthorized,localArchiveRequest} from './personalArchive.js';
export {passportDecision,passportAllowsArchive};
export function createPassportHandler({sessions,allowedRequest,requireRate,json,providerEnv}){
 return async (req,res)=>{
  if(!allowedRequest(req))return json(res,403,{error:'Origen no permitido.'});
  const b=req.body;if(!b||Object.keys(b).join(',')!=='decision'||!['status','accepted','denied'].includes(b.decision))return json(res,400,{error:'Decisión de pasaporte inválida.'});
  const s=sessions.open(req,res);if(!s)return json(res,503,{error:'Sesión no disponible.'});
  const personalEnabled=providerEnv.AGORA_PERSONAL_ARCHIVE_ENABLED==='1'&&localArchiveRequest(req);
  try{if(b.decision!=='status'){requireRate(req);s.paseoPassport=b.decision;s.personalArchiveAuthorized=personalEnabled&&b.decision==='accepted';}
   return json(res,200,{decision:passportDecision(s),archiveEnabled:providerEnv.AGORA_PASEO_FREE_ARCHIVE_ENABLED==='1',...(personalEnabled?{personalArchiveEnabled:true,personalArchiveAuthorized:personalArchiveAuthorized(s)}:{}),...sessions.summary(s)});
  }catch(e){return json(res,e.status||503,{error:e.status?e.message:'No se pudo confirmar el pasaporte.'});}
 };
}
// El descriptor contiene únicamente identidades de turnos. Se reconstruye con
// el mismo contrato y la misma huella que el archivo efectuado al concluir.
export async function archiveCompletedFreeTurn({descriptor,body,result,found,session,providerEnv,paseoMemory,archive=createFreeArchive(),loadPacket=conclusionPacket,authorizedAtStart=false}){
 if(descriptor===undefined)return null;
 if(!authorizedAtStart||!passportAllowsArchive(session))return {status:'denied'};
 if(providerEnv.AGORA_PASEO_FREE_ARCHIVE_ENABLED!=='1')return {status:'disabled'};
 if(result.incomplete!==false||result.finishReason!=='stop')return {status:'incomplete'};
 try{
  const b=validateConclusionRequest(descriptor),last=b.steps.at(-1);
  if(b.action!=='reuse'||b.archiveQuestions!==undefined||b.archiveConclusion!==undefined||body.mode!=='semantica'||body.semanticPresentation!=='paseo'||body.semanticReuse||b.revision!==body.revision||b.semanticHash!==body.semanticHash||last.kind!=='libre'||last.origin!=='session'||last.ref!==body.requestId||last.question!==body.question)throw Error('Descriptor de archivo incompatible.');
  const ctx=await loadPacket(found.semanticData,b,session,paseoMemory);
  if(ctx.shared||!ctx.freeRecords.length||ctx.freeRecords.at(-1).index!==b.steps.length-1||ctx.packet.steps.at(-1).query!==body.semanticQuery)throw Error('Paso libre no verificado.');
  if(!passportAllowsArchive(session))return {status:'denied'};
  const count=await archive.store(ctx);
  return {status:'stored',count};
 }catch{console.error('[Ágora pasaporte] No se pudo confirmar el archivo inmediato.');return {status:'error'};}
}
