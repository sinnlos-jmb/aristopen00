// 21.4a · Proyección de relaciones registradas; las conexiones de apoyo son documentales.
import {FICHAS_PUBLICAS} from './architecturePublicRoutes.js';
import {compactFaq} from './paseoCompactFaq.js';
const arr=x=>Array.isArray(x)?x:[];
const unique=x=>[...new Set(x)];
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
export function buildPaseoExploration(graph,data,lectura,files){
 const nodes=new Map(graph.nodes.map(n=>[n.id,n])), edges=new Map(graph.edges.map(e=>[e.id,e]));
 const links=new Map(), base=new Set(nodes.keys());
 const add=(e)=>{require(nodes.has(e.source)&&nodes.has(e.target)&&!edges.has(e.id),'Conexión de exploración inválida.');edges.set(e.id,e);for(const id of [e.source,e.target]){if(!links.has(id))links.set(id,[]);links.get(id).push(e.id);}};
 const raw=data.check.graph;
 require(raw?.revision===graph.revision&&!raw.issues?.length,'Tagueo incompatible con el paseo.');
 for(const n of raw.nodes){const id=`concepto:${n.uid}`;nodes.set(id,{id,kind:'concepto',label:n.label,uid:n.uid,gr:n.gr,tree:n.tree,type:n.tipo,source:n.source});}
 for(const e of raw.edges)add({id:`concepto-arista:${e.uid}`,kind:'conceptual',source:`concepto:${e.desde}`,target:`concepto:${e.hacia}`,label:e.label||e.rel||e.tipo,type:e.tipo,voice:e.voz,reference:e.ref,provenance:e.fuente,original:e.source??null});
 for(const [i,e] of arr(raw.identidades).entries())add({id:`identidad:${i}`,kind:'identidad',source:`concepto:${e.estatico}`,target:`concepto:${e.funcional}`,label:'Identidad registrada',provenance:e.fuente});
 for(const [i,e] of arr(raw.remisiones).entries())add({id:`remision:${i}`,kind:'remision',source:`concepto:${e.desde}`,target:`concepto:${e.hacia}`,label:'Remite a',provenance:e.fuente,sense:e.sentido});
 for(const n of graph.nodes)for(const uid of unique(n.concepts.map(c=>c.uid))){add({id:`manifestacion:${n.id}:${uid}`,kind:'documental',source:n.id,target:`concepto:${uid}`,label:'Concepto del núcleo',provenance:'manifestaciones del núcleo',reference:n.focus});}
 let sheetWarning='';
 // Construir fichas en un mapa separado: si hay una incoherencia, no mostrar ninguna.
 try{
  const [f5,f6,f7]=files||[];
  require(lectura?.revision===graph.revision&&[f5,f6,f7].every(f=>f?.fuente?.revision===graph.revision),'Fichas de otra revisión o no disponibles.');
  require(Array.isArray(f5.fichas)&&Array.isArray(f6.puentes)&&Array.isArray(f7.fichas)&&Array.isArray(f7.red?.relaciones),'Catálogo de fichas incompleto.');
  const units=new Map();for(const u of lectura.tags?.unidades||[])for(const s of u.subunidades||[])units.set(s.id,units.has(s.id)?null:u.id);
  const fs=new Map(), es=[];
  const slugs=new Map(Object.entries(FICHAS_PUBLICAS).map(([slug,id])=>[id,slug]));
  for(const f of [...f5.fichas,...f7.fichas]){
   require(slugs.has(f.id)&&!fs.has(f.id)&&typeof f.titulo==='string','Identidad de ficha no verificada.');
   const supports=unique([...arr(f.pasos),...arr(f.apoyos),...arr(f6.puentes.find(p=>p.ficha_id===f.id)?.apoyos)].map(s=>s.sub_id));
   require(supports.every(s=>units.get(s)),'Apoyo de ficha ausente o ambiguo.');
   const verifiedSupports=supports.map(sub=>({sub,unit:units.get(sub)}));
   fs.set(f.id,{id:`ficha:${f.id}`,kind:'ficha',label:f.titulo,fichaId:f.id,url:`/#/fichas/${slugs.get(f.id)}`,intro:arr(f.introduccion),references:arr(f.referencias),state:f.fuente_editorial?.estado||'propuesta editorial',supports:verifiedSupports,compact:compactFaq(f,f6.puentes.find(p=>p.ficha_id===f.id),verifiedSupports,{proemioRelations:data.proemioRelations,revision:graph.revision})});
  }
  for(const n of graph.nodes){const nucleus=data.check.nodes.get(n.focus);for(const f of fs.values()){
   const refs=f.supports.filter(s=>nucleus.evidencias.some(e=>e.obra==='EN'&&e.libro===1&&e.unidad===s.unit&&e.subunidad===s.sub));
   if(refs.length)es.push({id:`apoyo:${n.id}:${f.fichaId}`,kind:'apoyo',source:n.id,target:f.id,label:'Apoyo compartido',reference:refs.map(s=>`${s.unit}/${s.sub}`).join('; '),provenance:'Coincidencia documental exacta; no implica inferencia.'});
  }}
  const ids=new Set();for(const r of f7.red.relaciones){require(r.id&&!ids.has(r.id)&&fs.has(r.desde)&&fs.has(r.hacia)&&r.desde!==r.hacia&&typeof r.nombre==='string'&&typeof r.explicacion==='string','Relación entre fichas inválida.');ids.add(r.id);es.push({id:`ficha-arista:${r.id}`,kind:'ficha-relacion',source:fs.get(r.desde).id,target:fs.get(r.hacia).id,label:r.nombre,justification:r.explicacion,state:f7.red.estado,provenance:r.id});}
  for(const f of fs.values())for(const uid of unique(arr(raw.asociaciones).filter(a=>a.tipo==='tag_subunidad'&&f.supports.some(s=>s.unit===a.unidad&&s.sub===a.subunidad)).map(a=>a.concepto))){require(nodes.has(`concepto:${uid}`),'Concepto de apoyo no resuelto.');const refs=arr(raw.asociaciones).filter(a=>a.tipo==='tag_subunidad'&&a.concepto===uid&&f.supports.some(s=>s.unit===a.unidad&&s.sub===a.subunidad));es.push({id:`tag-apoyo:${f.fichaId}:${uid}`,kind:'documental',source:f.id,target:`concepto:${uid}`,label:'Tag de apoyo',reference:unique(refs.map(a=>`${a.unidad}/${a.subunidad}`)).join('; '),provenance:'tags.unidades.subunidades.conceptos_clave'});}
  for(const f of fs.values())nodes.set(f.id,f);for(const e of es)add(e);
 }catch(e){sheetWarning=e.message;}
 return {nodes,edges,links,base,baseEdges:new Set(graph.edges.map(e=>e.id)),sheetWarning};
}
export function branchEdges(model,id,group){
 const es=(model.links.get(id)||[]).map(k=>model.edges.get(k));
 return es.filter(e=>group==='fichas'?['apoyo','ficha-relacion'].includes(e.kind):!['apoyo','ficha-relacion'].includes(e.kind));
}
// Aperturas son aristas activadas por cada rama. Solo se muestran las alcanzables
// desde pasos originales; una ficha compartida no desaparece si otra rama la sostiene.
export function visiblePaseoExploration(model,opened){
 const active=new Set([...opened.values()].flat()),visible=new Set(model.base),edges=new Set(model.baseEdges),queue=[...visible];
 while(queue.length){const id=queue.shift();for(const eid of model.links.get(id)||[]){if(!active.has(eid))continue;const e=model.edges.get(eid),other=e.source===id?e.target:e.source;edges.add(eid);if(!visible.has(other)){visible.add(other);queue.push(other);}}}
 return {nodes:visible,edges};
}
// El primer salto es apoyo exacto; el segundo es una relación de ficha registrada.
export function sheetBranch(model,id){const direct=branchEdges(model,id,'fichas');if(!model.base.has(id))return direct;const ids=direct.map(e=>e.target);return [...new Map([...direct,...ids.flatMap(f=>branchEdges(model,f,'fichas').filter(e=>e.kind==='ficha-relacion'))].map(e=>[e.id,e])).values()];}
export function fundamentalPath(model,start,term){
 const aliases=term==='phusis'?['phusis','physis','φυσισ']:['theion','to_theion','τοθειον','θειον'];
 const norm=x=>String(x||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ς/g,'σ').replace(/\s/g,'');
 const targets=new Set([...model.nodes.values()].filter(n=>n.kind==='concepto'&&[n.uid?.split(':').at(-1),n.gr].some(v=>aliases.includes(norm(v)))).map(n=>n.id));
 if(!targets.size)return {status:'ausente',edges:[]};
 if(!model.nodes.has(start))return {status:'sin_camino',edges:[]};
 const visited=new Map([[start,null]]),queue=[start];let end=null;
 while(queue.length){const id=queue.shift();if(targets.has(id)){end=id;break;}for(const eid of model.links.get(id)||[]){const e=model.edges.get(eid),other=e.source===id?e.target:e.source;if(model.base.has(other)&&other!==start)continue;if(!visited.has(other)){visited.set(other,{id,eid});queue.push(other);}}}
 if(!end)return {status:'sin_camino',edges:[]};const edges=[];for(let v=end;v!==start;){const p=visited.get(v);edges.unshift(p.eid);v=p.id;}return {status:'encontrado',edges,target:end};
}
