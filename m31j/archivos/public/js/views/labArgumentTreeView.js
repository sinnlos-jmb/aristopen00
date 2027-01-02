import {botonArgumentos} from '../lab/visorII.js'
import {arbolConLibros} from '../lab/estructuraII.js'
import {montarReferencias,cargarConjunta} from '../lab/consultaConjunta.js';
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
 .then(async ([doc,graph,model])=>{
  if(signal.aborted)return;
  let pack=prepareTreeData(graph,model),lectura,fallo
  try{
   lectura=await cargarConjunta(graph,App.S,signal)
   pack=arbolConLibros(pack,lectura.graph)
  }catch(e){fallo=e.message;lectura=null}
  if(signal.aborted)return;
  const footer=doc.querySelector?.('.foot span');
  if(footer&&model.edicion_lectura)footer.textContent='Edición de lectura · I.7 §27 revisado · Libro I';
  const refs=document.createElement('div');
  el.insertBefore(refs,frame);
  if(fallo){
   const aviso=document.createElement('p')
   aviso.setAttribute('role','status')
   aviso.textContent='Se mantiene el árbol del I. No se pudo verificar el II. '+fallo
   refs.append(aviso)
  }
  if(footer&&lectura?.graph.estructuraII)footer.textContent='Edición de lectura · Libro I y II.1'
  if(lectura?.graph.argumentosII){
   const abrir=botonArgumentos(refs,lectura,signal)
   if(lectura.graph.cierreII){
    const {cierreII:c,estructuraII:s,argumentosII:a}=lectura.graph
    pack.abrirCierre=abrir
    pack.ejesII=new Map(c.ejes.map(e=>[e.titulo,e.id]))
    for(const t of c.rutas){
     const q=a.preguntas.find(x=>x.codigo===t.codigo),k='interrogante:'+q.id
     const eje=c.ejes.find(e=>e.id===t.ejes[0])
     const links=q.recortes.map(id=>'subunidad:'+s.recortes[Number(id.slice(1))-1].id)
     pack.data.D[k]={kind:'Interrogante',meta:'II.1 · '+q.codigo,title:q.titulo,desc:q.pregunta,more:t.criterio+' · Retomar en '+t.retomar,links,preguntaII:q.codigo}
     pack.data.sections[eje.titulo].push(k)
    }
   }
   if(lectura.graph.fichasII){
    const {fichas,relaciones}=lectura.graph.fichasII
    const {sections,D}=pack.data,porCodigo=new Map(fichas.map(f=>[f.codigo,f.key]))
    const ids=new Map(fichas.map(f=>[f.key,f.codigo]))
    pack.abrirFichaII=k=>abrir(ids.get(k))
    pack.fichasII=ids
    for(const f of fichas.filter(v=>v.uso==='nueva')){
     const links=relaciones.filter(e=>e.desde===f.codigo).map(e=>porCodigo.get(e.hacia))
     D[f.key]={kind:'Ficha',meta:'I y II.1',title:f.titulo,desc:f.pregunta,links}
     pack.terms.args.cards[f.key]={title:f.titulo,desc:f.pregunta+' '+f.respuesta,steps:[],refs:[],links:[],props:[]}
     sections.Fichas.push(f.key)
    }
   }
  }
  montarReferencias(refs,graph,App.S,signal,lectura);
  status.remove();frame.style.visibility='visible';
  mountArgumentTree(doc,pack);
 }).catch(e=>{
  if(signal.aborted)return;
  frame.remove();el.replaceChildren(status);
  status.setAttribute('role','alert');status.textContent='No se pudo abrir Árboles y argumentos. '+e.message;
 });
 return {el,ready,destroy(){controller.abort();frame.onload=frame.onerror=null;el.replaceChildren()}};
}
