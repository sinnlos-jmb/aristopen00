// Proyección de lectura. Una coincidencia de subunidad nunca se convierte
// en una remisión explícita de la ficha ni en una inferencia argumentativa.
import {proyectarDuracion} from './duracionI0727.js';
export function projectArguments(graph) {
 const nodes=graph.nodes,adj=new Map();
 for(const {from,to,type} of graph.edges.values()){
  const key=from+'|'+type;
  if(!adj.has(key))adj.set(key,new Set());
  adj.get(key).add(to);
 }
 const out=(key,rel)=>[...(adj.get(key+'|'+rel)||[])];
 const keys=type=>[...nodes.values()].filter(n=>n.label===type).map(n=>n.key);
 const props=k=>nodes.get(k)?.props||{};
 const unique=a=>[...new Set(a.filter(Boolean))];
 const support=k=>unique(out(k,'FUNDAMENTADO_EN').flatMap(e=>{
  const v=props(e);
  return v.tipo==='textual'&&v.subunidad?['subunidad:'+v.subunidad]:out(e,'LOCALIZADO_EN').filter(s=>nodes.get(s)?.label==='Subunidad')
 }));
 const cards={},nuclei={},propositions={};
 for(const k of keys('Ficha')){
  const steps=out(k,'CONTIENE_PASO'),all=[k,...steps],v=props(k);
  cards[k]={
   title:v.titulo,desc:v.interpretacion||v.adaptacion||v.introduccion?.join('\n\n')||'',
   steps:steps.map(id=>{const p=props(id);return {title:p.titulo,body:p.comentario||p.texto,ref:p.sub_ids?.join(' · ')||p.sub_id}}),
   refs:unique(all.flatMap(t=>out(t,'SE_APOYA_EN'))),
   links:unique(all.flatMap(t=>out(t,'REMITE_A_NUCLEO'))),
   props:unique(out(k,'USA_ARTICULACION').flatMap(t=>out(t,'CONTIENE_PROPOSICION')))
  };
 }
 for(const k of keys('Nucleo')){
  const p=props(k),uses=out(k,'CONTIENE_MANIFESTACION'),refs=support(k);
  const functions=unique((p.aristas_funcionales_existentes||[]).flatMap(s=>s.split('--').map(id=>'concepto:funcional:'+id))).filter(id=>nodes.has(id));
  const fichas=[];
  for(const [id,f] of Object.entries(cards)){
   const shared=refs.filter(r=>f.refs.includes(r));
   if(f.links.includes(k)||shared.length)fichas.push({id,direct:f.links.includes(k),shared});
  }
  fichas.sort((a,b)=>Number(b.direct)-Number(a.direct));
  nuclei[k]={title:p.titulo,desc:p.formulacion,uses,refs,functions,fichas,
   concepts:unique(uses.flatMap(id=>out(id,'MANIFIESTA')))};
 }
 for(const k of keys('Proposicion')){
  const p=props(k),refs=support(k),uses=out(k,'REUTILIZA_MANIFESTACION');
  const links=[];
  for(const [id,n] of Object.entries(nuclei)){
   const shared=refs.filter(r=>n.refs.includes(r));
   const reused=uses.filter(m=>n.uses.includes(m));
   if(reused.length||shared.length)links.push({id,shared,reused});
  }
  propositions[k]={title:p.formulacion,refs,links,uses,
    concepts:unique(uses.flatMap(m=>out(m,'MANIFIESTA'))),
    fichas:Object.keys(cards).filter(id=>cards[id].props.includes(k))};
 }
 return {cards,nuclei,propositions};
}

export function prepareTreeData(graph,model) {
 if(graph.revision!==model.revision||graph.textHash!==model.textHash)
  throw Error('La revisión del catálogo o el texto cambió. Actualizá la edición de Árboles antes de combinar las fuentes.');
 const {data,terms}=model;
 for(const [id,v] of Object.entries(data.P)){
  const p=graph.nodes.get('parrafo:'+id)?.props;
  if(!p||p.es?.length!==v.esLength||p.gr?.length!==v.grLength||p.capitulo!==v.chapter)
   throw Error('La lectura activa no coincide en el párrafo '+id+'.');
  v.es=p.es;v.gr=p.gr;
 }
 for(const [id,v] of Object.entries(data.D))if(v.kind==='Subunidad'&&!graph.nodes.has(id))
  throw Error('Falta el pasaje '+v.meta+' en el catálogo activo.');
 const args=projectArguments(graph);
 proyectarDuracion(graph,data);
 for(const key of [...Object.keys(terms.H),...data.sections['Núcleos'],...data.sections.Fichas,...Object.keys(terms.X).filter(k=>terms.X[k].kind==='Proposición')]){
  if(!graph.nodes.has(key))throw Error('El catálogo activo no contiene '+key+'.');
 }
 Object.assign(terms,{args});
 return {data,terms};
}
