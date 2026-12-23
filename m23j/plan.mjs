import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';
import {docs,eje,rel} from '../m23i/plan.mjs';
export {docs,eje,rel};

export const PRE='5cdc306f70872edbf24e71ef712c277633fe0f863fe3a3e2bebeaf02cedb15c2';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const sub='1096a13-17',pasaje='subunidad:'+sub,ambito='amistad_verdad';
export const oc=id=>'oc.amistad.'+id;
const term=i=>ed.terminos[i].id;
export const conexiones=[
 [term(0),term(1),'USA_LEXEMA','Predicativo del dual'],
 [term(0),term(2),'REMITE_A','Deber sagrado'],
 [term(0),term(3),'REMITE_A','Honrar más'],
 [term(0),term(6),'REMITE_A','Salvar la verdad'],
 [term(3),term(4),'REMITE_A','Familia léxica'],
 [term(3),term(5),'REMITE_A','Familia léxica'],
 [term(6),term(7),'REMITE_A','Familia léxica'],
 [oc('dual'),oc('queridos'),'REMITE_A','Predicativo'],
 [oc('escuchar'),'oc.logos.amigos','REMITE_A','Mismo pasaje de I.13'],
 [oc('preservar'),'evidencia:n15:0','FUNDAMENTADO_EN','El bien de la ciudad'],
 [oc('dignidad'),'evidencia:n14:0','FUNDAMENTADO_EN','La felicidad'],
 [oc('dual'),'rel:'+sub+':0','REMITE_A','Prioridad de la verdad']
];
export const total={nodos:2630,aristas:7074};
export function relacion(u){
 const r=u.relaciones?.[0];
 ok(r?.de==='aletheia'&&r.a==='philia'&&r.rel==='jerarquia'&&r.gr.includes('ἀμφοῖν'),'Revisar la relación del §13');
 return r;
}
function ampliar(raw,l,mod){
 const {nodos,aristas,atributos}=raw.red,cat=raw.catalogo;
 function nodo(id,tipo,props){
  ok(!nodos.some(v=>v.id===id),'Nodo repetido '+id);
  nodos.push({id,tipo,props:{id,...props,ambito,idioma:'grc',voz:'nuestra'}});
 }
 function unir(de,a,rel,props={}){
  ok(!aristas.some(v=>v.de===de&&v.a===a&&v.rel===rel),'Enlace repetido '+de+' / '+a);
  aristas.push({de,a,rel,props:{voz:'nuestra',...props}});
 }
 atributos.push({id:pasaje,props:{intro:ed.intro}});
 for(const {id,...t} of ed.terminos){
  if(t.categoria)ok(!nodos.some(v=>v.tipo==='Lexema'&&v.props.lema===t.titulo),'Revisar lema existente '+t.titulo);
  nodo(id,t.categoria?'Lexema':'Sintagma',{...t,...(t.categoria?{lema:t.titulo}:{texto:t.titulo,tipo:'genitivo absoluto',numero:'dual'})});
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
 for(const [de,a,r,rol] of conexiones)unir(de,a,r,{rol});
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!cat.horizontes_abiertos.some(v=>v.id===h.id),'Pregunta repetida '+h.id);
  cat.horizontes_abiertos.push({...h,ambito,estado:'pendiente',tipo:'investigacion',voz:'nuestra',eje_candidato:eje});
  for(const a of vinculos)unir('horizonte:'+h.id,a,rel(a),{estado:'propuesto'});
 }
}
export function proyectar(base,bruto,ev,ma,mod){
 const [x,raw]=structuredClone([base,bruto]),l=lector(x,mod),u=l.SUB[sub],r=relacion(u);
 ok(x.textRaw.split(ed.antes).length===2&&l.texto(sub,'es').includes('siendo amigos ambos'),'Revisar traducción de I.6 §13');
 x.textRaw=x.textRaw.replace(ed.antes,()=>ed.despues);
 u.intro=ed.intro;
 ok(r.cond.includes('entre dos amigos'),'Revisar condición del §13');
 r.cond=ed.cond;
 const notas=x.tags.parrafos.find(p=>p.parrafo===13)?.notas??[];
 const nota=voz=>{
  const grupo=notas.filter(n=>n.voz===voz&&n.bekker===sub);
  ok(grupo.length===1,'Revisar nota de '+voz+' en §13');return grupo[0];
 };
 const textual=nota('textual'),trad=nota('traduccion');
 ok(textual.t.includes('entre dos amigos')&&trad.t.includes('siendo amigos ambos'),'Notas inesperadas de I.6 §13');
 textual.t=ed.nota;
 const desde=trad.t.lastIndexOf('ἀμφοῖν ὄντοιν φίλοιν');
 ok(desde>=0,'Falta el dual en la nota de traducción');
 trad.t=trad.t.slice(0,desde)+ed.traduccion;
 ampliar(raw,l,mod);
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);
 raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 ok(sha(base.m1.catalogo.nucleos)===sha(x.m1.catalogo.nucleos),'Se alteraron núcleos o evidencias');
 const actual=lector(x,mod);
 // El lector deja la puntuación de cierre fuera de la selección.
 const recorte=s=>s.replace(/[).]+$/u,'');
 for(const id of Object.keys(l.SUB)){
  ok(l.texto(id,'gr')===actual.texto(id,'gr'),'Griego alterado '+id);
  const esperado=id===sub?l.texto(id,'es').replace(recorte(ed.antes),recorte(ed.despues)):l.texto(id,'es');
  ok(esperado===actual.texto(id,'es'),'Revisar límites del castellano '+id);
 }
 ok(actual.texto(sub,'es').includes('aunque ambos nos sean queridos'),'El lector no recupera la traducción');
 const destino={documentos:[raw,x.textRaw,x.tags.parrafos].map(v=>JSON.stringify(v)),intro:u.intro,cond:r.cond};
 return {x,destino};
}
