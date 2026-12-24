import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';
import {docs,rel} from '../m23i/plan.mjs';
export {docs,rel};
export const PRE='e4723cc2ce6c2302685321d762525dbdb8e564ea92e031c3fc7ddbaab36999e6';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const editables=ed.cambios.filter(t=>t.intro||t.inicio||t.fin||t.inicioGr||t.finGr).map(t=>t.id);
const ambito='juicio_peso',oc=k=>k.startsWith('oc.')?k:'oc.juicio.'+k,sub=s=>'subunidad:'+s;
const par=(a,b)=>[oc(a),oc(b),'SE_COMPARA_CON'];
export const conexiones=[
 ...ed.ocurrencias.flatMap(o=>[[o.id,o.lexemaId,'TIENE_LEXEMA'],[o.id,sub(o.s),'LOCALIZADO_EN']]),
 ...Object.entries({juicio:['juez','juzga'],peso:['vida','principios'],excelencia:['ejemplar'],fortuna:['gravedad','influencia']})
  .flatMap(([s,ids])=>ids.map(k=>['sint.juicio.'+s,oc(k),'CONTIENE_OCURRENCIA'])),
 ['sint.formacion.oyente',oc('oyente'),'CONTIENE_OCURRENCIA'],
 ...[['vida','principios'],['vida','influencia'],['principios','influencia'],['principios','oc.honor.principio'],
     ['balanza','influencia'],['gravedad','influencia'],['juez','juzga'],['juez','oyente'],['oyente','juzga'],
     ['juzga','ejemplar'],['dicho','eudoxo'],['dicho','definicion'],['definicion','esbozo'],['esbozo','definir'],
     ['hecho','definir'],['hecho','oyente'],['ejemplar','oc.ergon.libro1.13']].map(([a,b])=>par(a,b)),
 ['lex.grc.brithos','lex.grc.rhope','SE_COMPARA_CON'],
 ...['1094b7-10','1099b20-24','1100b17-22','1100b33-1101a5'].map(id=>['lex.grc.kalos_adv',sub(id),'SE_COMPARA_CON']),

 ...Object.entries({ejemplar:['n03','n04'],esbozo:['n11'],principios:['n13','n14'],vida:['n13'],juzga:['n07'],influencia:['n08']})
 .flatMap(([k,ns])=>ns.map(n=>[oc(k),'nucleo:'+n,'REMITE_A']))
];
// Los índices locales dependen de la edición activa. Se resuelven por cita y pasaje.
export function referencias(nucleos){
 const oyente={n:'n13',s:'1095b4-8',gr:'τοῖς ἔθεσιν ἦχθαι καλῶς',formas:['oyente']};
 return [oyente,...ed.evidencias].flatMap(({n,s,gr,formas})=>{
  const evidencias=nucleos.find(v=>v.id===n).evidencias;
  const indices=evidencias.flatMap((e,i)=>e.gr_ancla===gr&&e.subunidad===s?[i]:[]);
  ok(indices.length===1,'Referencia no unívoca en '+n+' · '+s);
  return formas.map(k=>[oc(k),'evidencia:'+n+':'+indices[0],'FUNDAMENTADO_EN']);
 });
}
export const incrementoAristas=conexiones.length+1+ed.evidencias.reduce((n,e)=>n+e.formas.length,0)+ed.evidencias.length*3+ed.notas.length*2+ed.interrogantes.reduce((n,h)=>n+1+h.vinculos.length,0);
export const incrementoNodos=ed.terminos.length+ed.ocurrencias.length+ed.evidencias.length+ed.notas.length+ed.interrogantes.length;
const recorte=(texto,t)=>t.fin?texto.replace(/\)$/u,''):texto;
export function validarLectura(x,mod){
 const l=lector(x,mod),norm=t=>mod.normalizeWithOffsets(t.replace(/\[\d+\]/g,'')).value;
 for(const o of ed.ocurrencias){
  const pas=l.lib.passages[o.s],gr=l.texto(o.s,'gr');
  ok(['es','gr'].every(k=>pas[k].length===1&&pas[k][0].paragraph===o.p),'Localización de '+o.id);
  ok(o.contexto.includes(o.forma)&&norm(gr).split(norm(o.contexto)).length===2,'Revisar forma o contexto '+o.id+' en '+o.s);
  ok(l.texto(o.s,'es').includes(o.glosa),'Revisar glosa de '+o.id+' · '+o.glosa);
 }
 for(const p of l.book.chapters.flatMap(c=>c.paragraphs).filter(p=>[7,28,29,40].includes(p.number))){
  let nivel=0;
  for(const letra of p.es){
   if(letra==='(')nivel++;
   if(letra===')')nivel--;
   ok(nivel>=0,'Paréntesis de cierre suelto en §'+p.number);
  }
  ok(nivel===0,'Glosa sin cerrar en §'+p.number);
 }
 ok(l.texto('1101a28-31','es').includes('cierto peso e influencia en la vida (βρῖθος καὶ ῥοπὴν πρὸς τὸν βίον)'),'Opción A de §43');
 ok(l.texto('1094a22-24','es').includes('gran peso (ῥοπήν) para la vida'),'Paralelo de §3');
 const inventario=[];
 for(const p of l.book.chapters.flatMap(c=>c.paragraphs)){
  for(const t of p.gr.normalize('NFC').match(/\p{L}[\p{L}\p{M}]*/gu)||[]){
   if(/^(καλῶς|ῥοπὴν|ῥοπήν|βρῖθος)$/u.test(t))inventario.push([p.number,t]);
  }
 }
 const esperadas=ed.ocurrencias.map(o=>[o.p,o.forma]);
 const firma=xs=>sha(xs.map(x=>x.join(' ')).sort());
 ok(firma(inventario)===firma(esperadas),'Revisar el inventario de καλῶς, ῥοπή y βρῖθος '+JSON.stringify(inventario));
 for(const t of ed.evidencias)ok(norm(l.texto(t.s,'gr')).split(norm(t.gr)).length===2,'Cita de '+t.n+' · '+t.s);
 for(const t of ed.cambios)if(t.antes)ok(l.texto(t.id,'es').includes(recorte(t.despues,t)),'Lectura de '+t.id);
 return l;
}
function ampliar(raw,notas,refs){
 const {nodos,aristas}=raw.red,cat=raw.catalogo;
 function nuevo(id,tipo,props){
  ok(!nodos.some(n=>n.id===id),'Duplicado '+id);
  nodos.push({id,tipo,props:{id,idioma:'grc',ambito,voz:'nuestra',...props}});
 }
 function unir(de,a,rel,props={}){
  ok(!aristas.some(e=>e.de===de&&e.a===a&&e.rel===rel),'Arista duplicada '+de+' / '+a);
  aristas.push({de,a,rel,props:{voz:'nuestra',...props}});
 }
 for(const {id,tipo,...t} of ed.terminos){
  ok(!nodos.some(n=>[n.props.lema,n.props.texto].includes(t.titulo)),'Término existente '+id);
  nuevo(id,tipo,{...t,...(tipo==='Lexema'?{lema:t.titulo}:{texto:t.titulo})});
 }
 for(const {id,s,p,concepto,...o} of ed.ocurrencias)
  nuevo(id,'Ocurrencia',{...o,titulo:o.forma,subunidad:s,parrafo:p,estado:'lectura',...(concepto?{clasificacion:concepto}:{})});
 for(const [a,b,r] of [...conexiones,...refs])unir(a,b,r,r==='SE_COMPARA_CON'?{estado:'propuesto'}:{});
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!cat.horizontes_abiertos.some(v=>v.id===h.id||v.pregunta===h.pregunta),'Pregunta existente '+h.id);
  cat.horizontes_abiertos.push({...h,ambito,estado:'pendiente',tipo:'investigacion',voz:'nuestra'});
  for(const a of vinculos)unir('horizonte:'+h.id,a,rel(a),{estado:'propuesto'});
 }
 for(const [k,i] of notas)unir('horizonte:'+ed.interrogantes[i-1].id,k,'REMITE_A',{rol:'Nota de lectura'});
}
function documentarPasajes(ev){
 const altas={evidencias:[],nucleo_evidencia:[]};
 for(const [j,{n,s,p,gr}] of ed.evidencias.entries()){
  const id='ev'+String(85+j).padStart(4,'0');
  const i=ev.vinculos.filter(v=>v.nucleo_id===n).length;
  ok(i>0&&!ev.evidencias.some(t=>t.id===id||t.gr_ancla===gr),'Orden o identidad de '+id);
  const fila={id,obra:'EN',libro:1,subunidad_id:s,parrafo_local:p,gr_ancla:gr,es_ancla:null};
  const vinculo={nucleo_id:n,evidencia_id:id,orden:i};
  ev.evidencias.push(fila);ev.vinculos.push(vinculo);
  altas.evidencias.push(fila);altas.nucleo_evidencia.push(vinculo);
 }
 ev.vinculos.sort((a,b)=>a.nucleo_id.localeCompare(b.nucleo_id)||a.orden-b.orden);
 return altas;
}
function actualizarNotas(par){
 return ed.notas.map(([p,bekker,voz,t,i])=>{
  const ns=par(p).notas??=[];
  ok(!ns.some(n=>n.t===t),'Nota ya presente en §'+p);
  const k='nota:parrafo:'+p+':'+ns.length;ns.push({voz,bekker,t});return [k,i];
 });
}
export function proyectar(base,bruto,e,ma,mod){
 const [x,raw,ev]=structuredClone([base,bruto,e]),previo=lector(x,mod);
 const ajustes=structuredClone(ed.cambios);
 const par=p=>x.tags.parrafos.find(v=>v.parrafo===p),filas=[];
 for(const t of ajustes){
  const u=previo.SUB[t.id],texto=previo.texto(t.id,'es');
  ok(texto.includes(recorte(t.antes,t))&&x.textRaw.split(t.antes).length===2,
   'Revisar castellano de §'+t.p+' · '+t.id+' · '+texto.slice(-145));
  x.textRaw=x.textRaw.replace(t.antes,()=>t.despues);
  for(const k of ['inicio','fin'])if(t[k])u.es_ancla[k]=t[k];
  if(!editables.includes(t.id))continue;
  if(t.intro){
   u.intro=t.intro;if(t.titulo)u.titulo=t.titulo;
   const at=raw.red.atributos.find(a=>a.id===sub(t.id)),props={intro:u.intro,titulo:u.titulo};
   if(at)Object.assign(at.props,props);else raw.red.atributos.push({id:sub(t.id),props});
  }
  filas.push({id:t.id,ancla:JSON.stringify(u.es_ancla),griega:JSON.stringify(u.gr_ancla),intro:u.intro,titulo:u.titulo});
 }
 const notas=actualizarNotas(par),altas=documentarPasajes(ev);
 const l=validarLectura(x,mod);
 for(const id of Object.keys(l.SUB)){
  const t=ajustes.find(v=>v.id===id),es=previo.texto(id,'es'),gr=previo.texto(id,'gr');
  const grNuevo=l.texto(id,'gr');
  ok(grNuevo===gr,'Límites griegos alterados '+id);
  // El lector recorta hasta la última letra del ancla, excluyendo signos finales.
  const esperado=t?es.replace(recorte(t.antes,t),recorte(t.despues,t)):es;
  ok(l.texto(id,'es')===esperado,'Límites castellanos alterados '+id);
 }
 const parrafos=libro=>libro.chapters.flatMap(c=>c.paragraphs);
 const original=parrafos(previo.book),final=parrafos(l.book);
 ok(original.length===52&&final.length===original.length,'Revisar el número de párrafos');
 for(const [i,a] of original.entries()){
  const b=final[i],t=ajustes.find(c=>c.p===a.number);
  ok(a.number===b.number&&a.gr===b.gr&&b.es===(t?a.es.replace(t.antes,t.despues):a.es),
   'Cambio fuera de la edición prevista en §'+a.number);
 }
 const usos=manifestar(raw,ma);
 const candidatos=documentar(usos,ev,x.tags.unidades).catalogo.nucleos;
 ampliar(raw,notas,referencias(candidatos));
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 return {x,ev,altas,destino:{documentos:[raw,x.textRaw,x.tags.parrafos].map(t=>JSON.stringify(t)),filas}};
}
