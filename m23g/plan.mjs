import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';

export const PRE='7d0a6b4992f8317a81579954aa549a4377c34bc054358c14803d515cd522a8d0';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const sub=ed.subunidad,lex='lex.gr.prosdeomai',faq=ed.faq;
export const docs=['labo.edicion.EN.I.7.27.v1','tags.tags_previos'];
export const ocurrencia=id=>'oc.n08.'+id;
export const relacion=a=>a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A';
export const total={nodos:2561+2+5+3,aristas:6813+6+8+2+2+ed.interrogantes.reduce((s,h)=>s+1+h.vinculos.length,0)};

function cita(gr,ancla,mod){
 const {value,offsets}=mod.normalizeWithOffsets(gr);
 const clave=mod.normalizeWithOffsets(ancla).value,i=value.indexOf(clave);
 ok(clave&&i>=0&&value.indexOf(clave,i+1)<0,'Cita ausente o ambigua · '+ancla);
 let j=offsets[i+clave.length-1]+1;
 while(j<gr.length&&/\p{M}/u.test(gr[j]))j++;
 return gr.slice(offsets[i],j);
}
function red(raw,l,mod){
 const {nodos,aristas,atributos}=raw.red,cat=raw.catalogo;
 const nodo=(id,tipo,props)=>{
  ok(!nodos.some(n=>n.id===id),'Nodo repetido '+id);
  nodos.push({id,tipo,props:{id,...props,ambito:'n08'}});
 };
 const unir=(de,a,rel,props={})=>{
  ok(!aristas.some(v=>v.de===de&&v.a===a&&v.rel===rel),'Arista repetida '+de+' / '+a);
  aristas.push({de,a,rel,props:{voz:'nuestra',...props}});
 };
 atributos.push({id:'nucleo:n08',props:{distincion_exteriores:ed.distincion}});
 atributos.push({id:'subunidad:'+sub,props:{construccion:'φαίνεται + προσδεομένη',traduccion:ed.traduccion,lectura_exteriores:'abierta'}});
 for(const [i,rol] of [[3,'Sin recursos es imposible o difícil hacer lo noble'],[4,'Amigos, riqueza y poder político como instrumentos']])
  atributos.push({id:'evidencia:n08:'+i,props:{funcion_argumentativa:'antecedente',rol}});
 nodo(lex,'Lexema',{lema:ed.lema,titulo:ed.lema,glosa:ed.glosa,idioma:'gr',categoria:'verbo'});
 unir('nucleo:n08',lex,'USA_LEXEMA');
 unir('faq:'+faq,'nucleo:n08','REMITE_A_NUCLEO');
 for(const {id,ancla,evidencia,...o} of ed.ocurrencias){
  const k=ocurrencia(id),pasaje=l.lib.passages[o.subunidad],gr=l.texto(o.subunidad,'gr');
  ok(['es','gr'].every(t=>pasaje[t].length===1&&pasaje[t][0].paragraph===o.parrafo),'Localización incorrecta '+k);
  const contexto=cita(gr,ancla,mod);
  const palabras=contexto.normalize('NFC').match(/[\p{L}\p{M}]+/gu)??[];
  ok(palabras.filter(p=>p===o.forma).length===1,'Verificar '+o.forma+' en '+contexto);
  nodo(k,'Ocurrencia',{...o,contexto,titulo:o.forma,lexemaId:lex,idioma:'gr'});
  unir(k,lex,'TIENE_LEXEMA');
  unir(k,'subunidad:'+o.subunidad,'LOCALIZADO_EN');
  if(evidencia!=null)unir(k,'evidencia:n08:'+evidencia,'FUNDAMENTADO_EN');
 }
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!cat.horizontes_abiertos.some(v=>v.id===h.id),'Pregunta repetida '+h.id);
  cat.horizontes_abiertos.push({...h,desde:'n08',estado:'pendiente',tipo:'investigacion',voz:'nuestra'});
  for(const a of vinculos)unir('horizonte:'+h.id,a,relacion(a),{estado:'propuesto'});
 }
}
function unica(xs,pred,mensaje){
 const a=xs.filter(pred);ok(a.length===1,'Revisar '+mensaje);return a[0];
}
export function proyectar(base,bruto,evidencias,ma,mod){
 const [x,raw,ev]=structuredClone([base,bruto,evidencias]);
 const l=lector(x,mod),u=l.SUB[sub],gr=l.texto(sub,'gr'),es=l.texto(sub,'es');
 ok(es.includes('Es claro (φαίνεται)')&&es.includes('necesita además')&&es.includes('hacer lo noble'),'Traducción de §34 inesperada');
 const nota=unica(u.notas,n=>n.voz==='nuestra'&&n.t.includes('¿Partes de la felicidad o condiciones?'),'la nota de bienes exteriores');
 const paralelo=unica(u.notas,n=>n.t.includes('1360b19'),'el lugar paralelo de la Retórica');
 const trad=unica(u.notas,n=>n.voz==='traduccion'&&n.t.includes('φαίνεται'),'la nota de traducción');
 ok(trad.t.includes('ἀχορήγητον')&&paralelo.t.includes('la Ética no los cuenta como partes'),'Notas de partida distintas');
 nota.t=ed.distincion+'\n\n'+ed.nota+'\n\nPara profundizar, Cooper (1985).';
 paralelo.t=paralelo.t.slice(0,paralelo.t.indexOf('la Ética no los cuenta como partes')).trimEnd().replace(/[;,:]$/,'.')+' En este pasaje de la Ética se dice que la felicidad necesita además bienes exteriores (προσδεομένη, 1099a31–32). La cuestión de las partes queda abierta.';
 trad.t=ed.traduccion+' '+trad.t.slice(trad.t.indexOf('ἀχορήγητον'));
 const f=unica(x.tags.faqs,q=>q.id===faq,'FAQ de bienes exteriores');
 const firma=unica(f.firmas,a=>a.operation==='condicion'&&a.arguments?.includes('func:ekta'),'firma de la FAQ');
 const respuesta=unica(f.respuesta,a=>a.voz==='nuestra'&&a.sub===sub&&a.rol==='matiza','respuesta de la FAQ');
 firma.context=ed.contexto;respuesta.t=ed.respuesta;
 const previo=x.tags.tags_previos?.[34];
 ok(previo?.t?.includes('bienes exteriores'),'registro de revisión del §34');
 previo.t='La revisión anterior entendía «requisitos» en sentido exclusivamente instrumental o condicional. En la revisión de I.8 §34 la cuestión queda abierta. '+ed.contexto+' Véase '+faq+'.';
 const nucleo_id='n08',altas=[],enlaces=[];
 const antes=base.m1.catalogo.nucleos.find(n=>n.id===nucleo_id);
 ok(antes.evidencias.length===3&&antes.evidencias[0].subunidad==='1100b7-11'&&ev.vinculos.filter(v=>v.nucleo_id===nucleo_id).length===3,'Revisar n08');
 for(const [n,ancla] of ed.citas.entries()){
  const gr_ancla=cita(gr,ancla,mod),id=['ev0067','ev0068'][n];
  ok(id&&!ev.evidencias.some(e=>e.id===id||e.gr_ancla===gr_ancla),'Evidencia repetida '+id);
  altas.push({id,obra:'EN',libro:1,subunidad_id:sub,parrafo_local:34,gr_ancla,es_ancla:null});
  enlaces.push({nucleo_id,evidencia_id:id,orden:3+n});
 }
 ev.evidencias.push(...altas);ev.vinculos.push(...enlaces);
 ev.vinculos.sort((a,b)=>a.nucleo_id.localeCompare(b.nucleo_id)||a.orden-b.orden);
 red(raw,l,mod);
 raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 const prev=structuredClone(base.m1.catalogo.nucleos);
 prev.find(n=>n.id===nucleo_id).evidencias.push(...altas.map(e=>({obra:'EN',libro:1,unidad:'confirmacion',subunidad:sub,parrafo_local:34,gr_ancla:e.gr_ancla})));
 ok(sha(prev)===sha(x.m1.catalogo.nucleos),'Cambió otra evidencia o manifestación');
 ok(base.textRaw===x.textRaw&&sha(x.textRaw)===raw.texto&&sha(l.lib.passages)===sha(lector(x,mod).lib.passages),'Cambió el libro o sus anclas');
 const destino={documentos:[raw,x.tags.tags_previos].map(v=>JSON.stringify(v)),notas:JSON.stringify(u.notas),firmas:JSON.stringify(f.firmas),respuesta:JSON.stringify(f.respuesta)};
 return {x,ev,altas,enlaces,destino};
}
