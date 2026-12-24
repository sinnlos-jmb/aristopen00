import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';
import {docs as anteriores,rel} from '../m23i/plan.mjs';
export {rel};
export const docs=[anteriores[0],anteriores[2]],puente='1096b13-19',fin='1103a3-7';
export const PRE='32fd882cebc42c12b569f01f7a74972866420740bbf46b6eeb4adf9906fe7329';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const ambito='prudencia_caracter',oc=k=>'oc.prudencia.'+k,term=t=>ed.terminos[t].id;
export const uso='manifestacion:n07:prudencia',practico='sentido:estatico:phronesis:practico';
export const conexiones=[
 [term(0),term(1),'REMITE_A','Nombre y verbo'],
 [term(0),term(2),'REMITE_A','La prudencia y el prudente'],
 [term(2),term(3),'SE_COMPARA_CON','Adjetivos distintos'],
 [term(0),'concepto:estatico:phronesis','REMITE_A','Concepto'],
 [oc('pensamiento'),oc('pensar'),'REMITE_A','Posible reanudación del infinitivo'],
 [oc('pensar'),'sentido:estatico:phronesis:amplio','REMITE_A','Lectura amplia'],
 [oc('pensamiento'),'sentido:estatico:phronesis:amplio','REMITE_A','Lectura propuesta'],
 [oc('pensamiento'),practico,'SE_COMPARA_CON','Alternativa abierta'],
 [oc('opinion'),practico,'REMITE_A','Opinión recogida en I.8'],
 [oc('prudencia'),practico,'TIENE_SENTIDO','Sentido práctico'],
 [oc('prudencia'),uso,'REMITE_A','Clasificación de I.13'],
 [oc('prudencia'),'evidencia:n07:2','FUNDAMENTADO_EN','Enumeración'],
 [oc('prudentes'),oc('prudencia'),'REMITE_A','De la persona a la virtud · VI.5'],
 [oc('sensato'),oc('prudencia'),'SE_COMPARA_CON','Hipótesis abierta'],
 [oc('pensar'),'oc.fines.buscar','SE_COMPARA_CON','Buscar y merecer ser buscado'],
 [oc('pensar'),'rel:1096b13-19:0','REMITE_A','Comparación con I.7'],
 [oc('prudencia'),'oc.logos.escucha','REMITE_A','Educación del deseo · hipótesis'],
 [oc('opinion'),oc('prudencia'),'SE_COMPARA_CON','Opinión y clasificación']
];
function ampliar(raw,l,mod){
 const {nodos,aristas}=raw.red,cat=raw.catalogo;
 function nodo(id,tipo,props){
  ok(!nodos.some(v=>v.id===id),'Nodo repetido '+id);
  nodos.push({id,tipo,props:{id,idioma:'grc',...props,ambito,voz:'nuestra'}});
 }
 function unir(de,a,rel,props={}){
  ok(!aristas.some(v=>v.de===de&&v.a===a&&v.rel===rel),'Enlace repetido '+de+' / '+a);
  aristas.push({de,a,rel,props:{voz:'nuestra',...props}});
 }

 for(const {id,...t} of ed.terminos){
  ok(!nodos.some(v=>v.tipo==='Lexema'&&v.props.lema?.normalize('NFC')===t.titulo),'Revisar lema existente '+t.titulo);
  nodo(id,'Lexema',{...t,lema:t.titulo});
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
  ok(l.texto(o.s,'es').includes(o.glosa),'Glosa castellana ausente '+k);

  nodo(k,'Ocurrencia',{titulo:o.forma,forma:o.forma,contexto,glosa:o.glosa,analisis:o.analisis,subunidad:o.s,parrafo:o.p,estado:'lectura',
    lexemaId:t});
  unir(k,t,'TIENE_LEXEMA');
  unir(k,'subunidad:'+o.s,'LOCALIZADO_EN');
 }
 unir('horizonte:h_educar_prudencia',l.nota,'REMITE_A',{rol:'Hipótesis abierta'});
 for(const [de,a,r,rol] of conexiones)unir(de,a,r,{rol});
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!cat.horizontes_abiertos.some(v=>v.id===h.id||v.pregunta===h.pregunta),'Pregunta repetida '+h.id);
  cat.horizontes_abiertos.push({...h,ambito,estado:'pendiente',tipo:'investigacion',voz:'nuestra'});
  for(const a of vinculos)unir('horizonte:'+h.id,a,rel(a),{estado:'propuesto'});
 }
}
export function proyectar(base,bruto,e,m,mod,ss){
 const [x,raw,ev,ma,sent]=structuredClone([base,bruto,e,m,ss]);
 const l=lector(x,mod),par=p=>x.tags.parrafos.find(t=>t.parrafo===p);
 const notas=par(18).notas;
 ok(par(18).conceptos.some(t=>t.c==='phronesis'&&t.s==='amplio'),'Revisar el sentido amplio de §18');
 const nota=(voz,bekker)=>{
  const a=notas.filter(n=>n.voz===voz&&n.bekker===bekker);
  ok(a.length===1,'Revisar notas de §18 '+bekker);
  return a[0];
 };
 const anterior=nota('traduccion','1096b19-26'),frase='no es todavía la virtud de VI.5.';
 ok(anterior.t.includes(frase),'Revisar nota sobre φρονήσεως');
 anterior.t=anterior.t.replace(': '+frase,'. '+ed.lectura);
 ok(!anterior.t.includes(frase),'Revisar alternativa de §18');
 nota('nuestra',puente).t=ed.comparacion+' '+ed.paralelo;
 const local=l.SUB[puente].claves;
 for(const [k,t] of [['analogia',ed.analogia],['pros_hen',ed.paralelo]]){
  const a=local.filter(c=>c.k===k&&c.voz==='nuestra');
  ok(a.length===1,'Clave de lectura ausente '+k);a[0].t=t;
 }
 const r=l.SUB[puente].relaciones[0],d=r.destinos[0];
 ok(r.de==='phronesis'&&r.a==='haireton'&&r.voz==='textual'&&r.gr.includes('διώκεται')&&d.ref.includes('1097b1')&&d.tipo==='confirma','Revisar relación de §18');
 r.voz='nuestra';r.cond=ed.cond;d.tipo='anticipa';d.t=ed.destino;
 const ns=par(51).notas??=[];
 ok(!ns.some(n=>n.t===ed.nota),'Hipótesis duplicada');
 l.nota='nota:parrafo:51:'+ns.length;
 ns.push({voz:'nuestra',bekker:'1102b28-31',t:ed.nota});
 const cid='phronesis',nucleo_id='n07';
 const todos=xs=>xs.flatMap(v=>[v,...todos(v.hijos||[])]);
 const c=todos(x.estatico.raices).find(z=>z.id===cid);
 const s=ed.practico,orden=c.sentidos.length,id=Math.max(...sent.sentidos.map(x=>x.id))+1;
 ok(c.sentidos.some(z=>z.id==='amplio')&&!c.sentidos.some(z=>z.id===s.id)&&sent.vinculos.filter(v=>v.concepto_id===cid).length===orden,'Revisar sentidos de φρόνησις');
 const sentido={id,etiqueta:s.label,definicion:s.definicion};
 const vinculo={concepto_id:cid,clave_local:s.id,sentido_id:id,orden,referencia:s.ref,voz:'nuestra',ancla:null,ver_destino:null,en_destino:null};
 sent.sentidos.push(sentido);sent.vinculos.push(vinculo);
 sent.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
 c.sentidos.push({id:s.id,label:s.label,def:s.definicion,ref:s.ref,voz:'nuestra'});
 const sc=l.SUB[fin].conceptos_clave,subunidad_conceptos=[];
 if(!sc.includes(cid)){subunidad_conceptos.push({subunidad_id:fin,orden:sc.length,concepto_id:cid});sc.push(cid)}
 const gr_ancla=ed.ocurrencias[5].contexto,evidencia_id='ev0075';
 ok(!ev.evidencias.some(v=>v.id===evidencia_id||v.gr_ancla===gr_ancla)&&ev.vinculos.filter(z=>z.nucleo_id===nucleo_id).length===2,'Revisar evidencias de n07');
 const evidencia={id:evidencia_id,obra:'EN',libro:1,subunidad_id:fin,parrafo_local:52,gr_ancla,es_ancla:null};
 const enlace={nucleo_id,evidencia_id,orden:2};
 ev.evidencias.push(evidencia);ev.vinculos.push(enlace);
 const cmp=(a,b)=>a.nucleo_id.localeCompare(b.nucleo_id)||a.orden-b.orden;
 ev.vinculos.sort(cmp);
 const u={id:'ma0076',nucleo_id,clave_local:'prudencia',concepto_id:cid,sentido_clave:s.id,evidencia_id,ancla:'φρόνησιν',expreso:1,papel_local:'ejemplo',determinacion:'La prudencia figura junto a la sabiduría y la comprensión intelectiva entre las virtudes dianoéticas. Su caracterización práctica se desarrolla en VI.5.',funcion_sintactica:null,justificacion_implicito:null,sentido_candidato:null,orden:4};
 ok(!ma.manifestaciones.some(a=>a.id===u.id||a.nucleo_id===nucleo_id&&a.concepto_id===cid),'Uso duplicado');
 ma.manifestaciones.push(u);ma.manifestaciones.sort(cmp);
 ampliar(raw,l,mod);
 raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 const actual=lector(x,mod);
 ok(x.textRaw===base.textRaw&&Object.keys(l.SUB).every(k=>['gr','es'].every(lang=>l.texto(k,lang)===actual.texto(k,lang))),'Cambió el texto bilingüe');
 const altas={sentidos:[sentido],concepto_sentido:[vinculo],subunidad_conceptos,evidencias:[evidencia],nucleo_evidencia:[enlace],manifestaciones:[u]};
 const destino={documentos:[raw,x.tags.parrafos].map(v=>JSON.stringify(v)),clave:JSON.stringify(local),relacion:[r.voz,r.cond,d.tipo,d.t]};
 return {x,ev,ma,sent,altas,destino};
}
