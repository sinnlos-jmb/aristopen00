import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';
import {docs,rel} from '../m23i/plan.mjs';
export {docs,rel};
export const PRE='c2776a71d3051c43a6afde99523d52db4cc84f28695ed52145c3760fb30a17f1';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const editables=ed.cambios.filter(t=>t.intro||t.inicio||t.fin||t.inicioGr||t.finGr).map(t=>t.id);
const ambito='honor_elogio',oc=k=>k.startsWith('oc.')?k:'oc.honor.'+k,sub=s=>'subunidad:'+s;
const par=(a,b)=>[oc(a),oc(b),'SE_COMPARA_CON'];
export const conexiones=[
 ...ed.proposiciones.flatMap(p=>[
  ['nucleo:'+p.nucleo,p.id,'REMITE_A_PROPOSICION'],
  ...p.apoyos.map(a=>[p.id,a,'FUNDAMENTADO_EN']),
  ...p.lexemas.map(a=>[p.id,'lex.grc.'+a,'USA_LEXEMA']),
  ...p.ocurrencias.map(a=>[p.id,a,'REMITE_A']),
  [p.id,'prop.ergon.p04','SE_COMPARA_CON']
 ]),
 ['prop.honor.disposiciones','prop.honor.felicidad','SE_COMPARA_CON'],
 ...ed.ocurrencias.flatMap(o=>[[o.id,o.lexemaId,'TIENE_LEXEMA'],[o.id,sub(o.s),'LOCALIZADO_EN'],
  ...(o.concepto?[[o.id,'concepto:estatico:'+o.concepto,'REMITE_A']]:[])]),
 ...Object.entries({relacion:['relacion'],referencia:['referencia'],virtud:['virtud'],obras:['obras','oc.ergon.libro1.18'],causa:['principio']})
  .flatMap(([s,ids])=>ids.map(k=>['sint.honor.'+s,oc(k),'CONTIENE_OCURRENCIA'])),
 ...[['time','timao'],['time','atimia'],['time','timios'],['entimos','timios'],['epainos','epaineo'],['epainos','epainetos'],['epainos','enkomion'],['makarizo','eudaimonizo']].map(([a,b])=>['lex.grc.'+a,'lex.grc.'+b,'SE_COMPARA_CON']),
 par('opinion','oc.amistad.honor'),par('oc.amistad.honor','buscar'),par('dar','recibir'),par('recibir','prudentes'),
 par('prudentes','oc.amistad.honrar'),par('buscar','elegir'),par('aislados','elegir'),par('definicion','aislados'),
 par('postumos','deshonras'),par('infancia','bienaventurados'),par('priamo','vivos'),par('solon','vivos'),
 par('estimadas','politica'),par('politica','continuidad'),par('continuidad','oc.amistad.dignidad'),
 par('alternativa','oc.amistad.pregunta'),par('indole','disposiciones'),par('relacion','referencia'),
 par('justo','oc.ergon.libro1.17'),par('dioses','bienaventurados'),par('alcance','mejores'),par('felices','divinos'),
 par('bienaventurados','felicidad'),par('justicia','felicidad'),par('mejores','eudoxo'),par('placer','eudoxo'),
 par('virtud','obras'),par('obras','especialistas'),par('obras','oc.ergon.libro1.18'),par('virtud','disposiciones'),
 par('sabio','oc.formacion.sabio'),par('disposiciones','oc.formacion.elogio'),par('sabio','razon'),par('principio','oc.amistad.dignidad'),
 [oc('principio'),'evidencia:n14:3','FUNDAMENTADO_EN'],[oc('principio'),'manifestacion:n14:divino','REUTILIZA_MANIFESTACION'],
 [oc('disposiciones'),'nucleo:n07','REMITE_A'],[oc('virtud'),'nucleo:n14','REMITE_A'],
 ['sint.honor.virtud','sint.honor.obras','SE_COMPARA_CON'],['sint.honor.relacion','sint.honor.referencia','SE_COMPARA_CON']
];
// Los índices locales dependen de la edición activa. Se resuelven por cita y pasaje.
export function referencias(nucleos){
 return ed.evidencias.flatMap(({n,s,gr,formas})=>{
  const evidencias=nucleos.find(v=>v.id===n).evidencias;
  const indices=evidencias.flatMap((e,i)=>e.gr_ancla===gr&&e.subunidad===s?[i]:[]);
  ok(indices.length===1,'Referencia no unívoca en '+n+' · '+s);
  return formas.map(k=>[oc(k),'evidencia:'+n+':'+indices[0],'FUNDAMENTADO_EN']);
 });
}
export const incrementoAristas=conexiones.length+ed.evidencias.reduce((n,e)=>n+e.formas.length,0)+ed.evidencias.length*3+ed.notas.length*2+ed.interrogantes.reduce((n,h)=>n+1+h.vinculos.length,0);
export const incrementoNodos=ed.proposiciones.length+ed.terminos.length+ed.ocurrencias.length+ed.evidencias.length+ed.notas.length+ed.interrogantes.length;
export function validarLectura(x,mod){
 const l=lector(x,mod),norm=t=>mod.normalizeWithOffsets(t.replace(/\[\d+\]/g,'')).value;
 for(const o of ed.ocurrencias){
  const pas=l.lib.passages[o.s],gr=l.texto(o.s,'gr');
  ok(['es','gr'].every(k=>pas[k].length===1&&pas[k][0].paragraph===o.p),'Localización de '+o.id);
  ok(o.contexto.includes(o.forma)&&norm(gr).split(norm(o.contexto)).length===2,'Revisar forma o contexto '+o.id+' en '+o.s);
  ok(l.texto(o.s,'es').includes(o.glosa),'Revisar glosa de '+o.id+' · '+o.glosa);
 }
 for(const p of l.book.chapters.flatMap(c=>c.paragraphs).filter(p=>[39,44,45,47].includes(p.number))){
  let nivel=0;
  for(const letra of p.es){
   if(letra==='(')nivel++;
   if(letra===')')nivel--;
   ok(nivel>=0,'Paréntesis de cierre suelto en §'+p.number);
  }
  ok(nivel===0,'Glosa sin cerrar en §'+p.number);
 }
 ok(x.textRaw.includes('el principio (ἀρχὴν) y la causa (αἴτιον) de los bienes.'),'Puntuación de §45');
 const inventario=[];
 for(const p of l.book.chapters.flatMap(c=>c.paragraphs)){
  for(const t of p.gr.normalize('NFC').match(/\p{L}[\p{L}\p{M}]*/gu)||[]){
   if(/^(τιμ|προτιμ|εντιμ|ατιμ|επαιν|εγκωμ|μακαριζ|ευδαιμονιζ)/.test(t.normalize('NFD').replace(/\p{M}/gu,'')))inventario.push([p.number,t]);
  }
 }
 const esperadas=ed.ocurrencias.map(o=>[o.p,o.forma]);
 esperadas.push([10,'τιμήν'],[13,'προτιμᾶν'],[44,'τιμίων'],[45,'τιμίων']);
 const firma=xs=>sha(xs.map(x=>x.join(' ')).sort());
 ok(firma(inventario)===firma(esperadas),'Revisar las formas del elogio y el honor '+JSON.stringify(inventario));
 for(const t of ed.evidencias)ok(norm(l.texto(t.s,'gr')).split(norm(t.gr)).length===2,'Cita de n14 · '+t.s);
 for(const t of ed.cambios)if(t.antes)ok(l.texto(t.id,'es').includes(t.despues),'Lectura de '+t.id);
 ok(l.texto('1101b25-27','gr').startsWith('ὁμοίως')&&l.texto('1101b21-25','gr').includes('τοὺς θειοτάτους'),'Límites griegos de §44');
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
 for(const {id,apoyos,lexemas,ocurrencias,...p} of ed.proposiciones)
  nuevo(id,'Proposicion',{...p,idioma:'es',titulo:p.formulacion,estado:'propuesto'});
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
  const id='ev'+String(81+j).padStart(4,'0');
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
  if(t.id==='1102a18-23'){
   // Resolver únicamente el comparativo dentro del pasaje bilingüe de §47.
   const gr=mod.normalizeWithOffsets(previo.texto(t.id,'gr')).value;
   const norm=v=>mod.normalizeWithOffsets(v).value;
   const opciones=[...texto.matchAll(/más\s+(?:dign[ao]\s+de\s+(?:honra|honor|estima|respeto)|honorable|honros[ao]|valios[ao]|estimad[ao]|preciad[ao]|respetable)(?:\s*\([\p{Script=Greek}\p{M}]+\))?/giu)]
    .filter(([v],i)=>!v.includes('(')||norm(v.split('(')[1])===norm('τιμιωτέρα'));
   const m=opciones[0],detalle=texto.slice(Math.max(0,texto.indexOf('política')-20)).slice(0,230).replace(/\s+/g,' ');
   ok(gr.includes(norm('τιμιωτέρα'))&&opciones.length===1&&/medicina|médica/iu.test(texto),
    'Comparativo de §47 · '+detalle);
   t.antes=m[0];
   const desde=m.index,hasta=desde+t.antes.length;
   const fragmento=texto.slice(Math.max(0,desde-45),hasta+38);
   ok(x.textRaw.split(fragmento).length===2,'Contexto de §47 · '+detalle);
   x.textRaw=x.textRaw.replace(fragmento,()=>fragmento.replace(t.antes,t.despues));
   continue;
  }
  if(t.antes){
   ok(texto.includes(t.antes)&&x.textRaw.split(t.antes).length===2,'Revisar castellano de §'+t.p+' · '+t.id);
   const original=t.antes+(t.cierreAnterior||'');
   ok(x.textRaw.includes(original),'Revisar puntuación final de '+t.id);
   x.textRaw=x.textRaw.replace(original,()=>t.despues);
  }
  if(t.punto){
   const corte='las ciencias (ἐπιστημῶν); y, de estas mismas';
   ok(x.textRaw.split(corte).length===2,'Revisar puntuación en §39');
   x.textRaw=x.textRaw.replace(corte,corte.replace(';','.'));
  }
  if(t.inicioGr){
   // La edición puede traer ya la vocal. Una sustitución dentro de ὁμοίως la duplicaría.
   const gr=previo.texto(t.id,'gr'),breve=t.inicioGr.slice(1);
   if(gr.startsWith(breve)&&!x.textRaw.includes(t.inicioGr)){
    ok(x.textRaw.split(breve).length===2,'Lectura griega ambigua en §44');
    x.textRaw=x.textRaw.replace(breve,t.inicioGr);
   }else ok(gr.startsWith(t.inicioGr)||x.textRaw.includes(t.inicioGr+'· οὐδεὶς γὰρ τὴν εὐδαιμονίαν'),'Revisar ὁμοίως en §44');
   u.gr_ancla.inicio=t.inicioGr;
  }
  if(t.finGr)u.gr_ancla.fin=t.finGr;
  for(const k of ['inicio','fin'])if(t[k])u.es_ancla[k]=t[k];
  if(!editables.includes(t.id))continue;
  if(t.intro){
   u.intro=t.intro;if(t.titulo)u.titulo=t.titulo;
   const at=raw.red.atributos.find(a=>a.id===sub(t.id)),props={intro:u.intro,titulo:u.titulo};
   if(at)Object.assign(at.props,props);else raw.red.atributos.push({id:sub(t.id),props});
  }
  filas.push({id:t.id,ancla:JSON.stringify(u.es_ancla),griega:JSON.stringify(u.gr_ancla),intro:u.intro,titulo:u.titulo});
 }
 const consulta=raw.red.nodos.find(n=>n.id==='oc.amistad.pregunta');
 ok(consulta?.props.forma==='τιμίων','Falta la alternativa de M2.3j');
 consulta.props.glosa='¿Digna de elogio o digna de honor?';
 for(const [k,descripcion] of [
  ['time','En §§8 y 10 se considera el honor que se busca o se recibe. En §§18 y 23 se pregunta en vista de qué se elige. En §38 aparecen los honores póstumos.'],
  ['timios','Digno de honor. El superlativo califica las actividades de §39 según nuestra lectura. En §§44–45 se examina la dignidad de la felicidad y en §47 se compara la política con la medicina.']
 ])raw.red.nodos.find(n=>n.id==='lex.grc.'+k).props.descripcion=descripcion;
 const notas=actualizarNotas(par),altas=documentarPasajes(ev);
 const l=validarLectura(x,mod);
 for(const id of Object.keys(l.SUB)){
  const t=ajustes.find(v=>v.id===id),es=previo.texto(id,'es'),gr=previo.texto(id,'gr');
  const grNuevo=l.texto(id,'gr');
  if(t?.finGr)ok(grNuevo.startsWith(gr)&&grNuevo.endsWith('μακαρίζομεν'),'Revisar el final del elogio a los dioses');
  else if(t?.inicioGr)ok(grNuevo===gr||grNuevo==='ὁ'+gr,'Revisar el comienzo de 1101b25-27');
  else ok(grNuevo===gr,'Límites griegos alterados '+id);
  ok(l.texto(id,'es')===(t?.antes?es.replace(t.antes,t.despues):es),'Límites castellanos alterados '+id);
 }
 const usos=manifestar(raw,ma);
 const candidatos=documentar(usos,ev,x.tags.unidades).catalogo.nucleos;
 ampliar(raw,notas,referencias(candidatos));
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 return {x,ev,altas,destino:{documentos:[raw,x.textRaw,x.tags.parrafos].map(t=>JSON.stringify(t)),filas}};
}
