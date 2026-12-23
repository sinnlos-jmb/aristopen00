import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';
import {docs,eje,rel} from '../m23i/plan.mjs';
export {docs,eje,rel};

export const PRE='80d20c1be5a352f8d5dda44c642e791b53ca284d2249a981115218f907dcadd6';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const editables=ed.cambios.map(c=>c.id),ambito='muchos_placer';
export const oc=k=>'oc.muchos.'+k,prop=k=>'prop.muchos.'+k;
export const term=t=>typeof t==='number'?ed.terminos[t].id:t;
export const candidato='propuesta:estatico:logos:consideracion';
export const total={nodos:2663,aristas:7181};
export const conexiones=[
 [term(0),term(6),'USA_LEXEMA','Verbo'],
 [term(0),'lex.grc.logos','USA_LEXEMA','Genitivo'],
 [term(0),'sentido:estatico:logos:argumento','REMITE_A','Razón en favor de alguien · lectura de Irwin'],
 [term(0),candidato,'REMITE_A','Alternativa en estudio'],
 [oc('favor'),oc('obtener'),'REMITE_A','Verbo'],
 [oc('favor'),oc('logos'),'REMITE_A','Complemento en genitivo'],
 [oc('vulgar'),oc('mayoria'),'REMITE_A','Caracterización de los muchos'],
 [oc('muchos'),oc('mayoria'),'REMITE_A','Mismo referente'],
 [prop('entender'),prop('amar'),'EXPLICA','Consecuencia introducida por διό'],
 [prop('elegir'),prop('parecer'),'EXPLICA','Elección que motiva el juicio'],
 [prop('pasiones'),prop('obtener'),'EXPLICA','Razón introducida por διὰ τό'],
 [prop('obtener'),prop('parecer'),'REMITE_A','Matización introducida por δέ'],
 [prop('amar'),prop('elegir'),'REMITE_A','Amar y elegir'],
 ['nucleo:n06',prop('amar'),'REMITE_A_PROPOSICION','Apreciar por sí mismo'],
 ['nucleo:n02',prop('elegir'),'REMITE_A_PROPOSICION','Lo propio del hombre'],
 ['nucleo:n12',prop('elegir'),'REMITE_A_PROPOSICION','Ejercicio de la razón']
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
 ok(!cat.propuestas_sentidos.some(q=>q.concepto===ed.candidato.concepto&&q.id===ed.candidato.id),'Candidato duplicado');
 cat.propuestas_sentidos.push(structuredClone(ed.candidato));
 for(const {id,...t} of ed.terminos){
  if(t.categoria)ok(!nodos.some(v=>v.tipo==='Lexema'&&v.props.lema===t.titulo),'Revisar lema existente '+t.titulo);
  nodo(id,t.categoria?'Lexema':'Sintagma',{...t,...(t.categoria?{lema:t.titulo}:{texto:t.titulo,tipo:'verbo con genitivo'})});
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
  nodo(k,'Ocurrencia',{titulo:o.forma,forma:o.forma,contexto,glosa:o.glosa,analisis:o.analisis,subunidad:o.s,parrafo:o.p,estado:'lectura',
    ...(o.t?{lexemaId:t}:{sintagmaId:t})});
  if(o.t)unir(k,t,'TIENE_LEXEMA');else unir(t,k,'CONTIENE_OCURRENCIA');
  unir(k,'subunidad:'+o.s,'LOCALIZADO_EN');
 }
 for(const {id,sujetoId,...p} of ed.proposiciones){
  const k=prop(id),v=oc(id),s=oc(sujetoId),o=ed.ocurrencias.find(t=>t.id===id);
  nodo(k,'Proposicion',{...p,titulo:p.formulacion,estado:'propuesto',idioma:'es',parrafo:10,subunidad:o.s,predicado:v,sujetoGriego:s});
  unir(k,s,'SUJETO',{idioma:'grc'});unir(k,v,'PREDICADO');
  unir(k,id==='obtener'?oc('favor'):v,'FUNDAMENTADO_EN');
  unir(k,term(o.t),'USA_LEXEMA');
 }
 unir('horizonte:h_favor_mayoria',l.nota,'REMITE_A',{rol:'Nota nuestra · hipótesis abierta'});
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
 const notas=x.tags.parrafos.find(t=>t.parrafo===10)?.notas??[];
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
 const [a,b,c]=editables;
 nota('traduccion',a,ed.traduccion);
 nota('traduccion',c,ed.lectura);
 nota('textual',c,ed.cambios[2].intro);
 nota('textual',b,ed.cambios[1].intro+' La vida dedicada a ganar dinero se trata aparte (1096a5–7).');
 l.nota='nota:parrafo:10:'+notas.length;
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
 return {x,destino:{documentos:[raw,x.textRaw,x.tags.parrafos].map(v=>JSON.stringify(v)),filas}};
}
