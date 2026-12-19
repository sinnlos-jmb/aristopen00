import {specs,buildInterpreterGraph,nodeCard,edgeCard} from './interpreterMaps.js';
import {expandStep} from '../bot/graph.js';
const sub=id=>'subunidad:'+id,faq=id=>'faq:'+id,card=id=>'editorial:'+id;
const list=a=>Array.isArray(a)?a:[];
export const editions={
 relations:'n1u3-relaciones-proemio',modules:'n1u4-modulos-proemio',sheets:'n1u5-fichas-explicativas',
 bridges:'n1u6-puentes-explicativos',network:'n1u7-fichas-red-piloto',index:'n1u11-catalogo-explicativo'
};
export const documents=[...new Set(specs.map(s=>s[2]))];
export async function loadMaps(readings,signal){
 const sources=new Map(readings);
 return Promise.all(specs.map(async spec=>{
  const [id,file,corpus]=spec;
  try{
   const res=await fetch('/grafos/textos/js/'+file+'.data.js',{signal,cache:'no-store'});
   if(!res.ok)throw Error('HTTP '+res.status);
   return [id,buildInterpreterGraph(spec,await res.text(),sources.get(corpus))];
  }catch(e){signal.throwIfAborted();return [id,null];}
 }));
}

export function addTags({graph,node,link,reference},lectura,store){
 const t=lectura.tags;
 const address=raw=>{
  const id=String(raw);
  if(id.startsWith('u:'))return 'unidad:'+id.slice(2);
  if(id.startsWith('sub:'))return sub(id.slice(4));
  if(id.includes(':'))return id;
  return sub(id);
 };
 for(const s of list(t.mapa?.super_unidades)){
  const key=node('super:'+s.id,'Superunidad',{...s,texto:s.t});
  for(const book of s.libros){
   const bk='libro:EN.'+book.n;
   if(!graph.nodes.has(bk))node(bk,'Libro',{id:'EN.'+book.n,titulo:book.titulo,estado:'solo índice'});
   link(key,bk,'INCLUYE_LIBRO');
  }
 }
 function target(raw){
  const id=String(raw);
  if(graph.nodes.has('concepto:'+id))return 'concepto:'+id;
  return 'concepto:'+(graph.nodes.has('concepto:estatico:'+id)?'estatico:':'funcional:')+id;
 }
 function notes(from,rows){
  for(const [i,n] of list(rows).entries()){
   const text=typeof n==='string'?n:n.t||n.texto;
   if(!text)continue;
   link(from,node('nota:'+from+':'+i,'Nota',{titulo:text.slice(0,70),texto:text,voz:n.voz,ref:n.ref||n.bekker}),'TIENE_NOTA');
  }
 }
 for(const f of list(t.faqs)){
  const key=node(faq(f.id),'FAQ',{...f,titulo:f.pregunta,origen:'tags'});
  if(f.arbol?.nodo)reference(key,target(f.arbol.nodo),'FOCO_FAQ');
  for(const p of list(f.pasajes))if(p.ref)reference(key,address(p.ref),'PASAJE_FAQ',{rol:p.rol});
 }
 for(const [group,label] of [['claves','Clave'],['pilares','Pilar'],['recursos','Recurso'],['para_profundizar','Lectura'],['tradicion','Tradicion'],['definiciones','Definicion']]){
  for(const x of list(t[group])){
   const key=node(group+':'+x.id,label,{...x,titulo:x.titulo||x.label||x.tema||x.fuente?.autor||x.id,texto:x.t||x.lectura});
   if(x.faq)reference(key,faq(x.faq),'REMITE_A_FAQ');
   if(x.nodo||x.concepto)reference(key,target(x.nodo||x.concepto),x.concepto?'DEFINICION_DE':'REMITE_A_CONCEPTO');
   for(const id of list(x.c))reference(key,target(id),'REMITE_A_CONCEPTO');
   if(x.sub)reference(key,sub(x.sub),'LOCALIZADO_EN');
   for(const e of list(x.etapas)){
    const ek=node(key+':'+e.n,'Etapa',{...e,titulo:e.label,texto:e.t});
    link(key,ek,'CONTIENE_ETAPA',{orden:e.n});
    for(const id of new Set([...list(e.subs),...(e.a?.startsWith?.('sub:')?[e.a.slice(4)]:[])]))
     reference(ek,sub(id),'SE_APOYA_EN');
   }
  }
 }
 for(const p of list(t.parrafos)){
  const key='parrafo:'+p.parrafo;
  if(!graph.nodes.has(key))continue;
  notes(key,p.notas);
  for(const id of list(p.faq))reference(key,faq(id),'REMITE_A_FAQ');
 }
 for(const u of t.unidades){
  for(const id of list(u.parrafos))reference('unidad:'+u.id,'parrafo:'+id,'INCLUYE_PARRAFO');
  for(const s of u.subunidades){
   const sk=sub(s.id);
   notes(sk,s.notas);
   for(const m of list(s.mapa))if(m.a)reference(sk,address(m.a),'VINCULO_MAPA',{texto:m.t});
   for(const group of ['claves','pilares'])for(const c of list(s[group]))
    reference(sk,group+':'+(c.k||c.id||c),group==='claves'?'USA_CLAVE':'USA_PILAR',{texto:c.t,voz:c.voz});
   for(const [i,{destinos,...r}] of list(s.relaciones).entries()){
    // Conservar los extremos compuestos y el indicador inv en el registro original.
    const rk=node('rel:'+s.id+':'+i,'RelacionTextual',{...r,titulo:[r.de,r.rel,r.a].join(' ')});
    link(sk,rk,'REGISTRA_RELACION');
    for(const side of ['de','a'])for(const id of new Set(String(r[side]||'').split(',').map(s=>s.trim())))
     if(id&&graph.nodes.has(target(id)))link(rk,target(id),'EXTREMO',{campo:side});
    for(const [j,d] of list(destinos).entries()){
     const dk=node(rk+':'+j,'Referencia',{...d,titulo:d.ref||d.tipo,texto:d.t,estado:'remisión editorial'});
     link(rk,dk,'REMITE_A');
     if(d.hacia?.faq)reference(dk,faq(d.hacia.faq),'REMITE_A_FAQ');
    }
   }
  }
 }
 // Exclusivamente material publicado de la sesión de lectura de Ágora.
 if(!store)return;
 const compatible=store.tags?.version===t.version&&store.tags?.unidades?.length===t.unidades.length&&
   t.unidades.every(u=>u.subunidades.every(s=>store.SUB?.[s.id]?.unidad===u.id));
 if(!compatible){graph.issues.push('Sin trayectos ni argumentos de la sesión. Recargá Ágora para sincronizar el catálogo.');return;}
 for(const tr of store.repo?.trayectosPublicados?.()||[]){
  const key=node('trayecto:'+tr.id,'Trayecto',{id:tr.id,titulo:tr.titulo||tr.faq,estado:tr.estado});
  reference(faq(tr.faq),key,'RESPONDIDA_POR');
  for(const [i,p] of tr.pasos.entries()){
   const pk=node(key+':'+i,'PasoTrayecto',{...p,texto:p.exposicion});
   link(key,pk,'CONTIENE_PASO',{orden:i+1});
   for(const id of p.subunidades)reference(pk,sub(id),'SE_APOYA_EN');
  }
 }
 const args=store.argumentos?.argumentos??store.argumentos??{};
 for(const [id,a] of Object.entries(args)){
  if(!a||typeof a!=='object')continue;
  const key=node('argumento:'+(a.id||id),'Argumento',{...a,id:a.id||id,titulo:a.descripcion||a.id||id});
  for(const [i,s] of list(a.secuencia).entries()){
   const ids=expandStep(store,s);
   if(!ids.length)graph.issues.push({argumento:key,paso:i+1});
   for(const id of ids)reference(key,sub(id),'RECORRE',{orden:i+1});
  }
 }
}

