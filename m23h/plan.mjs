import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';

export const PRE='3b878e1e3f25e35dd2e272b862e254f56080a590b848100d03d7e20fccdbb8aa';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const docs=['labo.edicion.EN.I.7.27.v1','texto.EN_libro1_v8','tags.parrafos'];
export const sub='1101a16-19',sint='sint.grc.kata_logon',eje='Felicidad y tiempo';
export const razon='sentido:estatico:logos:razon',candidato='propuesta:'+ed.candidato.concepto+':'+ed.candidato.id;
export const oc=id=>'oc.n09.'+id;
export const rel=a=>a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A';
export const total={nodos:2571+2+2+1+1+4+3,aristas:6855+6+2+1+3+2+12+1+2+4+ed.interrogantes.reduce((n,h)=>n+h.vinculos.length,0)};
function cita(gr,ancla,mod){
 const {value,offsets}=mod.normalizeWithOffsets(gr);
 const clave=mod.normalizeWithOffsets(ancla).value,i=value.indexOf(clave);
 ok(clave&&i>=0&&value.indexOf(clave,i+1)<0,'Cita ausente o ambigua · '+ancla);
 let j=offsets[i+clave.length-1]+1;
 while(j<gr.length&&/\p{M}/u.test(gr[j]))j++;
 return gr.slice(offsets[i],j);
}
function ampliar(raw,l,mod){
 const {nodos,aristas,atributos}=raw.red,cat=raw.catalogo;
 function nodo(id,tipo,props){
  ok(!nodos.some(v=>v.id===id),'Nodo repetido '+id);
  nodos.push({id,tipo,props:{id,...props,ambito:'n09'}});
 }
 function unir(de,a,rel,props={}){
  ok(!aristas.some(v=>v.de===de&&v.a===a&&v.rel===rel),'Enlace repetido '+de+' / '+a);
  aristas.push({de,a,rel,props:{voz:'nuestra',...props}});
 }
 ok(cat.transiciones.filter(t=>t.de==='n08'&&t.a==='n09').length===1,'Revisar transición n08 a n09');
 ok(!cat.propuestas_sentidos.some(s=>s.concepto===ed.candidato.concepto&&s.id===ed.candidato.id),'Ya existe la propuesta');
 cat.propuestas_sentidos.push(structuredClone(ed.candidato));
 atributos.push({id:'subunidad:'+sub,props:{intro:ed.intro41}});
 nodo(sint,'Sintagma',{titulo:ed.sintagma,texto:ed.sintagma,tipo:'preposicional',idioma:'grc',operador:'κατά'});
 unir(sint,'lex.grc.logos','USA_LEXEMA',{forma:'λόγον'});
 unir('nucleo:n09',sint,'REMITE_A');
 for(const {id,ancla,evidencia,...o} of ed.ocurrencias){
  const k=oc(id),gr=l.texto(o.subunidad,'gr'),p=l.lib.passages[o.subunidad];
  ok(['es','gr'].every(t=>p[t].length===1&&p[t][0].paragraph===o.parrafo),'Localización incorrecta '+k);
  const contexto=cita(gr,ancla,mod);
  ok(contexto.normalize('NFC').includes(ed.sintagma),'Revisar forma griega de '+k);
  nodo(k,'Ocurrencia',{...o,forma:ed.sintagma,titulo:ed.sintagma,contexto,sintagmaId:sint,idioma:'grc',voz:'nuestra',estado:evidencia==null?'lectura':'propuesto'});
  unir(sint,k,'CONTIENE_OCURRENCIA');unir(k,'subunidad:'+o.subunidad,'LOCALIZADO_EN');
  if(evidencia==null)unir(k,razon,'TIENE_SENTIDO');
  else{
   unir(k,candidato,'REMITE_A',{estado:'propuesto'});
   unir(k,'evidencia:n09:'+evidencia,'FUNDAMENTADO_EN');
  }
  if(id==='actividad')unir(k,'manifestacion:n02:razon','REUTILIZA_MANIFESTACION');
 }
 for(const i of [5,6]){
  const v='evidencia:n09:'+i;
  atributos.push({id:v,props:{perspectiva:i===5?'retrospectiva':'prospectiva'}});
  for(const a of ['1100a5-8','1100a8-9'])unir(v,'subunidad:'+a,'REMITE_A',{rol:'contraste con el final de Príamo',estado:'propuesto'});
 }
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!cat.horizontes_abiertos.some(s=>s.id===h.id),'Pregunta repetida '+h.id);
  cat.horizontes_abiertos.push({...h,desde:'n09',estado:'pendiente',tipo:'investigacion',voz:'nuestra',eje_candidato:eje,estado_eje:'en construcción'});
  for(const a of vinculos)unir('horizonte:'+h.id,a,rel(a),{estado:'propuesto'});
 }
}
export function proyectar(base,bruto,evidencias,ma,mod){
 const [x,raw,ev]=structuredClone([base,bruto,evidencias]);
 const l=lector(x,mod),u=l.SUB[sub],altas=[],enlaces=[],nucleo_id='n09';
 const antes=base.m1.catalogo.nucleos.find(n=>n.id===nucleo_id);
 ok(antes.evidencias.length===5&&ev.vinculos.filter(v=>v.nucleo_id===nucleo_id).length===5,'Revisar las cinco evidencias de n09');
 ok(u.es_ancla.inicio==='¿O hay que añadir además','Inicio inesperado de §41');
 const norm=t=>mod.normalizeWithOffsets(t).value;
 for(const [i,c] of ed.cambios.entries()){
  ok(x.textRaw.split(c.antes).length===2&&norm(l.texto(c.id,'es')).includes(norm(c.antes)),'Revisar el castellano de §'+c.parrafo);
  x.textRaw=x.textRaw.replace(c.antes,()=>c.despues);
  const par=x.tags.parrafos.find(t=>t.parrafo===c.parrafo);
  ok(Array.isArray(par?.notas)&&!par.notas.some(t=>t.t===c.nota),'Revisar las notas de §'+c.parrafo);
  par.notas.push({voz:'traduccion',bekker:c.id,t:c.nota});
  const id=['ev0069','ev0070'][i],gr_ancla=cita(l.texto(c.id,'gr'),c.cita,mod);
  ok(id&&!ev.evidencias.some(e=>e.id===id||norm(e.gr_ancla)===norm(gr_ancla)),'Evidencia repetida '+id);
  altas.push({id,obra:'EN',libro:1,subunidad_id:c.id,parrafo_local:c.parrafo,gr_ancla,es_ancla:null});
  enlaces.push({nucleo_id,evidencia_id:id,orden:5+i});
 }
 u.es_ancla.inicio=ed.inicio41;u.intro=ed.intro41;
 ev.evidencias.push(...altas);ev.vinculos.push(...enlaces);
 ev.vinculos.sort((a,b)=>a.nucleo_id.localeCompare(b.nucleo_id)||a.orden-b.orden);
 ampliar(raw,l,mod);
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 const prev=structuredClone(base.m1.catalogo.nucleos);
 prev.find(n=>n.id===nucleo_id).evidencias.push(...altas.map(e=>({obra:'EN',libro:1,unidad:'solon',subunidad:e.subunidad_id,parrafo_local:e.parrafo_local,gr_ancla:e.gr_ancla})));
 ok(sha(prev)===sha(x.m1.catalogo.nucleos),'Se modificó otra evidencia o manifestación');
 const actual=lector(x,mod);
 for(const id of Object.keys(l.SUB)){
  ok(l.texto(id,'gr')===actual.texto(id,'gr'),'Griego alterado '+id);
  const c=ed.cambios.find(c=>c.id===id),es=l.texto(id,'es');
  ok(actual.texto(id,'es')===(c?es.replace(c.antes.replace(/^¿/,''),c.despues.replace(/^¿/,'')):es),'Desajuste castellano '+id);
 }
 const destino={documentos:[raw,x.textRaw,x.tags.parrafos].map(v=>JSON.stringify(v)),ancla:JSON.stringify(u.es_ancla),intro:u.intro};
 return {x,ev,altas,enlaces,destino};
}
