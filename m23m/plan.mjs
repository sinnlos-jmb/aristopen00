import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';
import {docs as anteriores,rel} from '../m23i/plan.mjs';
export {rel};
export const docs=anteriores,eje='Caminos del argumento',puente='1097a34-b6';

export const PRE='16f90b738b072c7feb3fa40f1f05715e9a8830d0bb49bbf00fbf1c9180024a25';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const editables=ed.cambios.map(c=>c.id),ambito='eleccion_fines';
export const oc=k=>'oc.fines.'+k;
export const term=t=>typeof t==='number'?ed.terminos[t].id:t;
export const total={nodos:2701,aristas:7338};
export const evidencia='evidencia:n06:5';
export const conexiones=[
 [oc('ese_fin'),oc('fin'),'RETOMA','Antecedente de αὐτό'],
 [oc('fin'),oc('bienes'),'SE_COMPARA_CON','Segundo término de la comparación'],
 [oc('buscar'),oc('si_buscar'),'REMITE_A','Motivo de búsqueda'],
 [oc('fin'),oc('otro_fin'),'REMITE_A','Nunca por otra cosa'],
 [oc('bienes'),oc('si_bienes'),'REMITE_A','Por sí mismos'],
 [oc('bienes'),oc('ese_fin'),'REMITE_A','En vista de ese fin'],
 [oc('completo'),oc('si_fin'),'REMITE_A','Siempre por sí mismo'],
 [oc('completo'),oc('otro_def'),'REMITE_A','Nunca por otra cosa'],
 [oc('completo'),evidencia,'FUNDAMENTADO_EN','Definición'],
 [oc('si_fin'),evidencia,'FUNDAMENTADO_EN','Definición'],
 [oc('otro_def'),evidencia,'FUNDAMENTADO_EN','Definición'],
 [oc('completo'),'oc.n06.felicidad','REMITE_A','Del criterio a la elección de la felicidad'],
 [oc('si_bienes'),'oc.n06.por_si','REMITE_A','Elección por sí mismos'],
 [oc('ese_fin'),'oc.n06.por_felicidad','REMITE_A','Aplicación a la felicidad'],
 [oc('otro_felicidad'),'evidencia:n06:0','FUNDAMENTADO_EN','Elección de la felicidad'],
 [oc('otra_inversa'),oc('otro_felicidad'),'REMITE_A','Exclusión de la relación inversa'],
 [oc('otra_inversa'),'prop.n06.por_felicidad','REMITE_A','Comparar las dos direcciones'],
 [term(0),term(1),'REMITE_A','Buscar y elegir'],
 [term(1),'lex.gr.haireo','REMITE_A','Lo elegible y lo elegido'],
 [evidencia,'evidencia:n06:0','SE_APLICA_A','Felicidad'],
 [evidencia,'evidencia:n06:1','SE_APLICA_A','Bienes elegidos por sí mismos'],
 [evidencia,'evidencia:n06:2','SE_APLICA_A','Bienes elegidos por la felicidad']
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
  nodo(id,t.categoria?'Lexema':'Sintagma',{...t,...(t.categoria?{lema:t.titulo}:{texto:t.titulo,tipo:'sintagma preposicional'})});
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
  const esLexema=!!ed.terminos[o.t].categoria;
  nodo(k,'Ocurrencia',{titulo:o.forma,forma:o.forma,contexto,glosa:o.glosa,analisis:o.analisis,subunidad:o.s,parrafo:o.p,estado:'lectura',
    ...(esLexema?{lexemaId:t}:{sintagmaId:t})});
  if(esLexema)unir(k,t,'TIENE_LEXEMA');else unir(t,k,'CONTIENE_OCURRENCIA');
  unir(k,'subunidad:'+o.s,'LOCALIZADO_EN');
 }
 unir('horizonte:h_hacia_una_felicidad',l.nota,'REMITE_A',{rol:'Nota de lectura'});
 for(const [de,a,r,rol] of conexiones)unir(de,a,r,{rol});
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!cat.horizontes_abiertos.some(v=>v.id===h.id),'Pregunta repetida '+h.id);
  cat.horizontes_abiertos.push({...h,ambito,estado:'pendiente',tipo:'investigacion',voz:'nuestra',eje_candidato:eje});
  for(const a of vinculos)unir('horizonte:'+h.id,a,rel(a),{estado:'propuesto'});
 }
}

export function proyectar(base,bruto,ev,ma,mod){
 const [x,raw,evNuevo]=structuredClone([base,bruto,ev]),l=lector(x,mod),filas=[];
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const par=x.tags.parrafos.find(t=>t.parrafo===23),notas=par?.notas??[];
 ok(par?.conceptos.some(c=>c.c==='pros_hen'&&c.implicito===true&&c.recurso==='paralelo'),'Revisar paralelo implícito de πρὸς ἕν');
 const local=l.SUB[puente].claves;
 const usos=local.filter(v=>v.k==='pros_hen'&&v.voz==='nuestra');
 ok(usos.length===1,'Revisar la clave local de πρὸς ἕν');
 usos[0].t=ed.local;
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
 nota('traduccion',a,ed.traduccion);
 nota('textual',a,ed.textual);
 l.nota='nota:parrafo:23:'+notas.length;
 notas.push({voz:'nuestra',bekker:c,t:ed.nota});
 const id='ev0074',nucleo_id='n06',gr_ancla=ed.cita;
 ok(l.texto(a,'gr').normalize('NFC').split(gr_ancla).length===2,'Revisar la definición de lo completo sin más');
 ok(!evNuevo.evidencias.some(e=>e.id===id||norm(e.gr_ancla)===norm(gr_ancla)),'Evidencia repetida '+id);
 ok(evNuevo.vinculos.filter(v=>v.nucleo_id===nucleo_id).length===5,'Se esperaban cinco evidencias en n06');
 const altas=[{id,obra:'EN',libro:1,subunidad_id:a,parrafo_local:23,gr_ancla,es_ancla:null}];
 const enlaces=[{nucleo_id,evidencia_id:id,orden:5}];
 evNuevo.evidencias.push(...altas);
 evNuevo.vinculos.push(...enlaces);
 evNuevo.vinculos.sort((a,b)=>a.nucleo_id.localeCompare(b.nucleo_id)||a.orden-b.orden);
 ampliar(raw,l,mod);
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);
 raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),evNuevo,x.tags.unidades);
 const esperado=structuredClone(base.m1.catalogo.nucleos);
 esperado.find(n=>n.id===nucleo_id).evidencias.push({obra:'EN',libro:1,unidad:'forma_fin',subunidad:a,parrafo_local:23,gr_ancla});
 ok(sha(esperado)===sha(x.m1.catalogo.nucleos),'Se alteró otro elemento del catálogo');
 const actual=lector(x,mod);
 for(const id of Object.keys(l.SUB)){
  ok(l.texto(id,'gr')===actual.texto(id,'gr'),'Griego alterado '+id);
  const c=ed.cambios.find(o=>o.id===id),es=actual.texto(id,'es');
  ok(c?norm(c.es)===norm(es):l.texto(id,'es')===es,'Revisar límites del castellano '+id);
 }
 ok(x.textRaw.includes('Dejemos, pues, estas cuestiones.'),'Revisar §12');
 return {x,ev:evNuevo,altas,enlaces,destino:{documentos:[raw,x.textRaw,x.tags.parrafos].map(v=>JSON.stringify(v)),filas,clave:JSON.stringify(local)}};
}
