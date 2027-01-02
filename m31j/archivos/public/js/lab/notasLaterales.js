// M2.7b · Una edición por documento. El diálogo solo usa texto y no altera el recorrido.
let peticion;
const url='/api/labo/notas-laterales';
export function cargarNotas(){
 if(typeof window==='undefined'&&!globalThis.location&&!globalThis.__verificarNotas51)return Promise.resolve(null);
 if(!peticion)peticion=fetch(url,{cache:'no-store',signal:AbortSignal.timeout(9000)})
  .then(async r=>{
   if(!r.ok)throw Error('HTTP '+r.status);
   const d=await r.json();
   if(!d.revision||!Array.isArray(d.notas)||!Array.isArray(d.usos)||!d.destinos)throw Error('Revisá la edición');
   return d;
  }).catch(e=>{console.warn('Notas laterales ·',e.message);peticion=null;return null});
 return peticion;
}
const plano=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('ς','σ');
export function filtrar(d,lugar='',q='',tipo='',omitir=[]){
 const ids=new Map(d.notas.map(n=>[n.id,n]));
 const lista=lugar?d.usos.filter(u=>u.destino===lugar).map(u=>ids.get(u.nota)):d.notas;
 const palabras=plano(q.trim()).split(/\s+/);
 return lista.filter(n=>{
  if(!n||omitir.includes(n.id)||tipo&&tipo!==n.tipo)return false;
  const anclas=d.usos.filter(x=>x.nota===n.id).map(x=>x.motivo+' '+d.destinos[x.destino].titulo);
  const base=plano([n.id,n.tipo,...n.temas,n.titulo,n.voz,n.texto,n.ref,n.pregunta,...anclas].join(' '));
  return palabras.every(t=>base.includes(t));
 });
}
function tag(p,name,t,cls){
 const x=p.ownerDocument.createElement(name);if(cls)x.className=cls;if(t!=null)x.textContent=t;p.append(x);return x;
}
function boton(p,t,fn,cls=''){
 const x=tag(p,'button',t,cls);x.type='button';x.addEventListener('click',fn);return x;
}
function estilo(doc){
 if(doc.querySelector('link[data-notas-m27b]'))return;
 const css=tag(doc.head,'link');css.rel='stylesheet';css.href='/css/notas-m27b.css';css.dataset.notasM27b='1';
}
export function abrirNotas(origen,d,inicio='',omitir=[]){
 const doc=origen.ownerDocument;
 const modal=tag(origen.parentElement,'dialog',null,'nl27');
 modal.setAttribute('aria-label','Notas laterales');
 const cerrar=()=>modal.close();
 modal.addEventListener('click',e=>{e.stopPropagation();if(e.target===modal)cerrar()});
 modal.addEventListener('keydown',e=>e.stopPropagation());
 modal.addEventListener('close',()=>{modal.remove();if(origen.isConnected)origen.focus({preventScroll:true})},{once:true});
 const wrap=tag(modal,'div',null,'nl27-wrap'),cab=tag(wrap,'header'),head=tag(cab,'div');
 tag(head,'small','ÁGORA · NOTAS LATERALES');
 const titulo=tag(head,'h2');titulo.tabIndex=-1;
 const salir=boton(cab,'Cerrar ×',cerrar);salir.autofocus=true;
 const panel=tag(wrap,'div',null,'nl27-controles'),nav=tag(panel,'div',null,'nl27-nav');
 let lugar=inicio;
 const local=boton(nav,'Aquí',()=>mover(inicio)),global=boton(nav,'Todas las notas',()=>mover(''));
 local.hidden=!inicio;
 const buscador=tag(panel,'div',null,'nl27-busca'),q=tag(buscador,'input'),tipo=tag(buscador,'select');
 q.type='search';q.placeholder='Buscar en castellano o griego…';q.setAttribute('aria-label','Buscar en las notas');
 tipo.setAttribute('aria-label','Tipo de nota');tag(tipo,'option','Todos los tipos').value='';
 for(const t of [...new Set(d.notas.map(x=>x.tipo))].sort((a,b)=>a.localeCompare(b,'es')))tag(tipo,'option',t);
 const contador=tag(panel,'small');contador.setAttribute('role','status');
 const caja=tag(wrap,'div',null,'nl27-lista');caja.tabIndex=0;
 const est=d.estudio51;
 let acceso;
 if(est)acceso=boton(nav,'Estudio del §51',()=>estudiar());
 function estudiar(foco){
  local.setAttribute('aria-pressed','false');global.setAttribute('aria-pressed','false');
  acceso.setAttribute('aria-pressed','true');buscador.hidden=true;
  titulo.textContent='Estudio del §51';contador.textContent='Hipótesis abierta · 14 interrogantes';
  caja.replaceChildren();caja.scrollTop=0;titulo.focus({preventScroll:true});
  explorar51(caja,d,foco);
 }
 function mover(k){
  lugar=k;tipo.value='';q.value='';dibujar();titulo.focus({preventScroll:true});
 }
 function dibujar(){
  buscador.hidden=false;acceso?.setAttribute('aria-pressed','false');
  const excl=lugar===inicio?omitir:[];
  const lista=filtrar(d,lugar,q.value,tipo.value,excl);
  titulo.textContent=d.destinos[lugar]?.titulo||'Todas las notas';
  local.setAttribute('aria-pressed',String(lugar===inicio));global.setAttribute('aria-pressed',String(!lugar));
  contador.textContent=lista.length===1?'1 nota':lista.length+' notas';
  caja.replaceChildren();caja.scrollTop=0;
  if(!lista.length){
   tag(caja,'p','Sin coincidencias. Podés buscar sin tildes ni espíritus.');
   boton(caja,'Limpiar búsqueda',()=>mover(lugar));return;
  }
  for(const [i,n] of lista.entries()){
   const usos=d.usos.filter(u=>u.nota===n.id),actual=usos.find(u=>u.destino===lugar);
   const item=tag(caja,'details');item.open=lista.length===1||!!lugar&&!i;
   const s=tag(item,'summary');tag(s,'span',n.tipo,'nl27-tipo');tag(s,'strong',n.titulo);
   const c=tag(item,'div',null,'nl27-ficha');
   tag(c,'small',n.voz+' · '+n.estado);
   if(actual)tag(c,'p',actual.motivo,'nl27-motivo');
   for(const t of n.texto.split(/\n\n+/))tag(c,'p',t);
   if(n.pregunta)tag(c,'p',n.pregunta,'nl27-pregunta');
   tag(c,'small',n.ref,'nl27-ref');if(n.aviso)tag(c,'small',n.aviso);
   if(est?.preguntas.some(p=>p.nota===n.id))boton(c,'Ver interrogantes del §51',()=>estudiar(n.id));
   const otros=usos.filter(u=>u.destino!==lugar);
   if(otros.length){
    const links=tag(c,'div',null,'nl27-usos');
    tag(links,'small','Explorar las notas de');for(const u of otros){
     const b=boton(links,d.destinos[u.destino].titulo,()=>mover(u.destino));
     b.title=u.motivo;
    }
   }
  }
 }
 q.addEventListener('input',dibujar);tipo.addEventListener('change',dibujar);
 dibujar();modal.showModal();
}
export async function montarNotas(host,key='',op={}){
 if(!host?.ownerDocument?.head)return;
 const doc=host.ownerDocument;
 const marca=tag(host,'span',null,'nl27-ancla');
 marca.dataset.destino=key;marca.hidden=true;
 let d=await cargarNotas();
 if(d&&op.ampliar){
  try{d=await op.ampliar(d)}
  catch{op={...op,titulo:'Notas del Libro I'};marca.title='No se pudieron verificar las notas del II. Recargá la biblioteca.'}
 }
 if(!marca.parentNode)return;
 if(!d){
  if(!key){marca.hidden=false;boton(marca,'Reintentar cargar notas',()=>{marca.remove();montarNotas(host,key,op)},'btn')}
  return;
 }
 const omitir=op.omitir||[],cantidad=filtrar(d,key,'','',omitir).length;
 if(!cantidad){marca.remove();return}
 estilo(doc);
 if(op.reemplazar&&!op.reemplazar.open)op.reemplazar.hidden=true;
 const b=boton(marca,(op.titulo||'Notas laterales')+' · '+cantidad,e=>{e.stopPropagation();abrirNotas(b,d,key,omitir)},'btn nl27-boton');
 b.setAttribute('aria-haspopup','dialog');
 marca.hidden=false;
}
export function notasLector(host,libro){
 if(String(libro)!=='I')return;
 for(const a of host.querySelectorAll('.reader-paragraph[data-paragraph]'))if(!a.querySelector('.nl27-ancla'))montarNotas(a,'parrafo:'+a.dataset.paragraph);
}
export const ejemplosNotas=[
 ['Los catorce interrogantes del §51',"MATCH (n:Nota)-[r:ABRE_PREGUNTA]->(h:Interrogante) WHERE r.estudio = 'I.13 §51' RETURN r.orden, n.titulo, r.formulacion, h.id LIMIT 20"],
 ['Todas las notas laterales',"MATCH (n:Nota) WHERE n.coleccion = 'laterales' RETURN n.id, n.titulo, n.tipo, n.estado LIMIT 50"],
 ['Las notas del argumento del érgon',"MATCH (f:Ficha)-[r:TIENE_NOTA]->(n:Nota) WHERE f.id = 'ficha.ergon.texto' RETURN n.titulo, n.tipo, r.motivo"],
 ['La nota sobre δεινότης en cada contexto',"MATCH (x)-[r:TIENE_NOTA]->(n:Nota) WHERE n.id = 'fedro.deinotes' RETURN r.contexto, x.id, r.motivo"],
 ['Las notas de las paradas del paseo',"MATCH (p:Paseo)-[:RECORRE]->(s:Parada)-[:TIENE_NOTA]->(n:Nota) WHERE p.id = 'obedecer-decidir' RETURN s.titulo, n.titulo"],
 ['Las notas abiertas',"MATCH (n:Nota) WHERE n.coleccion = 'laterales' AND n.estado = 'abierta' RETURN n.titulo, n.pregunta LIMIT 50"]
];
export function proyectarNotas(b,d){
 if(!d)return;
 const {graph,node,link}=b;
 const anteriores=new Map([...graph.edges.values()].filter(e=>e.type==='TIENE_NOTA').map(e=>[e.from+'|'+e.to,e]));
 for(const [k,t] of Object.entries(d.destinos)){
  if(t.clase==='Paseo'||t.clase==='Parada'){
   if(!graph.nodes.has(k))node(k,t.clase,{...t,id:k.slice(k.indexOf(':')+1)});
   if(t.padre)link(t.padre,k,'RECORRE',{orden:t.orden});
  }
 }
 for(const n of d.notas){
  const id='nota:'+n.id,v=graph.nodes.get(id),p={...n,coleccion:'laterales',temas:n.temas.join(' · '),revision_notas:d.revision};
  if(v){if(v.label!=='Nota')throw Error('Identidad incompatible · '+id);Object.assign(v.props,p)}
  else node(id,'Nota',p);
 }
 for(const u of d.usos){
  const id='nota:'+u.nota,old=anteriores.get(u.destino+'|'+id);
  const p={contexto:d.destinos[u.destino].titulo,motivo:u.motivo,justificacion:u.motivo,orden:u.orden,voz:'nuestra'};
  if(old)Object.assign(old.props,p);
  else if(graph.nodes.has(u.destino))link(u.destino,id,'TIENE_NOTA',p);
  else graph.issues.push({desde:u.destino,hacia:id,tipo:'TIENE_NOTA'});
 }
 red51(b,d);
}
// El estudio es una lectura de la red. Las variantes se presentan con la pregunta original.
function explorar51(caja,d,foco){
 const s=d.estudio51;
 const intro=tag(caja,'div',null,'nl51');
 tag(intro,'small','LECTURA NUESTRA · HIPÓTESIS ABIERTA');
 tag(intro,'h3',s.titulo);
 tag(intro,'p',s.hipotesis);
 const vuelta=tag(intro,'details');
 tag(vuelta,'summary','↻ El circuito de la formación');
 const lista=tag(vuelta,'ol');
 for(const paso of s.circuito)tag(lista,'li',paso);
 tag(vuelta,'p','↻ '+s.vuelta,'nl27-pregunta');
 const paralelo=tag(intro,'details');
 tag(paralelo,'summary','Tres expresiones de la concordancia');
 paralelo.open=!foco;
 for(const [voz,ref,texto] of s.paralelo){
  const a=tag(paralelo,'div',null,'nl51-pasaje');
  tag(a,'strong',voz).lang='el';tag(a,'small',ref);tag(a,'p',texto);
 }
 tag(paralelo,'p',s.contraste);
 tag(paralelo,'small','Los libros III y VI se anticipan para su estudio posterior.');
 tag(intro,'h3','Fedro ante el tribunal');
 tag(intro,'p',s.caso);
 if(s.don){
  const a=s.don,relato=tag(intro,'details');
  tag(relato,'summary',a.titulo+' · Enigma en borrador');
  tag(relato,'p',a.recuerdo);
  const voz=tag(relato,'div',null,'nl51-pasaje');
  tag(voz,'p','«'+a.maxima+'»');tag(voz,'p','«'+a.enigma+'»');
  tag(relato,'strong','El último trozo de pan');tag(relato,'p',a.pan);
  tag(relato,'strong','La víspera del juicio');tag(relato,'p',a.tribunal);
  tag(relato,'p',a.abierto);tag(relato,'small',a.alcance);
 }
 tag(intro,'small','14 PREGUNTAS ABIERTAS · ★ DESTACADAS');
 let inicio=null,grupo='';
 for(const item of s.preguntas){
  if(grupo!==item.grupo){grupo=item.grupo;tag(intro,'h3',grupo)}
  const p=tag(intro,'details'),t=tag(p,'summary',(item.destacada?'★ ':'')+item.orden+'. '+(item.formulacion||item.pregunta));
  if(item.nota===foco&&!inicio){inicio=t;p.open=true}
  if(item.formulacion){
   tag(p,'small','Otra formulación de la pregunta ya registrada');
   tag(p,'p',item.pregunta);
  }
  const n=d.notas.find(x=>x.id===item.nota);
  tag(p,'p','Nota de partida · '+n.titulo);
  tag(p,'small',item.referencias.join(' · '));tag(p,'small',item.id);
 }
 if(inicio){inicio.focus({preventScroll:true});inicio.scrollIntoView({block:'nearest'})}
}
function red51(b,d){
 if(!d.estudio51)return;
 for(const p of d.estudio51.preguntas){
  const from='nota:'+p.nota,to='horizonte:'+p.id;
  if(!b.graph.nodes.has(to)){b.graph.issues.push({desde:from,hacia:to,tipo:'ABRE_PREGUNTA'});continue}
  b.link(from,to,'ABRE_PREGUNTA',{estudio:'I.13 §51',orden:p.orden,grupo:p.grupo,voz:'nuestra',formulacion:p.formulacion||p.pregunta,justificacion:p.formulacion||p.pregunta});
 }
}
