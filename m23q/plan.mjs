import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';
import {docs,rel} from '../m23i/plan.mjs';
export {docs,rel};
export const PRE='30b79fb2f4c347af3fa56af8bcf50e0f2eda088d1423cd63034ad429c7a11537';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const editables=ed.cambios.filter(t=>t.intro||t.inicio||t.fin).map(t=>t.id);
const ambito='disposicion_habituacion',oc=k=>'oc.formacion.'+k,sub=s=>'subunidad:'+s;
const sentido=(k,c,s)=>[oc(k),'sentido:estatico:'+c+':'+s,'TIENE_SENTIDO'];
const par=(a,b)=>[oc(a),oc(b),'SE_COMPARA_CON'];
export const conexiones=[
 ...ed.ocurrencias.flatMap(o=>[[o.id,o.lexemaId,'TIENE_LEXEMA'],[o.id,sub(o.s),'LOCALIZADO_EN'],
  ...(o.concepto?[[o.id,'concepto:estatico:'+o.concepto,'REMITE_A']]:[])]),
 ...['joven','caracter'].map(k=>sentido(k,'ethos_charakter','caracter')),
 sentido('habitos','ethos','habito'),sentido('habituacion','ethos','habituacion'),sentido('adquiere','ethos','habituacion'),
 ...['disposicion','durmiente','sabio','elogio'].map(k=>sentido(k,'hexis','disposicion')),
 ...Object.entries({oyente:['habitos'],principios:['habituacion'],posesion:['posesion','uso'],disposicion:['disposicion','actividad'],elogio:['sabio']})
  .flatMap(([s,ids])=>ids.map(k=>['sint.formacion.'+s,oc(k),'CONTIENE_OCURRENCIA'])),
 ...['posesion','uso'].map(k=>[oc(k),'evidencia:n05:1','FUNDAMENTADO_EN']),
 [oc('durmiente'),'evidencia:n05:2','FUNDAMENTADO_EN'],[oc('eticas'),'evidencia:n07:0','FUNDAMENTADO_EN'],
 [oc('elogio'),'evidencia:n07:1','FUNDAMENTADO_EN'],
 ...Object.entries({durmiente:'n05:disposicion',elogio:'n07:disposicion',eticas:'n07:etica'}).map(([k,m])=>[oc(k),'manifestacion:'+m,'REUTILIZA_MANIFESTACION']),
 par('joven','caracter'),par('habitos','caracter'),par('habitos','habituacion'),par('habituacion','adquiere'),
 par('habituacion','disposicion'),par('posesion','disposicion'),par('uso','actividad'),par('uso','bienes'),
 par('disposicion','durmiente'),par('durmiente','sabio'),par('eticas','ejemplos'),par('ejemplos','caracter'),par('sabio','elogio'),
 [oc('joven'),sub('1102b28-31'),'SE_COMPARA_CON'],[oc('inactivo'),sub('1095b30-1096a3'),'SE_COMPARA_CON'],
 [oc('inactivo'),'oc.ergon.libro1.19','SE_COMPARA_CON'],[oc('inactivo'),'lex.grc.ergon','SE_COMPARA_CON'],
 [oc('sabio'),'nucleo:n14','REMITE_A'],[oc('elogio'),sub('1101b12-18'),'SE_COMPARA_CON'],[oc('elogio'),sub('1101b31-34'),'SE_COMPARA_CON'],
 ['sint.formacion.posesion','sint.formacion.disposicion','SE_COMPARA_CON']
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
export const incrementoNodos=ed.terminos.length+ed.ocurrencias.length+ed.evidencias.length+ed.notas.length+ed.interrogantes.length;
export function validarLectura(x,mod){
 const l=lector(x,mod),norm=t=>mod.normalizeWithOffsets(t.replace(/\[\d+\]/g,'')).value;
 for(const o of ed.ocurrencias){
  const pas=l.lib.passages[o.s],gr=l.texto(o.s,'gr');
  ok(['es','gr'].every(k=>pas[k].length===1&&pas[k][0].paragraph===o.p),'Localización de '+o.id);
  ok(o.contexto.includes(o.forma)&&norm(gr).split(norm(o.contexto)).length===2,'Revisar forma o contexto '+o.id+' en '+o.s);
  ok(l.texto(o.s,'es').includes(o.glosa),'Revisar glosa de '+o.id+' · '+o.glosa);
 }
 const inventario=[];
 for(const p of l.book.chapters.flatMap(c=>c.paragraphs)){
  for(const t of p.gr.normalize('NFC').match(/\p{L}[\p{L}\p{M}]*/gu)||[]){
   if(/^(εξις|εξιν|εξεως|εξει|εξεις|εξεων|εξεσιν?|[εη]θο(ς|υς)|[εη]θε(ι|σιν?)|[εη]θη|[εη]θων|εθισμ.*|εθιστ.*|ηθικ.*)$/.test(t.normalize('NFD').replace(/\p{M}/gu,'')))inventario.push([p.number,t]);
  }
 }
 const esperadas=ed.ocurrencias.filter(o=>/\.(hexis|ethos|ethos_charakter|ethismos|ethistos|ethikos)$/.test(o.lexemaId)).map(o=>[o.p,o.forma]);
 ok(sha(inventario)===sha(esperadas),'Revisar inventario '+JSON.stringify(inventario));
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
  const id='ev'+String(76+j).padStart(4,'0');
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
 for(const n of par(9).notas||[]){
  if(n.bekker!=='1095b4-8')continue;
  if(n.voz==='textual')n.t=n.t.replace('bien criado en los hábitos','bien formado en sus hábitos');
  if(n.voz==='nuestra'&&n.t.includes('bien criado'))n.t='Quien ha sido bien formado puede reconocer, por ejemplo, que una acción es justa, aunque aún no sepa decir por qué. ¿Se adquiere ese discernimiento por la habituación de que se habla en I.7 (1098b3–4)? En I.3 se consideraba también la experiencia del oyente.';
  if(n.voz==='traduccion'&&n.t.includes('ἦχθαι καλῶς'))n.t='Traducimos ἀκουσόμενον ἱκανῶς por «escuchar adecuadamente», ἦχθαι καλῶς por «haber sido bien formado» y τὸ ὅτι por «el hecho». La expresión «no hará falta además» (οὐδὲν προσδεήσει) deja abierta la importancia de conocer el porqué más adelante.';
 }
 for(const n of par(29).notas||[])if(n.bekker==='1098b3-7'&&n.t.startsWith('ἐθισμῷ')){
  if(n.voz==='nuestra')n.t='¿Podría la referencia a cierta habituación (ἐθισμῷ τινί) aclarar cómo reconoce principios el oyente bien formado de I.4 (1095b4–8)?';
  if(n.voz==='traduccion')n.t='«Cierta habituación» recoge el indefinido τινί y distingue el proceso de acostumbrarse (ἐθισμός) de la disposición (ἕξις).';
 }
 return ed.notas.map(([p,bekker,voz,t,i])=>{
  const ns=par(p).notas??=[];
  ok(!ns.some(n=>n.t===t),'Nota ya presente en §'+p);
  const k='nota:parrafo:'+p+':'+ns.length;ns.push({voz,bekker,t});return [k,i];
 });
}
export function proyectar(base,bruto,e,ma,mod){
 const [x,raw,ev]=structuredClone([base,bruto,e]),previo=lector(x,mod);
 const par=p=>x.tags.parrafos.find(v=>v.parrafo===p),filas=[],tags=[];
 for(const t of ed.cambios){
  const u=previo.SUB[t.id],texto=previo.texto(t.id,'es');
  ok(texto.includes(t.antes)&&x.textRaw.split(t.antes).length===2,'Revisar castellano de §'+t.p+' · '+t.id);
  x.textRaw=x.textRaw.replace(t.antes,t.despues);
  for(const k of ['inicio','fin'])if(t[k])u.es_ancla[k]=t[k];
  if(!editables.includes(t.id))continue;
  u.intro=t.intro; if(t.titulo)u.titulo=t.titulo;
  const at=raw.red.atributos.find(a=>a.id===sub(t.id)),props={intro:u.intro,titulo:u.titulo};
  if(at)Object.assign(at.props,props);else raw.red.atributos.push({id:sub(t.id),props});
  filas.push({id:t.id,ancla:JSON.stringify(u.es_ancla),intro:u.intro,titulo:u.titulo});
 }
 const todos=xs=>xs.flatMap(v=>[v,...todos(v.hijos||[])]);
 const concepto=todos(x.estatico.raices).find(v=>v.id==='hexis');
 ok(concepto?.def&&concepto.def!==ed.definicion,'Revisar la definición de ἕξις');
 concepto.def=ed.definicion;
 const ult=previo.SUB['1103a7-10'].conceptos_clave,orden=ult.indexOf('ethos');
 ok(orden>=0&&!ult.includes('ethos_charakter'),'Revisar etiqueta de §52');
 tags.push({id:'1103a7-10',orden,antes:'ethos',despues:'ethos_charakter'});
 ult[orden]='ethos_charakter';
 const lista=par(52).conceptos;
 const habito=lista.find(t=>t.c==='ethos'),hexis=lista.find(t=>t.c==='hexis');
 ok(habito&&hexis&&!lista.some(t=>t.c==='ethos_charakter'),'Revisar conceptos de §52');
 const delta=Number(!habito.s)+Number(!hexis.s);
 habito.c='ethos_charakter';habito.s='caracter';hexis.s='disposicion';
 // La relación temática de tenencia del §32 se explicita en κτήσει.
 const tenencia=par(32).conceptos.find(t=>t.c==='hexis'&&t.s==='posesion');
 if(tenencia)tenencia.via='κτήσει · primera alternativa de §32';
 const notas=actualizarNotas(par),altas=documentarPasajes(ev);
 const l=validarLectura(x,mod);
 for(const id of Object.keys(l.SUB)){
  const t=ed.cambios.find(v=>v.id===id),es=previo.texto(id,'es');
  ok(l.texto(id,'gr')===previo.texto(id,'gr')&&l.texto(id,'es')===(t?es.replace(t.antes,t.despues):es),'Límites alterados '+id);
 }
 const usos=manifestar(raw,ma);
 const candidatos=documentar(usos,ev,x.tags.unidades).catalogo.nucleos;
 ampliar(raw,notas,referencias(candidatos));
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 return {x,ev,tags,delta,altas,destino:{documentos:[raw,x.textRaw,x.tags.parrafos].map(t=>JSON.stringify(t)),filas,def:concepto.def}};
}
