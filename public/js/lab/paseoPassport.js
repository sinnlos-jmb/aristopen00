// Un único permiso para archivo de Paseos; el servidor conserva la decisión.
import {conclusionRequest} from './paseoConclusion.js';
export function freeArchiveDescriptor(data,themeId,history,step,requestId){
 if(step.kind!=='libre')return undefined;
 const turns=[...history,{step,requestId}];
 return conclusionRequest({nodes:turns,revision:data.options.revision,textHash:data.options.textHash,themeId},turns,'reuse');
}
export function createPaseoPassport({doc=document,fetchImpl=globalThis.fetch,signal,onStatus=()=>{}}={}){
 let active=null,dialog=null,closed=false;
 async function send(decision){
  const response=await fetchImpl('/api/llm/paseo/passport',{method:'POST',credentials:'same-origin',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({decision})});
  const body=await response.json();if(!response.ok||!['pending','accepted','denied'].includes(body.decision))throw Error(body.error||'No se pudo comprobar el pasaporte.');onStatus(body);return body;
 }
 function choose(current){return new Promise((resolve,reject)=>{
  const d=doc.createElement('dialog');dialog=d;d.className='paseo-passport';d.setAttribute('aria-label','Pasaporte de investigación');
  d.innerHTML='<h2>Pasaporte de investigación</h2><p>¿Autorizás a Ágora a conservar durante esta sesión tus preguntas filosóficas, respuestas, contexto previo y cuadernos completos de Sol en MariaDB para revisión editorial? Los registros guardados pueden permanecer después de la sesión. No incluyas datos personales. No se incorporan automáticamente a la memoria compartida.</p><p>Podés seguir sin archivar o cambiar la decisión. Autorizar el archivo de un paseo conserva su contexto previo, incluidas sus preguntas anteriores. Revocar detiene nuevas operaciones de archivo; no borra registros ya guardados. Las generaciones siguen enviando material al proveedor elegido; este permiso no controla su tratamiento externo. Las explicaciones y cierres estrictamente canónicos conservan su memoria editorial independiente.</p><p role="status" data-passport-status></p><button type="button" data-decision="accepted">Autorizar durante esta sesión</button> <button type="button" data-decision="denied">Continuar sin archivo personal</button> <button type="button" data-cancel-passport>Cancelar</button>';
  if(current.personalArchiveEnabled){const paragraphs=d.querySelectorAll('p');paragraphs[0].textContent='¿Autorizás a Ágora a conservar durante esta sesión tus preguntas, respuestas, contextos, cuadernos, manual, fichas, notas, grafos, variantes e investigaciones personales en MariaDB? Una única autorización abarca todo el archivo de investigación habilitado. Los registros permanecen después de la sesión.';paragraphs[1].textContent='Las copias personales se guardan cuando elegís hacerlo; incluyen materiales y diálogos históricos. No se incorporan automáticamente al catálogo ni a la memoria compartida. Podés cambiar el permiso: revocar detiene nuevos archivos, no elimina los existentes. Las generaciones siguen enviando su propio contexto al proveedor elegido; este permiso no autoriza enviar las notas o fichas personales al LLM. No incluyas datos sensibles durante el piloto.';}
  d.querySelector('[data-passport-status]').textContent=current.personalArchiveEnabled&&current.decision==='accepted'&&!current.personalArchiveAuthorized?'Confirmá una vez el alcance ampliado del pasaporte.':current.decision==='accepted'?'Ya autorizado. Podés cambiar la decisión para operaciones futuras.':current.decision==='denied'?'Actualmente sin archivo personal.':'';
  let settled=false;const finish=value=>{if(settled)return;settled=true;dialog=null;d.remove();resolve(value);};
  d.addEventListener('cancel',e=>{e.preventDefault();finish(null);});
  d.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-cancel-passport')){finish(null);return;}if(!b.dataset.decision)return;d.querySelectorAll('button').forEach(x=>x.disabled=true);try{const status=await send(b.dataset.decision);finish(status);}catch(err){d.querySelector('[data-passport-status]').textContent=err.message;d.querySelectorAll('button').forEach(x=>x.disabled=false);}});
  d.addEventListener('close',()=>finish(null),{once:true});doc.body.append(d);try{d.showModal();}catch(err){dialog=null;d.remove();reject(err);}
 });}
 function ensure(force=false){if(closed)return Promise.resolve(null);if(active)return active;active=(async()=>{const status=await send('status');if(closed)return null;if(!status.archiveEnabled&&!status.personalArchiveEnabled&&!force)return status;if(force||status.decision==='pending'||(status.personalArchiveEnabled&&status.decision==='accepted'&&!status.personalArchiveAuthorized))return choose(status);return status;})().finally(()=>{active=null;});return active;}
 return {ensure,refresh:()=>send('status'),destroy(){closed=true;if(dialog?.open)dialog.close();dialog?.remove();dialog=null;}};
}
