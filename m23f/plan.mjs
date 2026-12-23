import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector as previo} from '../m23e/plan.mjs';

export const PRE='54886fb369280ac424bb29df192d2d933f353e244d0ecdec7d32896954d26948';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const sub=ed.subunidad,fin='1097a34-b6';
export const docs=['texto.EN_libro1_v8','tags.parrafos','labo.edicion.EN.I.7.27.v1'];
export function lector(x,mod){
 const l=previo(x,mod);
 for(const [id,cap,num] of [[sub,5,12],[fin,7,23]]){
  const p=l.lib.passages[id];
  ok(p?.chapter===cap&&['gr','es'].every(k=>p[k].length===1&&p[k][0].paragraph===num),'Localización incorrecta de '+id);
 }
 return l;
}
// El ancla de una evidencia puede ser un extracto más breve que la cláusula.
// Localizamos las tres formas de I.7 por separado en el pasaje del lector.
const contextos=[
 'Ταύτην γὰρ αἱρούμεθα ἀεὶ δι᾽ αὐτὴν καὶ οὐδέποτε δι᾽ ἄλλο',
 'καὶ πᾶσαν ἀρετὴν αἱρούμεθα μὲν καὶ δι᾽ αὐτά',
 'αἱρούμεθα δὲ καὶ τῆς εὐδαιμονίας χάριν'
];
function rango(texto,fragmento,ref,normalizar){
 const cadena=texto.value,clave=normalizar(fragmento).value;
 const i=cadena.indexOf(clave);
 ok(clave&&i>=0,'No se localiza '+ref+' · '+fragmento);
 ok(cadena.indexOf(clave,i+1)<0,'Referencia ambigua '+ref+' · '+fragmento);
 return [i,i+clave.length];
}
export function contextoVerbal(gr,ancla,indice,forma,normalizar){
 const ref='evidencia:n06:'+indice,t=normalizar(gr);
 const [a,b]=rango(t,ancla,ref+' en el pasaje',normalizar);
 const [i,j]=rango(t,contextos[indice]??ancla,'la cláusula de '+ref,normalizar);
 ok(a<j&&i<b,'El ancla y la cláusula no se superponen en '+ref+' · '+ancla);
 const fin=t.offsets[j-1]+1;
 const cita=gr.slice(t.offsets[i],fin).normalize('NFC');
 const formas=cita.match(/[\p{L}\p{M}]+/gu)??[];
 const total=formas.filter(p=>p.toLowerCase()===forma.normalize('NFC').toLowerCase()).length;
 ok(total===1,'Se esperaba una aparición de '+forma+' en la cláusula de '+ref+' y hay '+total+' · '+cita);
 return cita;
}
function red(raw,evs,leer,mod){
 const {nodos,aristas,atributos}=raw.red,cat=raw.catalogo;
 const nodo=(id,tipo,props)=>{
  ok(!nodos.some(n=>n.id===id),'Nodo editorial duplicado '+id);
  nodos.push({id,tipo,props:{id,...props,ambito:'n06'}});
 };
 const unir=(de,a,rel,props={})=>aristas.push({de,a,rel,props:{voz:'nuestra',...props}});
 atributos.push({id:'subunidad:'+sub,props:{intro:ed.intro,modalidad_riqueza:'δῆλον',modalidad_anteriores:'φαίνεται'}});
 atributos.push({id:'nucleo:n06',props:{antecedente:ed.distincion}});
 for(const [i,rol] of [[3,'La riqueza se busca por otra cosa'],[4,'Lo apreciado por sí mismo']])
  atributos.push({id:'evidencia:n06:'+i,props:{funcion_argumentativa:'antecedente',rol}});
 for(const l of ed.lexemas)nodo(l.id,'Lexema',{lema:l.lema,titulo:l.lema,glosa:l.glosa,idioma:'gr',categoria:'verbo',rasgos:l.rasgos});
 for(const {indice,lex,id,...p} of ed.proposiciones){
  const e=evs[indice],l=ed.lexemas[lex],k='prop.n06.'+id,o='oc.n06.'+id,v='evidencia:n06:'+indice;
  const gr=leer.texto(e.subunidad,'gr');
  const contexto=contextoVerbal(gr,e.gr_ancla,indice,l.forma,mod.normalizeWithOffsets);
  const sitio={subunidad:e.subunidad,parrafo:e.parrafo_local};
  nodo(o,'Ocurrencia',{...sitio,titulo:l.forma,forma:l.forma,contexto,lexemaId:l.id,proposicionId:k,idioma:'gr'});
  nodo(k,'Proposicion',{...sitio,...p,titulo:p.formulacion,voz:'nuestra',estado:'propuesto',predicado:o});
  unir(o,l.id,'TIENE_LEXEMA');unir(o,v,'FUNDAMENTADO_EN');unir(k,v,'FUNDAMENTADO_EN');
  unir(k,o,'PREDICADO');unir(k,l.id,'USA_LEXEMA');unir('nucleo:n06',k,'REMITE_A_PROPOSICION');
 }
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!cat.horizontes_abiertos.some(q=>q.id===h.id),'Pregunta duplicada');
  cat.horizontes_abiertos.push({...h,referencias:['EN I.5, 1096a5–10','EN I.7, 1097a34–b6'],desde:'n06',estado:'pendiente',voz:'nuestra'});
  for(const a of vinculos)unir('horizonte:'+h.id,a,a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A',{estado:'propuesto'});
 }
}
export function proyectar(base,bruto,evidencias,ma,mod){
 const [x,raw,ev]=structuredClone([base,bruto,evidencias]);
 const l=lector(x,mod),u=l.SUB[sub],gr=l.texto(sub,'gr');
 const {inicio,fin:ultimo}=u.es_ancla;
 const i=x.textRaw.indexOf(inicio),j=x.textRaw.indexOf(ultimo,i);
 const old=x.textRaw.slice(i,j+ultimo.length),norm=s=>mod.normalizeWithOffsets(s).value;
 ok(i>=0&&j>i&&x.textRaw.split(inicio).length===2&&ultimo==='Dejémoslos, pues.'&&ed.castellano.startsWith(inicio)&&
    norm(old)===norm(l.texto(sub,'es'))&&old.includes('pero es evidente que tampoco lo son'),'Castellano de partida inesperado');
 ok(gr.includes('καίτοι πολλοὶ λόγοι')&&gr.includes('ταῦτα μὲν οὖν ἀφείσθω'),'Revisar la edición griega');
 x.textRaw=x.textRaw.slice(0,i)+ed.castellano+x.textRaw.slice(j+ultimo.length);
 u.es_ancla.fin='Dejemos, pues, estas cuestiones.';u.intro=ed.intro;
 const r=u.relaciones[1];
 ok(r?.gr==='δι᾽ αὑτὰ γὰρ ἀγαπᾶται'&&r.cond,'Revisar segunda relación del §12');
 r.cond=ed.condicion;
 const par=x.tags.parrafos.find(t=>t.parrafo===12);
 function nota(voz){
  const a=par.notas.filter(n=>n.voz===voz&&n.bekker===sub);
  ok(a.length===1,'Nota de §12 ambigua '+voz);return a[0];
 }
 nota('textual').t=ed.notaTexto;
 const trad=nota('traduccion');
 ok(!trad.t.includes(ed.notaTraduccion),'Nota repetida');
 trad.t+='\n\n'+ed.notaTraduccion;
 const nucleo_id='n06',altas=[],enlaces=[];
 ok(ev.vinculos.filter(v=>v.nucleo_id===nucleo_id).length===3,'Se esperaban tres evidencias en n06');
 for(const [n,gr_ancla] of ed.citas.entries()){
  const id=['ev0065','ev0066'][n];
  ok(id&&gr.split(gr_ancla).length===2&&!ev.evidencias.some(e=>e.id===id||e.gr_ancla===gr_ancla),'Cita no localizada o repetida '+id);
  altas.push({id,obra:'EN',libro:1,subunidad_id:sub,parrafo_local:12,gr_ancla,es_ancla:null});
  enlaces.push({nucleo_id,evidencia_id:id,orden:3+n});
 }
 ev.evidencias.push(...altas);ev.vinculos.push(...enlaces);
 ev.vinculos.sort((a,b)=>a.nucleo_id.localeCompare(b.nucleo_id)||a.orden-b.orden);
 const antes=base.m1.catalogo.nucleos.find(n=>n.id===nucleo_id);
 ok(antes.evidencias.every(e=>e.subunidad===fin),'Revisar evidencias del §23');
 const evs=[...antes.evidencias,...altas.map(e=>({obra:'EN',libro:1,unidad:'modos_vida',subunidad:sub,parrafo_local:12,gr_ancla:e.gr_ancla}))];
 red(raw,evs,l,mod);
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 const actual=lector(x,mod),prev=structuredClone(base.m1.catalogo.nucleos);
 prev.find(n=>n.id===nucleo_id).evidencias=evs;
 ok(sha(prev)===sha(x.m1.catalogo.nucleos),'Cambió otra evidencia o uso del catálogo');
 for(const id of Object.keys(l.SUB))for(const lang of ['gr','es']){
  if(id!==sub||lang==='gr')ok(actual.texto(id,lang)===l.texto(id,lang),'Cambió otro pasaje '+id+' '+lang);
 }
 ok(norm(actual.texto(sub,'es'))===norm(ed.castellano),'Texto incompleto en el lector');
 const destino={documentos:[x.textRaw,x.tags.parrafos,raw].map(v=>JSON.stringify(v)),ancla:JSON.stringify(u.es_ancla),intro:u.intro,cond:r.cond};
 return {x,ev,altas,enlaces,destino};
}