export function addEditorial({graph,node,link,reference},data){
 const {relations,modules,sheets,bridges,network,index}=data;
 for(const doc of Object.values(data))if(doc.fuente?.revision!==graph.revision)throw Error('Revisión incompatible en fichas editoriales.');
 for(const r of relations.relaciones)link(sub(r.de),sub(r.a),'RELACION_PROEMIO',r);
 for(const m of modules.modulos){
  const k=node('modulo:'+m.id,'Modulo',m);
  reference('momento:'+m.momento_id,k,'CONTIENE_MODULO');
  for(const id of m.sub_ids)link(k,sub(id),'SE_APOYA_EN');
 }
 for(const f of [...sheets.fichas,...network.fichas]){
  const {pasos,apoyos,contextos,...info}=f;
  const key=node(card(f.id),'Ficha',{...info,estado:'propuesta editorial'});
  const bridge=contextos?f:bridges.puentes.find(x=>x.ficha_id===f.id);
  for(const c of bridge.contextos.macros)link(key,c.id,'CONTEXTO_EDITORIAL',c);
  for(const c of bridge.contextos.unidades)link(key,'unidad:'+c.id,'CONTEXTO_EDITORIAL',c);
  for(const p of list(pasos)){
   const pk=node(key+':'+p.id,'PasoFicha',{...p,texto:p.comentario});
   link(key,pk,'CONTIENE_PASO');
   link(pk,sub(p.sub_id),'SE_APOYA_EN');
  }
  for(const x of bridge.apoyos)link(key,sub(x.sub_id),'SE_APOYA_EN',x);
 }
 for(const r of network.red.relaciones)link(card(r.desde),card(r.hacia),'RELACION_EDITORIAL',r);
 for(const s of index.subfichas){
  const k=node(card(s.id),'Ficha',s);
  link(k,card(s.ficha_base_id),'ADAPTA');
  for(const id of s.pasajes)link(k,sub(id),'SE_APOYA_EN');
 }
 for(const f of index.faqs){
  const k=faq(f.id);
  if(!graph.nodes.has(k))node(k,'FAQ',{id:f.id,titulo:f.titulo,origen:'laboratorio'});
  for(const c of f.componentes)link(k,card(c.id),'EXPLICADA_POR',{rol:c.rol,tipo:c.tipo});
 }
}

