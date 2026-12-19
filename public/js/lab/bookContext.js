import {construirModeloArquitectura} from './architectureModel.js';
import {fetchLabJSON} from './labCorpus.js';

export const structureLabels=['Libro','Macrounidad','Unidad','Momento','Subunidad'];
export const structureRelations=['CONTIENE_MACROUNIDAD','CONTIENE_UNIDAD','CONTIENE_MOMENTO','CONTIENE_SUBUNIDAD','LOCALIZADO_EN'];
export const structureExample={
 title:'Del núcleo al Libro I',
 guide:'Seguí cada núcleo hasta su unidad y la macrounidad propuesta que la contiene. Es una ubicación editorial.',
 query:'MATCH (n:Nucleo)-[:LOCALIZADO_EN]->(u:Unidad)<-[:CONTIENE_UNIDAD]-(m:Macrounidad)\nRETURN n.id, u.titulo, m.capitulos, m.titulo'
};
export async function loadStructure(lectura,signal){
 const proposal=await fetchLabJSON('/lab/n1u1-propuestas-libro-i.json',signal);
 return construirModeloArquitectura(lectura,proposal);
}

// En cada ficha solo se incorporan los ancestros de sus propias referencias.
// El mapa libre recorre la arquitectura completa, con las mismas claves editoriales.
export function addBookContext(graph,model,nuclei,mode='libre'){
 if(!model)return graph;
 if(graph.revision!==model.revision)throw Error('La arquitectura y la red pertenecen a revisiones distintas.');
 const {nodes,edges}=graph;
 function put(key,label,props){
  const old=nodes.get(key);
  if(old&&old.label!==label)throw Error('Identidad estructural ambigua '+key);
  nodes.set(key,{key,label,graphId:old?.graphId??null,props:{...old?.props,...props}});
  return key;
 }
 function link(from,to,type){
  const key=JSON.stringify([from,to,type,{}]);
  if(!nodes.has(from)||!nodes.has(to))throw Error('Referencia estructural ausente '+key);
  if(!edges.has(key))edges.set(key,{key,from,to,type,props:{id:key}});
 }
 const book=put('libro:EN.I','Libro',{id:'EN.I',titulo:'Ética nicomáquea · Libro I'});
 const used=[...nuclei].filter(n=>nodes.has('nucleo:'+n.id));
 for(const {unidades,unit_ids,...macro} of model.macros){
  if(mode==='libre'){
   put(macro.id,'Macrounidad',macro);
   link(book,macro.id,'CONTIENE_MACROUNIDAD');
  }
  for(const u of unidades){
   const subKey=s=>mode==='educacion'?'sub:'+s:mode==='ergon'?'subunidad:'+u.id+':'+s:'subunidad:'+s;
   const local=used.filter(n=>n.unidad===u.id);
   if(mode!=='libre'&&!local.length&&!u.subunidades.some(s=>nodes.has(subKey(s.id))))continue;
   if(mode!=='libre'&&!nodes.has(macro.id)){
    put(macro.id,'Macrounidad',macro);link(book,macro.id,'CONTIENE_MACROUNIDAD');
   }
   const contexto=macro.capitulos+' · '+macro.titulo;
   const unit=put('unidad:'+u.id,'Unidad',{id:u.id,titulo:u.titulo,resumen:u.resumen,macro:macro.id,contexto});
   link(macro.id,unit,'CONTIENE_UNIDAD');
   for(const n of local){
    const key='nucleo:'+n.id;
    put(key,'Nucleo',{unidad:u.id,macro:macro.id,contexto:contexto+' → '+u.titulo});
    link(key,unit,'LOCALIZADO_EN');
   }
   for(const m of model.momentosPorUnidad.get(u.id)){
    const ids=m.subIds.filter(s=>mode==='libre'||nodes.has(subKey(s)));
    if(!ids.length)continue;
    const id=mode==='ergon'?m.id.replace('registrado:'+u.id+':',''):m.id;
    const mk=put(mode==='ergon'?'momento:'+u.id+':'+id:'momento:'+id,'Momento',
      {id,titulo:m.titulo,texto:m.texto,origen:m.origen,unidad:u.id,macro:macro.id,contexto:contexto+' → '+u.titulo});
    link(unit,mk,'CONTIENE_MOMENTO');
    for(const sid of ids){
     const s=model.subs.get(sid);
     const sk=put(subKey(sid),'Subunidad',{id:sid,titulo:s.titulo||sid,bekker:s.bekker,unidad:u.id,momento:id,macro:macro.id,
       contexto:contexto+' → '+u.titulo+' → '+m.titulo+' ('+m.origen+')'});
     link(mk,sk,'CONTIENE_SUBUNIDAD');
    }
   }
  }
 }
 return graph;
}
