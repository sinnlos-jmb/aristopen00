import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';
import {docs as anteriores,rel} from '../m23i/plan.mjs';
export {rel};
export const docs=[...anteriores,'tags.claves'],eje='Caminos del argumento',puente='1097a22-24';

export const PRE='267fa2d0fe7b7cd2760ccaa0a66314f66515ea393897e46a300e9bd92b893481';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const editables=ed.cambios.map(c=>c.id),ambito='caminos_argumento';
export const oc=k=>'oc.camino.'+k;
export const term=t=>typeof t==='number'?ed.terminos[t].id:t;
export const total={nodos:2678,aristas:7240};
export const conexiones=[
 [oc('arte'),oc('casa'),'REMITE_A','Fin del arte de construir'],
 [oc('arte'),'subunidad:1094a6-9','REMITE_A','Comparar los fines de las artes'],
 [oc('arte'),'subunidad:1094a9-16','REMITE_A','Contraste con las artes arquitectónicas'],
 [oc('arte'),'subunidad:1094a26-b3','REMITE_A','Contraste con la política'],
 [oc('casa'),'subunidad:1094a3-6','REMITE_A','La obra como fin'],
 [oc('paso'),oc('logos'),'REMITE_A','Concordancia del participio'],
 [oc('logos'),'sentido:estatico:logos:argumento','TIENE_SENTIDO','Argumento'],
 [oc('llegada'),oc('logos'),'SUJETO','Sujeto de ἀφῖκται'],
 [oc('llegada'),oc('paso'),'REMITE_A','Recorrido'],
 [oc('llegada'),'subunidad:1094a18-22','REMITE_A','Comparar con I.2'],
 [oc('llegada'),'subunidad:'+puente,'REMITE_A','Condicional de I.7'],
 [oc('llegada'),'nucleo:n13','REMITE_A','Pregunta por el método'],
 [oc('logos'),'subunidad:1095a30-b4','REMITE_A','Direcciones del razonamiento']
];
function ampliar(raw,l,mod){
 const {nodos,aristas,atributos}=raw.red,cat=raw.catalogo;
 function nodo(id,tipo,props){
  ok(!nodos.some(v=>v.id===id),'Nodo repetido '+id);
  nodos.push({id,tipo,props:{id,idioma:'grc',...props,ambito,voz:'nuestra'}});
 }
 function unir(de,a,rel,props={}){
  ok(!aristas.some(v=>v.de===de&&v.a===a&&v.rel===rel),'Enlace repetido '+de+' / '+a);
  aristas.push({de,a,rel,props:{voz:'nuestra',...props}});
 }
 for(const {id,intro} of ed.cambios)atributos.push({id:'subunidad:'+id,props:{intro}});
 for(const {id,...t} of ed.terminos){
  if(t.categoria)ok(!nodos.some(v=>v.tipo==='Lexema'&&v.props.lema===t.titulo),'Revisar lema existente '+t.titulo);
  nodo(id,t.categoria?'Lexema':'Sintagma',{...t,...(t.categoria?{lema:t.titulo}:{texto:t.titulo,tipo:'sintagma verbal'})});
 }
 for(const o of ed.ocurrencias){
  const k=oc(o.id),gr=l.texto(o.s,'gr'),p=l.lib.passages[o.s],t=term(o.t);
  ok(['es','gr'].every(lang=>p[lang].length===1&&p[lang][0].paragraph===o.p),'Localización incorrecta '+k);
  const normal=s=>mod.normalizeWithOffsets(s).value;
  ok(normal(gr).split(normal(o.contexto)).length===2&&o.contexto.includes(o.forma),'Cita ausente o ambigua '+k);
  const {offsets,value}=mod.normalizeWithOffsets(gr),needle=normal(o.contexto),i=value.indexOf(needle);
  let fin=offsets[i+needle.length-1]+1;
  while(fin<gr.length&&/\p{M}/u.test(gr[fin]))fin++;
  const contexto=gr.slice(offsets[i],fin);
  ok(contexto.normalize('NFC').includes(o.forma),'Revisar la forma de '+k);
  nodo(k,'Ocurrencia',{titulo:o.forma,forma:o.forma,contexto,glosa:o.glosa,analisis:o.analisis,subunidad:o.s,parrafo:o.p,estado:'lectura',...(o.id==='logos'?{sentido:'argumento'}:{}),
    ...(o.t?{lexemaId:t}:{sintagmaId:t})});
  if(o.t)unir(k,t,'TIENE_LEXEMA');else unir(t,k,'CONTIENE_OCURRENCIA');
  unir(k,'subunidad:'+o.s,'LOCALIZADO_EN');
 }
 unir('horizonte:h_mismo_punto',l.nota,'REMITE_A',{rol:'Nota de lectura'});
 for(const [de,a,r,rol] of conexiones)unir(de,a,r,{rol});
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!cat.horizontes_abiertos.some(v=>v.id===h.id),'Pregunta repetida '+h.id);
  cat.horizontes_abiertos.push({...h,ambito,estado:'pendiente',tipo:'investigacion',voz:'nuestra',eje_candidato:eje});
  for(const a of vinculos)unir('horizonte:'+h.id,a,rel(a),{estado:'propuesto'});
 }
}

