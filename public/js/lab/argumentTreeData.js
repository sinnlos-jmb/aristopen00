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
 // M2.3e · Los interrogantes se leen de la revisión activa.
 const preservar='horizonte:h_preservar_bien';
 if(graph.nodes.has(preservar)){
  const eje='Felicidad y tiempo',pasaje='subunidad:1094b7-10',nuc='nucleo:n15';
  const {D,sections}=data, {X}=terms;
  const props=k=>graph.nodes.get(k)?.props;
  const h=props(preservar);
  const relacionados=[...graph.edges.values()].filter(a=>a.from===preservar&&D[a.to]&&['Subunidad','Enigma'].includes(D[a.to].kind)).map(a=>a.to);
  if(!sections[eje]||!relacionados.includes(pasaje)||!D[nuc]||!props(pasaje)?.intro)throw Error('No se resuelve el eje temporal en I.2 §4.');
  const preguntas=[...graph.nodes.values()].filter(v=>v.label==='Interrogante'&&v.props.desde==='n15'&&v.props.voz==='nuestra').map(v=>v.props);
  D[preservar]={kind:'Interrogante',title:h.titulo_breve,meta:'I.2 · §4 · Abierto',desc:h.pregunta,
    more:[h.texto,h.limite].join('\n\n'),links:[...new Set(relacionados)]};
  sections[eje]=[...new Set([...sections[eje],preservar])];
  for(const k of [nuc,'enigma:duracion.bondad']){
   if(!D[k].links.includes(preservar))D[k].links.push(preservar);
  }
  const nota=preguntas.map(p=>p.pregunta+'\n'+p.limite).join('\n\n');
  if(!D[nuc].more?.includes(h.pregunta))D[nuc].more=[D[nuc].more,nota].filter(Boolean).join('\n\n');
  D[pasaje].desc=props(pasaje).intro;
  if(X[pasaje])X[pasaje].desc=props(pasaje).intro;
 }
 for(const key of [...Object.keys(terms.H),...data.sections['Núcleos'],...data.sections.Fichas,...Object.keys(terms.X).filter(k=>terms.X[k].kind==='Proposición')]){
  if(!graph.nodes.has(key))throw Error('El catálogo activo no contiene '+key+'.');
 }
 // M2.3f · De las cosas apreciadas en I.5 a los motivos de elección en I.7.
 if(graph.nodes.has('horizonte:h_apreciar_fin')){
  const {D}=data,{X}=terms,n='nucleo:n06',a='subunidad:1096a5-10',b='subunidad:1097a34-b6';
  const props=k=>graph.nodes.get(k).props;
  const h=props('horizonte:h_apreciar_fin'),reto=props('horizonte:h_doble_eleccion');
  D[a].desc=X[a].desc=props(a).intro;
  D[n].reto=reto;
  D[n].proposicion??='prop.n06.aprecio';
  D[n].links=[...new Set([...D[n].links,a,b])];
  if(!D[n].more?.includes(h.pregunta))
    D[n].more=[D[n].more,props(n).antecedente,h.pregunta,h.limite,reto.pregunta,reto.limite].filter(Boolean).join('\n\n');
  const lemas=[...graph.nodes.values()].filter(v=>v.props.ambito==='n06');
  for(const {key,label,props:p} of lemas){
   const item={n06:true,links:[],title:p.titulo,mode:2};
   if(label==='Lexema'){
    X[key]={...item,kind:'Lexema',meta:p.glosa,desc:p.rasgos,alias:p.glosa};
   }else if(['Proposicion','Ocurrencia'].includes(label)){
    const pasaje='subunidad:'+p.subunidad;
    const meta='EN I · §'+p.parrafo+' · '+p.subunidad;
    X[key]=label==='Ocurrencia'
     ?{...item,kind:'Ocurrencia',meta,pasaje,context:p.contexto,lex:p.lexemaId,prop:p.proposicionId}
     :{...item,kind:'Proposición',mode:2,meta,pasaje,desc:[p.sujeto,p.verbo,p.objeto,p.complemento].filter(Boolean).join(' · ')};
   }
  }
  const tipos={TIENE_LEXEMA:['Lema','Ocurrencia'],PREDICADO:['Predicado','En la proposición'],
    REMITE_A_PROPOSICION:['Proposición','Núcleo'],FUNDAMENTADO_EN:['Evidencia','Atestigua'],USA_LEXEMA:['Lema','En la proposición']};
  function agregar(x,k,v){if(!x.links.some(e=>e.k===k))x.links.push({k,v})}
  for(const {from,to,type} of graph.edges.values()){
   const x=X[from],y=X[to],par=tipos[type];
   if(!par||!x||!y||!(x.n06||y.n06))continue;
   agregar(x,to,par[0]);agregar(y,from,par[1]);
  }
 }
 // M2.3g · Cuatro pasajes, una entrada de léxico.
 if(graph.nodes.has('lex.gr.prosdeomai')){
  const {D}=data,{X}=terms,n='nucleo:n08',lex='lex.gr.prosdeomai',faq='faq:faq.eudaimonia.bienes_exteriores';
  const props=id=>graph.nodes.get(id).props;
  const agregar=(x,k,v)=>{if(!x.links.some(e=>e.k===k))x.links.push({k,v})};
  const a=props(lex);
  X[lex]={kind:'Lexema',n08:true,mode:2,title:a.lema,meta:a.glosa,desc:'Seguí el mismo verbo desde el placer de obrar hasta la necesidad de bienes exteriores.',alias:'prosdeomai necesitar además',links:[]};
  const lista=[...graph.nodes.values()].filter(o=>o.label==='Ocurrencia'&&o.props.lexemaId===lex);
  const preguntas=[...graph.nodes.values()].filter(h=>h.label==='Interrogante'&&h.props.desde==='n08'&&h.props.voz==='nuestra').map(h=>h.props);
  for(const {key,props:p} of lista){
   const pasaje='subunidad:'+p.subunidad;
   X[key]={kind:'Ocurrencia',n08:true,lex,pasaje,mode:2,title:p.forma,context:p.contexto,
    meta:'EN I · §'+p.parrafo+' · '+p.subunidad,desc:p.texto+' '+p.morfologia+'.',links:[{k:lex,v:'Lema'},{k:pasaje,v:'Pasaje'}]};
   agregar(X[lex],key,'Ocurrencia');
   agregar(X[pasaje],key,'Ocurrencia');
   if(!D[n].links.includes(pasaje))D[n].links.push(pasaje);
  }
  for(const e of graph.edges.values())if(X[e.from]?.n08&&e.type==='FUNDAMENTADO_EN'){
   agregar(X[e.from],e.to,'Evidencia');agregar(X[e.to],e.from,'Ocurrencia');
  }
  agregar(X[n],lex,'Lexema');agregar(X[lex],n,'Núcleo');
  const desarrollo=[props(n).distincion_exteriores,...preguntas.map(h=>[h.pregunta,h.hipotesis,h.limite].filter(Boolean).join('\n'))].join('\n\n');
  D[n].lemaExterior=lex;
  if(!D[n].more?.includes(desarrollo))D[n].more=[D[n].more,desarrollo].filter(Boolean).join('\n\n');
  if(D[faq]){
   const f=props(faq);
   D[faq].desc=f.respuesta.find(r=>r.voz==='nuestra'&&r.sub==='1099a31-b6').t;
   D[faq].more=f.respuesta.filter(r=>r.voz!=='nuestra').map(r=>r.t).join('\n\n');
   for(const [k,t] of [[faq,n],[n,faq]])if(!D[k].links.includes(t))D[k].links.push(t);
  }
 }
 Object.assign(terms,{args});
 return {data,terms};
}
