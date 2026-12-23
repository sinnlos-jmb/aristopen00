import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';

export const PRE='0921d93129bbc66312715c8e62549828356140500a5c38a8cc720e295f20f450';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const docs=['labo.edicion.EN.I.7.27.v1','texto.EN_libro1_v8','tags.parrafos'];
export const editables=ed.cambios.filter(c=>c.intro||c.inicio);
export const eje='Formación humana',razon='sentido:estatico:logos:razon',sint=ed.terminos[0].id;
export const oc=id=>'oc.logos.'+id;
export const rel=a=>a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A';
// Diferencias respecto de M2.3h validadas por proyección del grafo.
export const total={
 nodos:2584+22,
 aristas:6911+91
};
function ampliar(raw,cat){
 const {nodos,aristas,atributos}=raw.red;
 function nodo(id,tipo,props){
  ok(!nodos.some(v=>v.id===id),'Nodo repetido '+id);
  nodos.push({id,tipo,props:{id,...props,idioma:'grc',voz:'nuestra'}});
 }
 function unir(de,a,rel,props={}){
  ok(!aristas.some(v=>v.de===de&&v.a===a&&v.rel===rel),'Enlace repetido '+de+' / '+a);
  aristas.push({de,a,rel,props:{voz:'nuestra',...props}});
 }
 const n12='nucleo:n12',n16='nucleo:n16';
 ok(cat.transiciones.filter(t=>t.de==='n12'&&t.a==='n16').length===1,'Revisar transición n12 a n16');
 for(const c of editables)if(c.intro)atributos.push({id:'subunidad:'+c.id,props:{intro:c.intro}});
 for(const m of ed.modos){
  const k='manifestacion:n12:'+m.m;
  const a=cat.nucleos.find(n=>n.id==='n12').manifestaciones.find(v=>v.id===m.m);
  ok(a.sentido==='razon'&&a.ancla===m.i7&&cat.nucleos.find(n=>n.id==='n16').evidencias[9].gr_ancla.includes(m.i13),'Revisar paralelo '+k);
  atributos.push({id:k,props:{modalidad:m.id,orden_I7:m.orden7,orden_I13:m.orden13}});
  unir(k,'evidencia:n16:9','REMITE_A',{rol:m.titulo,ancla:m.i13,estado:'propuesto'});
 }
 for(const t of ed.terminos){
  const lex=!!t.categoria;
  nodo(t.id,lex?'Lexema':'Sintagma',{titulo:t.titulo,alias:t.alias,glosa:t.glosa,descripcion:t.descr,ambito:t.n,
   ...(lex?{lema:t.titulo,categoria:t.categoria}:{texto:t.titulo,tipo:t===ed.terminos[1]?'adjetival':'verbal'})});
  unir('nucleo:'+t.n,t.id,lex?'USA_LEXEMA':'REMITE_A');
  if(!lex)unir(t.id,'lex.grc.logos','USA_LEXEMA');
  if(t.id!==sint)unir(sint,t.id,'REMITE_A');
 }
 unir(n16,sint,'REMITE_A');
 for(const o of ed.ocurrencias){
  const [n,i]=o.e.split(':'),v=cat.nucleos.find(k=>k.id===n).evidencias[i],t=ed.terminos[o.t],k=oc(o.id);
  ok(v.gr_ancla.normalize('NFC').split(o.forma.normalize('NFC')).length===2,'Forma ausente o ambigua en '+k);
  nodo(k,'Ocurrencia',{forma:o.forma,titulo:o.forma,contexto:v.gr_ancla,glosa:o.uso,ambito:n,
   subunidad:v.subunidad,parrafo:v.parrafo_local,estado:o.abierta?'en estudio':'lectura',
   ...(t.categoria?{lexemaId:t.id}:{sintagmaId:t.id})});
  if(t.categoria)unir(k,t.id,'TIENE_LEXEMA');else unir(t.id,k,'CONTIENE_OCURRENCIA');
  unir(k,'subunidad:'+v.subunidad,'LOCALIZADO_EN');
  unir(k,'evidencia:'+o.e,'FUNDAMENTADO_EN');
  if(o.m)unir(k,'manifestacion:'+o.m,'REUTILIZA_MANIFESTACION');
  if(o.t===0&&!o.abierta)unir(k,razon,'TIENE_SENTIDO');
 }
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!raw.catalogo.horizontes_abiertos.some(s=>s.id===h.id),'Pregunta repetida '+h.id);
  raw.catalogo.horizontes_abiertos.push({...h,estado:'pendiente',tipo:'investigacion',voz:'nuestra',eje_candidato:eje});
  for(const a of vinculos)unir('horizonte:'+h.id,a,rel(a),{estado:'propuesto'});
 }
}
export function proyectar(base,bruto,evidencias,usos,mod){
 const [x,raw,ev,ma]=structuredClone([base,bruto,evidencias,usos]);
 const l=lector(x,mod),altas=[],enlaces=[],nucleo_id='n16',filas=[];
 const antes=base.m1.catalogo.nucleos.find(n=>n.id===nucleo_id);
 ok(antes.evidencias.length===7&&ev.vinculos.filter(v=>v.nucleo_id===nucleo_id).length===7,'Revisar las siete evidencias anteriores de n16');
 ok(antes.evidencias[0].gr_ancla.includes('πειθαρχικόν')&&antes.evidencias[2].subunidad==='1102b33-1103a1','Revisar M2.2b');
 const norm=t=>mod.normalizeWithOffsets(t).value;
 for(const c of ed.cambios){
  const u=l.SUB[c.id],p=l.lib.passages[c.id],pasaje=l.texto(c.id,'es');
  ok(['gr','es'].every(k=>p[k].length===1&&p[k][0].paragraph===c.p),'Localización incorrecta '+c.id);
  // El lector excluye la puntuación exterior del rango de lectura.
  const i=x.textRaw.indexOf(pasaje),fin=i+pasaje.length;
  const cierre=x.textRaw.slice(fin).match(/^[).]*/)[0],old=pasaje+cierre;
  ok(i>=0&&x.textRaw.split(pasaje).length===2&&old.endsWith('.')&&old!==c.es,'Revisar límites de '+c.id);
  x.textRaw=x.textRaw.replace(old,()=>c.es);
  if(c.inicio)u.es_ancla={...u.es_ancla,inicio:c.inicio,fin:c.fin};
  if(c.intro)u.intro=c.intro;
  if(c.inicio||c.intro)filas.push({id:c.id,ancla:JSON.stringify(u.es_ancla),...(c.intro?{intro:c.intro}:{})});
 }
 const nota26=x.tags.parrafos.find(t=>t.parrafo===26)?.notas?.find(r=>r.bekker==='1098a3-5'&&r.voz==='textual'&&r.t?.includes('lo que obedece a la razón y lo que la tiene y piensa'));
 if(nota26)nota26.t=nota26.t.replace('lo que obedece a la razón y lo que la tiene y piensa','lo que está dispuesto a obedecerla y lo que la posee y piensa');
 raw.catalogo.nucleos.find(n=>n.id==='n12').formulacion=ed.formulacion;
 for(const {p,...nota} of ed.notas){
  const par=x.tags.parrafos.find(t=>t.parrafo===p);
  ok(par,'Falta el párrafo '+p);
  par.notas??=[];
  ok(!par.notas.some(t=>t.t===nota.t),'Nota repetida de §'+p);
  par.notas.push(nota);
 }
 for(const [i,subunidad_id] of ed.evidencias.entries()){
  const id='ev00'+(71+i),gr_ancla=l.texto(subunidad_id,'gr');
  ok(!ev.evidencias.some(e=>e.id===id||norm(e.gr_ancla)===norm(gr_ancla)),'Evidencia repetida '+id);
  altas.push({id,obra:'EN',libro:1,subunidad_id,parrafo_local:51,gr_ancla,es_ancla:null});
  enlaces.push({nucleo_id,evidencia_id:id,orden:7+i});
 }
 ev.evidencias.push(...altas);ev.vinculos.push(...enlaces);
 ev.vinculos.sort((a,b)=>a.nucleo_id.localeCompare(b.nucleo_id)||a.orden-b.orden);
 const ob=ma.manifestaciones.filter(m=>m.nucleo_id==='n12'&&m.clave_local==='obediencia');
 ok(ob.length===1&&ob[0].sentido_clave==='razon','Revisar la manifestación de n12');
 ob[0].determinacion=ed.determinacion;
 const reconstruir=()=>documentar(manifestar(raw,ma),ev,x.tags.unidades);
 const proy=reconstruir();
 ampliar(raw,proy.catalogo);
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);raw.baseEditada=sha({...x,m1:undefined});
 x.m1=reconstruir();
 const prev=structuredClone(base.m1.catalogo.nucleos);
 prev.find(n=>n.id==='n12').formulacion=ed.formulacion;
 prev.find(n=>n.id==='n12').manifestaciones.find(m=>m.id==='obediencia').determinacion=ed.determinacion;
 prev.find(n=>n.id===nucleo_id).evidencias.push(...altas.map(e=>({obra:'EN',libro:1,unidad:'alma_virtudes',subunidad:e.subunidad_id,parrafo_local:51,gr_ancla:e.gr_ancla})));
 ok(sha(prev)===sha(x.m1.catalogo.nucleos),'Se modificó otra evidencia o manifestación');
 const actual=lector(x,mod);
 for(const id of Object.keys(l.SUB)){
  ok(l.texto(id,'gr')===actual.texto(id,'gr'),'Griego alterado '+id);
  const c=ed.cambios.find(c=>c.id===id),es=actual.texto(id,'es');
  ok(c?norm(es)===norm(c.es):es===l.texto(id,'es'),'Desajuste castellano '+id);
 }
 const destino={documentos:[raw,x.textRaw,x.tags.parrafos].map(v=>JSON.stringify(v)),filas,determinacion:ed.determinacion};
 return {x,ev,ma,altas,enlaces,destino};
}
