// 22.7b.2b · Ciclo de vida común para la SPA y la ruta histórica.
// No toca los IDs globales del marco de Ágora ni monta una segunda aplicación.
export function createEducationView({doc=globalThis.document,load,render}){
 const el=doc.createElement('div');el.className='view-lab scrollable has-scroll education-integrated';
 const content=doc.createElement('div');content.className='ei-content';el.append(content);
 const eyebrow=doc.createElement('p');eyebrow.className='eyebrow';eyebrow.textContent='Experimento de solo lectura · Propuesta editorial';content.append(eyebrow);
 const title=doc.createElement('h1');title.textContent='¿Por qué la educación es tarea de la ciudad?';content.append(title);
 const status=doc.createElement('p');status.setAttribute('role','status');status.className='status';status.textContent='Comprobando el corpus activo…';content.append(status);
 const panel=doc.createElement('section');panel.hidden=true;content.append(panel);
 const controller=new AbortController();let disposed=false,mounted=null;
 const ready=Promise.resolve().then(()=>{if(!disposed)return load(controller.signal);}).then(data=>{
  if(disposed)return;
  mounted=render(panel,data);
  status.textContent=`Revisión comprobada: ${data.m.revision} · Proyección local sin escrituras.`;
  panel.hidden=false;
 }).catch(error=>{if(disposed)return;mounted?.destroy();mounted=null;panel.replaceChildren();panel.hidden=true;status.textContent='Experimento bloqueado: '+(error?.message||String(error));status.className='error';});
 return {el,ready,destroy(){if(disposed)return;disposed=true;controller.abort();mounted?.destroy();mounted=null;panel.replaceChildren();}};
}
