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
 // M2.3h · Un sintagma con cuatro contextos. La congruencia sigue en estudio.
 if(graph.nodes.has('sint.grc.kata_logon')){
  const {D,sections}=data,{X}=terms,n='nucleo:n09',prev='nucleo:n08',eje='Felicidad y tiempo';
  const sint='sint.grc.kata_logon',lex='lex.grc.logos',base='concepto:estatico:logos';
  const cand='propuesta:estatico:logos:correspondencia_congruencia',razon='sentido:estatico:logos:razon';
  const props=k=>graph.nodes.get(k).props,edges=[...graph.edges.values()];
  const agregar=(a,k,v)=>{if(!a.links.some(e=>e.k===k))a.links.push({k,v})};
  const unir=(a,b)=>{if(!D[a].links.includes(b))D[a].links.push(b)};
  const par=(a,b,v,w)=>{agregar(X[a],b,v);agregar(X[b],a,w)};
  const ps=props(cand),pasaje='subunidad:1101a16-19';
  D[pasaje].desc=X[pasaje].desc=props(pasaje).intro;
  X[cand]={kind:'Sentido propuesto',title:ps.label,desc:ps.def+' '+ps.alcance,meta:'λόγος · I.10 · En estudio',base,mode:0,links:[],tags:[]};
  X[sint]={kind:'Sintagma',mode:2,title:props(sint).texto,meta:'EN I · 4 ocurrencias',alias:'kata logon logos congruencia',links:[],
    desc:'Compará los deseos y la actividad con el modo en que acaba una vida.'};
  for(const {to:k} of edges.filter(e=>e.from===sint&&e.type==='CONTIENE_OCURRENCIA')){
   const p=props(k),ref='subunidad:'+p.subunidad;
   X[k]={kind:'Ocurrencia',n09:true,mode:2,title:p.forma,meta:'§'+p.parrafo+' · '+p.glosa,pasaje:ref,context:p.contexto,
    desc:p.lectura+(p.estado==='propuesto'?' La lectura de congruencia sigue abierta.':''),links:[]};
   par(sint,k,'Ocurrencia','Sintagma');par(k,ref,'Pasaje','Ocurrencia');
   if(p.estado==='propuesto')par(k,cand,'Sentido propuesto','Pasaje en estudio');
   else par(k,razon,'Sentido','Ocurrencia');
   for(const e of edges.filter(e=>e.from===k)){
    if(e.type==='FUNDAMENTADO_EN')par(k,e.to,'Evidencia','Ocurrencia');
    if(e.type==='REUTILIZA_MANIFESTACION')par(k,e.to,'Manifestación','Ocurrencia');
   }
  }
  par(sint,lex,'Lema','Sintagma');par(base,cand,'Sentido propuesto','Concepto');par(sint,n,'Núcleo','Sintagma');
  for(const e of edges)if(e.type==='REMITE_A'&&e.from.startsWith('evidencia:n09:')&&e.props?.rol==='contraste con el final de Príamo'){
   // La referencia de la evidencia sigue siendo solo la de I.10.
   agregar(X[e.to],e.from,'Contraste con I.10');
  }
  D[n].sintagmaFinal=sint;
  unir(prev,n);unir(n,prev);
  const preguntas=[...graph.nodes.values()].filter(v=>v.label==='Interrogante'&&v.props.desde==='n09'&&v.props.eje_candidato===eje);
  for(const {key,props:p} of preguntas){
   D[key]={kind:'Interrogante',title:p.titulo_breve,desc:p.pregunta,meta:'I.10 · Abierto',more:[p.texto,p.limite].join('\n\n'),links:[],sintagmaFinal:sint};
   if(!sections[eje].includes(key))sections[eje].push(key);
   unir(n,key);unir(key,n);
  }
  for(const {key} of preguntas)for(const e of edges)if(e.from===key&&D[e.to])unir(key,e.to);
  for(const id of ['1100a5-8','1100a8-9','1100a21-27','1101a16-19'])unir(n,'subunidad:'+id);
  const nota=preguntas.map(h=>h.props.pregunta).join('\n\n');
  if(!D[n].more?.includes(nota))D[n].more=[D[n].more,nota].filter(Boolean).join('\n\n');
 }
 // M2.3i · Los dos modos pertenecen al sentido de razón ya registrado.
 if(graph.nodes.has('sint.grc.logon_echein')){
  const {D,sections}=data,{X}=terms,edges=[...graph.edges.values()];
  const eje='Formación humana',sint='sint.grc.logon_echein',n12='nucleo:n12',n16='nucleo:n16';
  const props=k=>graph.nodes.get(k).props;
  const unir=(a,b)=>{if(!D[a].links.includes(b))D[a].links.push(b)};
  const agregar=(a,k,v)=>{if(!X[a].links.some(e=>e.k===k))X[a].links.push({k,v})};
  const par=(a,b,v,w)=>{agregar(a,b,v);agregar(b,a,w)};
  const entradas=[...graph.nodes.values()].filter(v=>['n12','n16'].includes(v.props.ambito)&&['Sintagma','Lexema','Ocurrencia'].includes(v.label));
  for(const {key:k,label,props:p} of entradas){
   const occ=label==='Ocurrencia',ref=occ?'subunidad:'+p.subunidad:null;
   X[k]={kind:label,modoLogos:true,mode:2,title:p.titulo,alias:p.alias||'',links:[],
     desc:occ?p.glosa:p.descripcion,meta:occ?'§'+p.parrafo+' · '+p.glosa:p.glosa,
     ...(occ?{pasaje:ref,context:p.contexto}:{})};
  }
  const nuevos=new Set(entradas.map(v=>v.key));
  const tipos={
   TIENE_LEXEMA:['Lexema','Ocurrencia'],CONTIENE_OCURRENCIA:['Ocurrencia','Sintagma'],
   LOCALIZADO_EN:['Pasaje','Ocurrencia'],TIENE_SENTIDO:['Sentido','Ocurrencia'],
   FUNDAMENTADO_EN:['Evidencia','Ocurrencia'],REUTILIZA_MANIFESTACION:['Manifestación','Ocurrencia'],
   USA_LEXEMA:['Lexema','Sintagma'],REMITE_A:['Expresión relacionada','Tener razón']
  };
  for(const {from:a,to:b,type:t,props:p} of edges){
   if(nuevos.has(a)&&tipos[t])par(a,b,...tipos[t]);
   if([n12,n16].includes(a)&&nuevos.has(b))par(a,b,X[b].kind,'Núcleo');
   if(t==='REMITE_A'&&a.startsWith('manifestacion:n12:')&&b==='evidencia:n16:9')
    par(a,b,'I.13 · '+p.ancla,'I.7 · '+p.rol);
  }
  X['manifestacion:n12:obediencia'].desc=props('manifestacion:n12:obediencia').determinacion;
  D[n12].desc=X[n12].desc=props(n12).formulacion;
  unir(n12,n16);unir(n16,n12);
  for(const n of [n12,n16]){
   D[n].tenerLogos=sint;
   for(const e of edges)if(e.from===n&&e.type==='FUNDAMENTADO_EN'){
    const s='subunidad:'+props(e.to).subunidad;
    unir(n,s);
   }
  }
  for(const id of ['1098a3-5','1102b25-28','1102b28-31','1102b31-33','1103a1-3']){
   const k='subunidad:'+id;
   D[k].desc=X[k].desc=props(k).intro;
  }
  const preguntas=[...graph.nodes.values()].filter(v=>v.label==='Interrogante'&&v.props.eje_candidato===eje&&['n12','n16'].includes(v.props.desde));
  for(const {key,props:p} of preguntas){
   const n='nucleo:'+p.desde;
   D[key]={kind:'Interrogante',title:p.titulo_breve,desc:p.pregunta,meta:'I.7 e I.13 · Abierto',links:[],tenerLogos:sint,
     more:[p.hipotesis?'Hipótesis abierta · '+p.hipotesis:'',p.limite,p.referencias.join(' · ')].filter(Boolean).join('\n\n')};
   if(!sections[eje].includes(key))sections[eje].push(key);
   unir(n,key);unir(key,n);
   if(!D[n].more?.includes(p.pregunta))D[n].more=[D[n].more,p.pregunta].filter(Boolean).join('\n\n');
  }
  for(const {key} of preguntas)for(const e of edges)if(e.from===key&&D[e.to])unir(key,e.to);
 }
 // M2.3j · Amistad y verdad. La conexión educativa queda abierta.
 if(graph.nodes.has('sint.grc.amphoin_philoin')){
  const {D,sections}=data,{X}=terms,eje='Formación humana';
  const sint='sint.grc.amphoin_philoin',sub='subunidad:1096a13-17',philos='lex.grc.philos';
  const nodos=[...graph.nodes.values()].filter(n=>n.props.ambito==='amistad_verdad');
  const preguntas=nodos.filter(n=>n.label==='Interrogante');
  const entradas=nodos.filter(n=>n.label!=='Interrogante');
  const nuevos=new Set(entradas.map(n=>n.key));
  const unir=(a,b)=>{if(!D[a].links.includes(b))D[a].links.push(b)};
  const conectar=(a,k,v)=>{if(!X[a].links.some(t=>t.k===k))X[a].links.push({k,v})};
  const par=(a,b,v,w)=>{conectar(a,b,v);conectar(b,a,w)};
  D[sub].desc=X[sub].desc=graph.nodes.get(sub).props.intro;
  D[sub].amistad=sint;
  for(const {key,label,props:p} of entradas){
   const o=label==='Ocurrencia';
   X[key]={amistad:true,mode:2,kind:label,title:p.titulo,alias:p.alias||p.glosa,
    meta:o?'§'+p.parrafo+' · '+p.glosa:p.glosa,desc:o?p.analisis:p.descripcion,links:[],
    ...(o?{pasaje:'subunidad:'+p.subunidad,context:p.contexto}:{})};
  }
  const tipos={
   CONTIENE_OCURRENCIA:['Ocurrencia','Sintagma'],TIENE_LEXEMA:['Lexema','Ocurrencia'],
   LOCALIZADO_EN:['Pasaje','Ocurrencia'],FUNDAMENTADO_EN:['Evidencia','Ocurrencia'],
   USA_LEXEMA:['Lexema','Sintagma']
  };
  for(const {from:a,to:b,type:t,props:p} of graph.edges.values()){
   if(!nuevos.has(a)||!X[b])continue;
   if(tipos[t])par(a,b,...tipos[t]);
   if(t==='REMITE_A')par(a,b,p.rol,p.rol==='Familia léxica'?p.rol:'Lectura relacionada');
  }
  const punto={h_amigos_verdad:sint,h_piedad_filosofo:'lex.grc.hosios',h_dignidad_honor:'lex.grc.protimao',h_preservar_verdad:'lex.grc.soteria',h_escucha_critica:philos};
  for(const {key,props:p} of preguntas){
   const n='nucleo:'+p.desde;
   D[key]={kind:'Interrogante',title:p.titulo_breve,desc:p.pregunta,meta:'Amistad y verdad · Abierto',links:[],
    amistad:punto[p.id],more:[p.hipotesis?'Hipótesis abierta · '+p.hipotesis:'',p.limite,p.referencias.join(' · ')].filter(Boolean).join('\n\n')};
   if(!sections[eje].includes(key))sections[eje].push(key);
   unir(key,n);unir(n,key);
  }
  for(const {key} of preguntas)for(const e of graph.edges.values())if(e.from===key&&D[e.to])unir(key,e.to);
  const escucha='horizonte:h_escucha_critica';
  for(const k of ['horizonte:h_phusis_deseo','horizonte:h_razon_participacion','nucleo:n16'])unir(k,escucha);
  unir('horizonte:h_preservar_bien','horizonte:h_preservar_verdad');
 }
 // M2.3k · I.5 §10 · Los muchos y el placer
 if(graph.nodes.has('sint.grc.tynchanein_logou')){
  const {D,sections}=data,{X}=terms,eje='Formación humana';
  const items=[...graph.nodes.values()].filter(n=>n.props.ambito==='muchos_placer');
  const preguntas=items.filter(n=>n.label==='Interrogante');
  const nuevos=new Set(),edges=[...graph.edges.values()];
  const unir=(a,b)=>{if(D[a]&&D[b]&&!D[a].links.includes(b))D[a].links.push(b)};
  const agregar=(a,k,v)=>{if(!X[a].links.some(e=>e.k===k))X[a].links.push({k,v})};
  const cand='propuesta:estatico:logos:consideracion',p=graph.nodes.get(cand).props;
  X[cand]={kind:'Sentido propuesto',title:p.label,desc:p.def+' '+p.alcance,meta:'λόγος · I.5 · En estudio',base:'concepto:estatico:logos',mode:0,links:[],tags:[]};
  nuevos.add(cand);
  for(const [id,k] of [['1095b16-17','oc.muchos.vulgar'],['1095b17-19',null],['1095b19-22','sint.grc.tynchanein_logou']]){
   const s='subunidad:'+id;
   D[s].desc=X[s].desc=graph.nodes.get(s).props.intro;
   if(k)D[s].muchos=k;
  }
  for(const {key,label,props:p} of items){
   if(label==='Interrogante')continue;
   nuevos.add(key);
   const prop=label==='Proposicion',pasaje=p.subunidad?'subunidad:'+p.subunidad:null;
   X[key]={kind:prop?'Proposición':label,mode:2,muchos:true,links:[],title:p.titulo,
    meta:'I.5 §10 · '+(p.glosa||'Los muchos y el placer'),alias:p.glosa||'',pasaje,
    desc:prop?[p.sujeto,p.verbo,p.objeto].join(' · '):p.analisis||p.descripcion,context:p.contexto};
  }
  const tipos={CONTIENE_OCURRENCIA:['Ocurrencia','Sintagma'],TIENE_LEXEMA:['Lexema','Ocurrencia'],
   LOCALIZADO_EN:['Pasaje','Ocurrencia'],FUNDAMENTADO_EN:['Apoyo textual','Proposición'],USA_LEXEMA:['Lexema','Aparece en'],
   PREDICADO:['Predicado','Predicado de'],SUJETO:['Sujeto griego','Sujeto de'],EXPLICA:['Explica','Se explica por'],
   REMITE_A_PROPOSICION:['Proposición','Núcleo'],PROPONE_SENTIDO:['Sentido propuesto','Concepto']};
  for(const {from:a,to:b,type:t,props:p} of edges){
   if((!nuevos.has(a)&&!nuevos.has(b))||!X[a]||!X[b])continue;
   const labels=tipos[t]||(t==='REMITE_A'?[p.rol,'Lectura relacionada']:null);
   if(labels){agregar(a,b,labels[0]);agregar(b,a,labels[1])}
  }
  for(const {key,props:p} of preguntas){
   const nota=edges.find(e=>e.from===key&&e.to.startsWith('nota:parrafo:10:'));
   D[key]={kind:'Interrogante',title:p.titulo_breve,desc:p.pregunta,meta:'Los muchos y el placer · Abierto',muchos:p.entrada,links:[],
    more:[nota?'Nota nuestra · '+graph.nodes.get(nota.to).props.texto:p.hipotesis?'Hipótesis abierta · '+p.hipotesis:'',p.limite,p.referencias.join(' · ')].filter(Boolean).join('\n\n')};
   if(!sections[eje].includes(key))sections[eje].push(key);
  }
  for(const {key,props:p} of preguntas){
   const n='nucleo:'+p.desde;
   unir(key,n);unir(n,key);
   for(const e of edges)if(e.from===key&&D[e.to]){unir(key,e.to);unir(e.to,key)}
  }
 }
 // M2.3l · I.7 §22. Las preguntas quedan abiertas.
 if(graph.nodes.has('sint.grc.eis_tauton_aphiktai')){
  const {D,sections}=data,{X}=terms,eje='Caminos del argumento';
  const items=[...graph.nodes.values()].filter(n=>n.props.ambito==='caminos_argumento');
  const preguntas=items.filter(n=>n.label==='Interrogante');
  const nuevos=new Set(),edges=[...graph.edges.values()];
  const unir=(a,b)=>{if(D[a]&&D[b]&&!D[a].links.includes(b))D[a].links.push(b)};
  const agregar=(a,k,v)=>{if(!X[a].links.some(e=>e.k===k))X[a].links.push({k,v})};
  for(const [id,k] of [['1097a18-22','oc.camino.arte'],['1097a24-30','sint.grc.eis_tauton_aphiktai']]){
   const s='subunidad:'+id;
   D[s].desc=X[s].desc=graph.nodes.get(s).props.intro;
   D[s].camino=k;
  }
  for(const {key,label,props:p} of items){
   if(label==='Interrogante')continue;
   nuevos.add(key);
   X[key]={kind:label,mode:2,camino:true,links:[],title:p.titulo,
    meta:'I.7 §22 · '+p.glosa,alias:p.glosa,desc:p.analisis||p.descripcion,
    ...(p.subunidad?{pasaje:'subunidad:'+p.subunidad,context:p.contexto}:{})};
  }
  const tipos={CONTIENE_OCURRENCIA:['Ocurrencia','Sintagma'],TIENE_LEXEMA:['Lexema','Ocurrencia'],
   LOCALIZADO_EN:['Pasaje','Ocurrencia'],TIENE_SENTIDO:['Sentido','Ocurrencia'],SUJETO:['Sujeto','Predicado']};
  for(const {from:a,to:b,type:t,props:p} of edges){
   if((!nuevos.has(a)&&!nuevos.has(b))||!X[a]||!X[b])continue;
   const labels=tipos[t]||(t==='REMITE_A'?[p.rol,'Lectura relacionada']:null);
   if(labels){agregar(a,b,labels[0]);agregar(b,a,labels[1])}
  }
  sections[eje]=preguntas.map(x=>x.key);
  for(const {key,props:p} of preguntas){
   D[key]={kind:'Interrogante',title:p.titulo_breve,desc:p.pregunta,meta:'I.7 §22 · Abierto',camino:p.entrada,links:[],
    more:[p.hipotesis?'Hipótesis abierta · '+p.hipotesis:'',p.limite,p.referencias.join(' · ')].filter(Boolean).join('\n\n')};
  }
  for(const {key,props:p} of preguntas){
   for(const e of edges)if(e.from===key&&D[e.to])unir(key,e.to);
   const n='nucleo:'+p.desde;
   unir(key,n);unir(n,key);
  }
 }
 // M2.3m · I.7 §23. Las preguntas quedan abiertas.
 if(graph.nodes.has('sint.grc.di_auto')){
  const {D,sections}=data,{X}=terms,eje='Caminos del argumento';
  const items=[...graph.nodes.values()].filter(n=>n.props.ambito==='eleccion_fines');
  const preguntas=items.filter(n=>n.label==='Interrogante');
  const nuevos=new Set(),edges=[...graph.edges.values()];
  const unir=(a,b)=>{if(D[a]&&D[b]&&!D[a].links.includes(b))D[a].links.push(b)};
  const agregar=(a,k,v)=>{if(!X[a].links.some(e=>e.k===k))X[a].links.push({k,v})};
  for(const [id,k] of [['1097a30-34','sint.grc.di_auto'],['1097a34-b6','oc.fines.otra_inversa']]){
   const s='subunidad:'+id;
   D[s].desc=X[s].desc=graph.nodes.get(s).props.intro;
   D[s].camino=k;
  }
  for(const {key,label,props:p} of items){
   if(label==='Interrogante')continue;
   nuevos.add(key);
   X[key]={kind:label,mode:2,camino:true,links:[],title:p.titulo,
    meta:'I.7 §23 · '+p.glosa,alias:p.glosa,desc:p.analisis||p.descripcion,
    ...(p.subunidad?{pasaje:'subunidad:'+p.subunidad,context:p.contexto}:{})};
  }
  const tipos={CONTIENE_OCURRENCIA:['Ocurrencia','Sintagma'],TIENE_LEXEMA:['Lexema','Ocurrencia'],
   LOCALIZADO_EN:['Pasaje','Ocurrencia'],FUNDAMENTADO_EN:['Evidencia','Ocurrencia'],RETOMA:['Antecedente de αὐτό','Retomado por αὐτό'],SE_COMPARA_CON:['Segundo término','Primer término']};
  for(const {from:a,to:b,type:t,props:p} of edges){
   if(t==='SE_APLICA_A'&&a==='evidencia:n06:5'){
    agregar(a,b,p.rol);agregar(b,a,'Criterio general');continue;
   }
   if((!nuevos.has(a)&&!nuevos.has(b))||!X[a]||!X[b])continue;
   const labels=tipos[t]||(t==='REMITE_A'?[p.rol,'Lectura relacionada']:null);
   if(labels){agregar(a,b,labels[0]);agregar(b,a,labels[1])}
  }
  sections[eje]=[...new Set([...sections[eje],...preguntas.map(x=>x.key)])];
  for(const {key,props:p} of preguntas){
   D[key]={kind:'Interrogante',title:p.titulo_breve,desc:p.pregunta,meta:'I.7 §23 · Abierto',camino:p.entrada,links:[],
    more:[p.hipotesis?'Hipótesis abierta · '+p.hipotesis:'',p.limite,p.referencias.join(' · ')].filter(Boolean).join('\n\n')};
  }
  for(const {key,props:p} of preguntas){
   for(const e of edges)if(e.from===key&&D[e.to]){
    unir(key,e.to);
    if(e.to.startsWith('horizonte:')&&D[e.to].camino&&graph.nodes.get(e.to).props.ambito!=='eleccion_fines')unir(e.to,key);
   }
   const n='nucleo:'+p.desde;
   unir(key,n);unir(n,key);
  }
 }
 // M2.3n · Prudencia y formación del carácter
 if(graph.nodes.has('oc.prudencia.prudencia')){
  const {D,sections}=data,{X}=terms;
  const items=[...graph.nodes.values()].filter(n=>n.props.ambito==='prudencia_caracter');
  const preguntas=items.filter(n=>n.label==='Interrogante');
  const nuevos=new Set(),edges=[...graph.edges.values()];
  const unir=(a,b)=>{if(D[a]&&D[b]&&!D[a].links.includes(b))D[a].links.push(b)};
  const agregar=(a,k,v)=>{if(!X[a].links.some(e=>e.k===k))X[a].links.push({k,v})};
  for(const {key,label,props:p} of items){
   if(label==='Interrogante')continue;
   nuevos.add(key);
   X[key]={kind:label,mode:2,camino:true,links:[],title:p.titulo,
    meta:(p.parrafo?'§'+p.parrafo:'Libro I')+' · '+p.glosa,alias:p.glosa,desc:p.analisis||p.descripcion,
    ...(p.subunidad?{pasaje:'subunidad:'+p.subunidad,context:p.contexto}:{})};
  }
  const tipos={TIENE_LEXEMA:['Lexema','Ocurrencia'],LOCALIZADO_EN:['Pasaje','Ocurrencia'],
   FUNDAMENTADO_EN:['Evidencia','Ocurrencia'],TIENE_SENTIDO:['Sentido','Ocurrencia']};
  for(const {from:a,to:b,type:t,props:p} of edges){
   if((!nuevos.has(a)&&!nuevos.has(b))||!X[a]||!X[b])continue;
   const labels=tipos[t]||[p.rol||'Lectura relacionada','Lectura relacionada'];
   agregar(a,b,labels[0]);agregar(b,a,labels[1]);
  }
  for(const {key,props:p} of preguntas){
   const eje=p.eje_candidato;
   if(!sections[eje].includes(key))sections[eje].push(key);
   D[key]={kind:'Interrogante',title:p.titulo_breve,desc:p.pregunta,meta:'Libro I · Abierto',camino:p.entrada,prudencia:true,links:[],
    more:[p.hipotesis?'Hipótesis abierta · '+p.hipotesis:'',p.limite,p.referencias.join(' · ')].filter(Boolean).join('\n\n')};
  }
  for(const {key,props:p} of preguntas){
   for(const e of edges)if(e.from===key&&D[e.to])unir(key,e.to);
   const n='nucleo:'+p.desde;
   unir(key,n);unir(n,key);
  }
 }
 // M2.3o · Decisión y elección
 if(graph.nodes.has('oc.proairesis.accion')){
  const {D,sections}=data,{X}=terms;
  const items=[...graph.nodes.values()].filter(n=>n.props.ambito==='decision_vida');
  const preguntas=items.filter(n=>n.label==='Interrogante');
  const nuevos=new Set(),edges=[...graph.edges.values()];
  const unir=(a,b)=>{if(D[a]&&D[b]&&!D[a].links.includes(b))D[a].links.push(b)};
  const agregar=(a,k,v)=>{if(!X[a].links.some(e=>e.k===k))X[a].links.push({k,v})};
  for(const {key,label,props:p} of items){
   if(label==='Interrogante')continue;
   nuevos.add(key);
   X[key]={kind:label,mode:2,camino:true,links:[],title:p.titulo,
    meta:(p.parrafo?'§'+p.parrafo:'Libro I')+' · '+p.glosa,alias:p.glosa,desc:p.analisis||p.descripcion,
    ...(p.subunidad?{pasaje:'subunidad:'+p.subunidad,context:p.contexto}:{})};
  }
  for(const [id,clave] of [['1094a1-3','accion'],['1095a14-17','conocimiento'],['1102a12-13','proposito'],['1102b18-21','movimiento']]){
   const item=D['subunidad:'+id];
   if(item&&!item.camino)item.camino='oc.proairesis.'+clave;
  }
  const tipos={CONTIENE_OCURRENCIA:['Ocurrencia','Sintagma'],TIENE_LEXEMA:['Lexema','Ocurrencia'],LOCALIZADO_EN:['Pasaje','Ocurrencia'],
   FUNDAMENTADO_EN:['Evidencia','Ocurrencia'],TIENE_SENTIDO:['Sentido','Ocurrencia']};
  for(const {from:a,to:b,type:t,props:p} of edges){
   if((!nuevos.has(a)&&!nuevos.has(b))||!X[a]||!X[b])continue;
   const labels=tipos[t]||[p.rol||'Lectura relacionada','Lectura relacionada'];
   agregar(a,b,labels[0]);agregar(b,a,labels[1]);
  }
  for(const {key,props:p} of preguntas){
   const eje=p.eje_candidato;
   if(!sections[eje].includes(key))sections[eje].push(key);
   D[key]={kind:'Interrogante',title:(p.tema_destacado?'★ ':'')+p.titulo_breve,desc:p.pregunta,meta:p.tema_destacado?'Destacado · Abierto':'Libro I · Abierto',camino:p.entrada,decision:true,links:[],
    more:[p.lecturas_abiertas?p.lecturas_abiertas.map((t,i)=>(i+1)+'. '+(p.lectura_preferida===i+1?'Hipótesis preferida · ':'')+t).join('\n\n'):p.hipotesis?'Hipótesis abierta · '+p.hipotesis:'',p.limite,p.referencias.join(' · ')].filter(Boolean).join('\n\n')};
  }
  for(const {key,props:p} of preguntas){
   for(const e of edges)if(e.from===key&&D[e.to])unir(key,e.to);
   const n='nucleo:'+p.desde;
   unir(key,n);unir(n,key);
  }
 }
 // M2.3p · Las ocurrencias del texto griego se distinguen del análisis del piloto.
 if(graph.nodes.has('oc.ergon.libro1.01')){
  const {D,sections}=data,{X}=terms,lex='lex.grc.ergon';
  const items=[...graph.nodes.values()].filter(n=>n.props.ambito==='ergon_libro1');
  const preguntas=items.filter(n=>n.label==='Interrogante');
  const nuevos=new Set(),edges=[...graph.edges.values()];
  const unir=(a,b)=>{if(D[a]&&D[b]&&!D[a].links.includes(b))D[a].links.push(b)};
  const agregar=(a,k,v)=>{if(!X[a].links.some(e=>e.k===k))X[a].links.push({k,v})};
  X[lex]??={links:[]};
  Object.assign(X[lex],{kind:'Lexema',title:'ἔργον',camino:true,mode:2,meta:'Libro I · 18 ocurrencias',alias:'ergon érgon obra función tarea trabajo',desc:'En §1 se distingue la obra de la actividad. En §27 la función del hombre se determina como actividad del alma. Explorá también los oficios, el método, la firmeza y el encomio.'});
  for(const {key,label,props:p} of items){
   if(label==='Interrogante')continue;
   nuevos.add(key);
   X[key]={kind:label,mode:2,camino:true,links:[],title:p.titulo,alias:p.glosa,
    meta:(p.parrafo?'§'+p.parrafo+' · '+p.subunidad:'Libro I')+' · '+p.glosa,desc:p.analisis||p.descripcion,
    ...(p.subunidad?{pasaje:'subunidad:'+p.subunidad,context:p.contexto}:{})};
   if(p.subunidad){
    const s='subunidad:'+p.subunidad;
    if(D[s]&&!D[s].camino)D[s].camino=key;
   }
  }
  const tipos={CONTIENE_OCURRENCIA:['Ocurrencia','Sintagma'],TIENE_LEXEMA:['Lexema','Ocurrencia'],LOCALIZADO_EN:['Pasaje','Ocurrencia'],
   FUNDAMENTADO_EN:['Evidencia','Ocurrencia'],ALINEADO_CON:['Formulación del piloto','Texto griego'],REUTILIZA_MANIFESTACION:['Manifestación','Ocurrencia']};
  for(const {from:a,to:b,type:t} of edges){
   if((!nuevos.has(a)&&!nuevos.has(b))||!X[a]||!X[b])continue;
   const labels=tipos[t]||['Lectura relacionada','Lectura relacionada'];
   agregar(a,b,labels[0]);agregar(b,a,labels[1]);
  }
  for(const {key,props:p} of preguntas){
   const eje=p.eje_candidato;
   if(!sections[eje].includes(key))sections[eje].push(key);
   const it=p.itinerario;
   D[key]={kind:'Interrogante',title:(p.destacada?'★ ':'')+p.titulo_breve,desc:p.pregunta,meta:p.destacada?'Destacado · Abierto':'Libro I · Abierto',camino:p.entrada,funcion:true,links:[],
    more:[p.hipotesis?'Hipótesis abierta · '+p.hipotesis:'',it?'Tres etapas posibles hacia la felicidad · Hipótesis nuestra':'',
     ...(it?it.etapas.map((t,i)=>(i+1)+'. '+t):[]),it?.alcance,p.limite,p.referencias.join(' · ')].filter(Boolean).join('\n\n')};
  }
  for(const {key,props:p} of preguntas){
   for(const e of edges)if(e.from===key&&D[e.to])unir(key,e.to);
   const n='nucleo:'+p.desde;
   unir(key,n);unir(n,key);
  }
 }
 // M2.3q · Hábitos, formación y ejercicio.
 if(graph.nodes.has('oc.formacion.habitos')){
  const {D,sections}=data,{X}=terms;
  const items=[...graph.nodes.values()].filter(n=>n.props.ambito==='disposicion_habituacion');
  const preguntas=items.filter(n=>n.label==='Interrogante');
  const nuevos=new Set(),edges=[...graph.edges.values()];
  const unir=(a,b)=>{if(D[a]&&D[b]&&!D[a].links.includes(b))D[a].links.push(b)};
  const agregar=(a,k,v)=>{if(!X[a].links.some(e=>e.k===k))X[a].links.push({k,v})};
  for(const {key,label,props:p} of items){
   if(label==='Interrogante')continue;
   nuevos.add(key);
   X[key]={kind:label,mode:2,camino:true,links:[],title:p.titulo,alias:[p.glosa,key.split('.').at(-1)].join(' '),
    meta:(p.parrafo?'§'+p.parrafo+' · '+p.subunidad:'Libro I')+' · '+p.glosa,desc:p.analisis||p.descripcion,
    ...(p.subunidad?{pasaje:'subunidad:'+p.subunidad,context:p.contexto}:{})};
   if(p.subunidad){
    const s='subunidad:'+p.subunidad;
    if(D[s]&&!D[s].camino)D[s].camino=key;
   }
  }
  const tipos={TIENE_SENTIDO:['Sentido','Ocurrencia'],CONTIENE_OCURRENCIA:['Ocurrencia','Sintagma'],TIENE_LEXEMA:['Lexema','Ocurrencia'],LOCALIZADO_EN:['Pasaje','Ocurrencia'],
   FUNDAMENTADO_EN:['Evidencia','Ocurrencia'],ALINEADO_CON:['Formulación del piloto','Texto griego'],REUTILIZA_MANIFESTACION:['Manifestación','Ocurrencia']};
  for(const {from:a,to:b,type:t} of edges){
   if((!nuevos.has(a)&&!nuevos.has(b))||!X[a]||!X[b])continue;
   const labels=tipos[t]||['Lectura relacionada','Lectura relacionada'];
   agregar(a,b,labels[0]);agregar(b,a,labels[1]);
  }
  for(const {key,props:p} of preguntas){
   const eje=p.eje_candidato;
   if(!sections[eje].includes(key))sections[eje].push(key);
   
   D[key]={kind:'Interrogante',title:(p.destacada?'★ ':'')+p.titulo_breve,desc:p.pregunta,meta:p.destacada?'Destacado · Abierto':'Libro I · Abierto',camino:p.entrada,formacion:true,links:[],
    more:[p.hipotesis?'Hipótesis abierta · '+p.hipotesis:'',p.lectura,p.paralelo,p.limite,p.referencias.join(' · ')].filter(Boolean).join('\n\n')};
  }
  for(const {key,props:p} of preguntas){
   for(const e of edges)if(e.from===key&&D[e.to]){
    unir(key,e.to);
    if(e.to.startsWith('horizonte:')&&D[e.to].camino)unir(e.to,key);
   }
   const n='nucleo:'+p.desde;
   unir(key,n);unir(n,key);
  }
 }
 // M2.3r · El honor, el elogio y las obras.
 if(graph.nodes.has('oc.honor.virtud')){
  const {D,sections}=data,{X}=terms;
  const items=[...graph.nodes.values()].filter(n=>['honor_elogio','juicio_peso'].includes(n.props.ambito));
  const preguntas=items.filter(n=>n.label==='Interrogante');
  const nuevos=new Set(),edges=[...graph.edges.values()];
  const unir=(a,b)=>{if(D[a]&&D[b]&&!D[a].links.includes(b))D[a].links.push(b)};
  const agregar=(a,k,v)=>{if(!X[a].links.some(e=>e.k===k))X[a].links.push({k,v})};
  for(const {key,label,props:p} of items){
   if(label==='Interrogante')continue;
   nuevos.add(key);
   if(label==='Proposicion'){
    X[key]={kind:'Proposición',mode:2,camino:true,links:[],title:p.formulacion,
     meta:'Libro I · §'+p.parrafo+' · Propuesta nuestra',desc:p.descripcion,pasaje:'subunidad:'+p.subunidad};
    continue;
   }
   X[key]={kind:label,mode:2,camino:true,links:[],title:p.titulo,alias:[p.glosa,key.split('.').at(-1)].join(' '),
    meta:(p.parrafo?'§'+p.parrafo+' · '+p.subunidad:'Libro I')+' · '+p.glosa,desc:p.analisis||p.descripcion,
    ...(p.subunidad?{pasaje:'subunidad:'+p.subunidad,context:p.contexto}:{})};
   if(p.subunidad){
    const s='subunidad:'+p.subunidad;
    if(D[s]&&!D[s].camino)D[s].camino=key;
   }
  }
  const tipos={TIENE_SENTIDO:['Sentido','Ocurrencia'],CONTIENE_OCURRENCIA:['Ocurrencia','Sintagma'],TIENE_LEXEMA:['Lexema','Ocurrencia'],LOCALIZADO_EN:['Pasaje','Ocurrencia'],
   FUNDAMENTADO_EN:['Evidencia','Ocurrencia'],ALINEADO_CON:['Formulación del piloto','Texto griego'],REUTILIZA_MANIFESTACION:['Manifestación','Ocurrencia']};
  for(const {from:a,to:b,type:t} of edges){
   if((!nuevos.has(a)&&!nuevos.has(b))||!X[a]||!X[b])continue;
   const labels=t==='FUNDAMENTADO_EN'&&X[a].kind==='Proposición'?['Evidencia','Proposición']:
    t==='REMITE_A_PROPOSICION'?['Proposición','Núcleo']:t==='USA_LEXEMA'?['Lexema','Proposición']:tipos[t]||['Lectura relacionada','Lectura relacionada'];
   agregar(a,b,labels[0]);agregar(b,a,labels[1]);
  }
  for(const {key,props:p} of preguntas){
   const eje=p.eje_candidato;
   if(!sections[eje].includes(key))sections[eje].push(key);
   
   D[key]={kind:'Interrogante',title:(p.destacada?'★ ':'')+p.titulo_breve,desc:p.pregunta,meta:p.destacada?'Destacado · Abierto':'Libro I · Abierto',camino:p.entrada,elogio:p.ambito==='honor_elogio',juicio:p.ambito==='juicio_peso',links:[],
    more:[p.hipotesis?'Hipótesis abierta · '+p.hipotesis:'',p.lectura,p.paralelo,p.limite,p.referencias.join(' · ')].filter(Boolean).join('\n\n')};
  }
  for(const {key,props:p} of preguntas){
   for(const e of edges)if(e.from===key&&D[e.to]){
    unir(key,e.to);
    if(e.to.startsWith('horizonte:')&&(D[e.to].camino||D[e.to].amistad))unir(e.to,key);
   }
   const n='nucleo:'+p.desde;
   unir(key,n);unir(n,key);
  }
 }
 Object.assign(terms,{args});
 return {data,terms};
}
