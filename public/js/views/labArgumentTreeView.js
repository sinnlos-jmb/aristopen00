import {montarReferencias} from '../lab/consultaConjunta.js';
import {loadFreeGraph} from './labFreePlaygroundView.js';
import {fetchLabJSON} from '../lab/revisionI0727.js';
import {prepareTreeData} from '../lab/argumentTreeData.js';
import {mountArgumentTree} from '../lab/argumentTreeView.js';

export function createLabArgumentTreeView(App){
 const el=document.createElement('section'),frame=document.createElement('iframe');
 const status=document.createElement('p');
 el.className='view-lab';
 el.style.cssText='display:flex;flex-direction:column;min-height:0;padding:0;overflow:hidden';
 frame.title='Árboles y argumentos de la Ética nicomáquea';
 frame.style.cssText='width:100%;flex:1;min-height:0;border:0;visibility:hidden';
 status.setAttribute('role','status');
 status.textContent='Preparando el árbol con la revisión activa…';
 const controller=new AbortController(),{signal}=controller;
 // Un documento propio mantiene el lector y el zoom separados de los estilos de la SPA.
 const shell=new Promise((resolve,reject)=>{
  frame.onload=()=>{
   const doc=frame.contentDocument;
   if(doc?.getElementById('forest'))resolve(doc);
   else if(doc?.URL!=='about:blank')reject(Error('No se encontró la plantilla de Árboles.'));
  };
  frame.onerror=()=>reject(Error('No se pudo cargar la plantilla de Árboles.'));
  signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
 });
 frame.src='/lab/arboles-lectura.html?v=22.7b.5b';
 el.append(status,frame);
 const ready=Promise.all([shell,loadFreeGraph(App.S,signal),fetchLabJSON('/lab/arboles-lectura.json',signal)])
 .then(([doc,graph,model])=>{
  if(signal.aborted)return;
  const pack=prepareTreeData(graph,model);
  const footer=doc.querySelector?.('.foot span');
  if(footer&&model.edicion_lectura)footer.textContent='Edición de lectura · I.7 §27 revisado · Libro I';
  const refs=document.createElement('div');
  el.insertBefore(refs,frame);
  montarReferencias(refs,graph,App.S,signal);
  status.remove();frame.style.visibility='visible';
  mountArgumentTree(doc,pack);
 }).catch(e=>{
  if(signal.aborted)return;
  frame.remove();el.replaceChildren(status);
  status.setAttribute('role','alert');status.textContent='No se pudo abrir Árboles y argumentos. '+e.message;
 });
 return {el,ready,destroy(){controller.abort();frame.onload=frame.onerror=null;el.replaceChildren()}};
}