export function addReadings({graph,node,link},readings){
 for(const [id,raw] of readings){
  const d=id==='berti-il-bene'&&raw?.aristoteles?.paras?
   {autor:'Enrico Berti',titulo:'Il bene',corto:'Il bene',secciones:Object.values(raw).map(s=>({
     n:s.title,pars:s.paras?.map(p=>({n:p.id,text:p.text}))
   }))}:raw;
  const pars=d?.secciones?.flatMap(s=>s.pars)||[];
  if(!pars.length||pars.some(p=>!p?.n||typeof p.text!=='string')||new Set(pars.map(p=>p.n)).size!==pars.length){
   graph.issues.push('Lectura no disponible · '+id);continue;
  }
  const k=node('lectura:'+id,'Fuente',{id,autor:d.autor,titulo:d.titulo,tipo:'comentarista'});
  for(const [i,s] of d.secciones.entries()){
   const section=node(k+':s'+i,'Seccion',{titulo:d.corto+' · '+s.n,autor:d.autor,seccion:s.n,fuenteId:id});
   link(k,section,'CONTIENE_SECCION',{orden:i+1});
   for(const p of s.pars){
    const pk=node(k+':p'+p.n,'Comentario',{autor:d.autor,titulo:d.corto+' §'+p.n,texto:p.text,fuenteId:id,parrafo:p.n});
    link(section,pk,'CONTIENE_COMENTARIO');
   }
  }
 }
}

export function addMaps({graph,node,link,reference},maps){
 for(const [id,g] of maps){
  if(!g||!graph.nodes.has('lectura:'+g.corpusId)){graph.issues.push('Mapa no disponible · '+id);continue;}
  const map=node('mapa:'+id,'MapaInterprete',{id,titulo:g.title,autor:g.author});
  const key=k=>map+':'+k;
  link('lectura:'+g.corpusId,map,'TIENE_MAPA');
  for(const n of g.nodes.values()){
   const card=nodeCard(g,n);
   node(key(n.id),'NodoInterprete',{...card,titulo:card.label,autor:g.author,voz:card.voice,mapa:id,texto:card.ficha});
   link(key(n.id),map,'EN_MAPA');
   for(const par of card.paragraphIds)reference(key(n.id),'lectura:'+g.corpusId+':p'+par,'DOCUMENTA_LECTURA');
  }
  for(const e of g.edges.values()){
   const card=edgeCard(e);
   link(key(e.source),key(e.target),'RELACION_INTERPRETE',{...card,original:e.id,rol:card.label,voz:card.voice});
  }
 }
}