export function proyectar(base,bruto,ev,ma,mod){
 const [x,raw]=structuredClone([base,bruto]),l=lector(x,mod),filas=[];
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const par=x.tags.parrafos.find(t=>t.parrafo===22),notas=par?.notas??[];
 ok(par?.conceptos.some(c=>c.c==='pros_hen'&&c.implicito===true&&c.recurso==='paralelo'),'Revisar paralelo implícito de πρὸς ἕν');
 const local=l.SUB[puente].claves,global=x.tags.claves;
 for(const [lista,campo,texto] of [[local,'k',ed.local],[global,'id',ed.clave]]){
  const v=lista.filter(o=>o[campo]==='pros_hen');
  ok(v.length===1&&v[0].voz==='nuestra','Revisar clave πρὸς ἕν');
  v[0].t=texto;
 }
 for(const c of ed.cambios){
  const u=l.SUB[c.id];
  ok(x.textRaw.split(c.antes).length===2&&norm(l.texto(c.id,'es'))===norm(c.antes),'Revisar traducción de '+c.id);
  x.textRaw=x.textRaw.replace(c.antes,()=>c.es);
  u.es_ancla={...u.es_ancla,inicio:c.inicio,fin:c.fin};
  u.intro=c.intro;
  filas.push({id:c.id,ancla:JSON.stringify(u.es_ancla),intro:u.intro});
 }
 function nota(voz,bekker,t){
  const n=notas.filter(o=>o.voz===voz&&o.bekker===bekker);
  ok(n.length===1,'Revisar nota de '+voz+' en '+bekker);
  n[0].t=t;
 }
 const [a,c]=editables;
 nota('traduccion',c,ed.traduccion);
 nota('textual',c,ed.textual);
 ok(!notas.some(n=>n.voz==='traduccion'&&n.bekker===a),'Revisar nota de construcción');
 notas.push({voz:'traduccion',bekker:a,t:ed.construccion});
 l.nota='nota:parrafo:22:'+notas.length;
 notas.push({voz:'nuestra',bekker:c,t:ed.nota});
 ampliar(raw,l,mod);
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);
 raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 ok(sha(base.m1.catalogo.nucleos)===sha(x.m1.catalogo.nucleos),'Se alteraron núcleos o evidencias');
 const actual=lector(x,mod);
 for(const id of Object.keys(l.SUB)){
  ok(l.texto(id,'gr')===actual.texto(id,'gr'),'Griego alterado '+id);
  const c=ed.cambios.find(o=>o.id===id),es=actual.texto(id,'es');
  ok(c?norm(c.es)===norm(es):l.texto(id,'es')===es,'Revisar límites del castellano '+id);
 }
 ok(x.textRaw.includes('Dejemos, pues, estas cuestiones.'),'Revisar §12');
 return {x,destino:{documentos:[raw,x.textRaw,x.tags.parrafos,global].map(v=>JSON.stringify(v)),filas,clave:JSON.stringify(local)}};
}
