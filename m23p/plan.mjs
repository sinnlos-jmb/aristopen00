import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';
import {docs,rel} from '../m23i/plan.mjs';
export {docs,rel};
export const PRE='5fd3813c72ed0644b8ba30f40af9c2564be90836661812afa64234b493a8d007';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const editables=ed.cambios.filter(t=>t.inicio||t.fin||t.intro).map(t=>t.id);
const ambito='ergon_libro1',oc=i=>ed.ocurrencias[i-1].id;
const lex='lex.grc.ergon',sub=s=>'subunidad:'+s,concept=c=>'concepto:estatico:'+c;
export const conexiones=[
 [oc(1),'manifestacion:n01:obra','REUTILIZA_MANIFESTACION'],
 [oc(2),'evidencia:n01:2','FUNDAMENTADO_EN'],
 [oc(10),'manifestacion:n02:funcion','REUTILIZA_MANIFESTACION'],
 [oc(10),'evidencia:n02:1','FUNDAMENTADO_EN'],
 [oc(10),'oc.ergon.p03.funcion','ALINEADO_CON'],
 [oc(11),'manifestacion:n03:funcion','REUTILIZA_MANIFESTACION'],
 [oc(11),'evidencia:n03:0','FUNDAMENTADO_EN'],
 [oc(12),'evidencia:n03:1','FUNDAMENTADO_EN'],
 [oc(9),'manifestacion:n12:funcion','SE_COMPARA_CON'],
 [oc(13),'nucleo:n04','REMITE_A'],[oc(16),'nucleo:n08','REMITE_A'],
 [oc(18),'nucleo:n14','REMITE_A'],[oc(15),'nucleo:n11','REMITE_A'],
 [oc(19),oc(7),'SE_COMPARA_CON'],[oc(20),oc(15),'SE_COMPARA_CON'],
 [oc(14),oc(15),'SE_COMPARA_CON'],[oc(3),oc(10),'SE_COMPARA_CON'],
 [oc(19),concept('phusis'),'REMITE_A'],[oc(19),sub('1099b20-24'),'SE_COMPARA_CON'],
 [oc(16),oc(18),'SE_COMPARA_CON'],[oc(10),oc(1),'SE_COMPARA_CON'],
 [oc(13),concept('prohairesis'),'SE_COMPARA_CON'],
 ...[10,5,19].map((i,j)=>[ed.terminos[j+2].id,oc(i),'CONTIENE_OCURRENCIA']),
 ...ed.ocurrencias.flatMap(o=>[[o.id,o.lexemaId,'TIENE_LEXEMA'],[o.id,sub(o.s),'LOCALIZADO_EN'],
  ...(o.concepto?[[o.id,concept(o.concepto),'REMITE_A']]:[])])
];
const patrones=[1,1,25,25,25,25,26,26,26,27,27,27,27,28,28,39,44,45];
// Resolver cada cláusula en la segmentación bilingüe activa del §27.
export function localizar(o,ids,texto,mod){
 if(o.p!==27)return o;
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const posibles=ids.filter(id=>norm(texto(id,'gr')).includes(norm(o.contexto)));
 ok(posibles.length===1,'Ubicación de '+o.id+' · '+o.contexto+' · '+posibles.join(', '));
 const s=posibles[0];
 const es=o.id===oc(11)?'la función (ἔργον) de uno':o.glosa;
 const destinos=norm(texto(s,'es')).includes(norm(es))?[s]:ids.filter(id=>norm(texto(id,'es')).includes(norm(es)));
 ok(destinos.length===1,'Revisar castellano de '+o.id+' en '+s+' · '+texto(s,'es').slice(0,135));
 return {...o,s,subunidadEs:destinos[0]};
}
export function resolver(aristas,lista){
 const mapa=new Map(lista.map(o=>[o.id,o.s]));
 return aristas.map(([a,b,r])=>[a,r==='LOCALIZADO_EN'?sub(mapa.get(a)):b,r]);
}
export function validarLectura(x,mod){
 const l=lector(x,mod),lista=[];
 for(const p of l.book.chapters.flatMap(c=>c.paragraphs)){
  for(const t of p.gr.normalize('NFC').match(/\p{L}[\p{L}\p{M}]*/gu)||[]){
   if(/^εργ(ον|α|ου|ω|ων|οις)$/.test(t.normalize('NFD').replace(/\p{M}/gu,'')))lista.push([p.number,t]);
  }
 }
 ok(lista.length===18&&lista.every(([p,t],i)=>p===patrones[i]&&ed.ocurrencias[i].p===p&&t===ed.ocurrencias[i].forma),'Revisar inventario griego de ἔργον');
 const clean=t=>t.normalize('NFC').replace(/\[\d+\]/g,'').replace(/\s+/g,' ');
 const ids=Object.keys(l.SUB).filter(s=>l.lib.passages[s].gr[0].paragraph===27);
 l.ocurrencias=ed.ocurrencias.map(o=>localizar(o,ids,l.texto,mod));
 for(const o of l.ocurrencias){
  const p=l.lib.passages[o.s],gr=clean(l.texto(o.s,'gr'));
  ok(['gr','es'].every(k=>p[k].length===1&&p[k][0].paragraph===o.p),'Párrafo incorrecto '+o.id);
  const contexto=o.contexto,norm=t=>mod.normalizeWithOffsets(t).value;
  ok(norm(contexto).includes(norm(o.forma))&&norm(gr).split(norm(contexto)).length===2,'Revisar cita de '+o.id+' · '+o.s+' · '+gr.slice(0,180));
  ok(l.texto(o.subunidadEs||o.s,'es').includes(o.glosa),'Glosa ausente en '+o.id+' · '+o.glosa);
 }
 return l;
}
function ampliar(raw,notas,l,mod){
 const {nodos,aristas}=raw.red,cat=raw.catalogo;
 function nuevo(id,tipo,props){
  ok(!nodos.some(n=>n.id===id),'Duplicado '+id);
  nodos.push({id,tipo,props:{id,idioma:'grc',ambito,voz:'nuestra',...props}});
 }
 function unir(de,a,rel,props={}){
  ok(!aristas.some(e=>e.de===de&&e.a===a&&e.rel===rel),'Arista duplicada '+de+' / '+a);
  aristas.push({de,a,rel,props:{voz:'nuestra',...props}});
 }
 ok(!nodos.some(n=>n.id===lex||n.props.lema==='ἔργον'),'Revisar lexema del piloto');
 for(const {id,tipo,...t} of ed.terminos){
  ok(!nodos.some(n=>[n.props.lema,n.props.texto].includes(t.titulo)),'Término existente '+id);
  nuevo(id,tipo,{...t,...(tipo==='Lexema'?{lema:t.titulo,categoria:id.endsWith('argos')?'adjetivo':'sustantivo neutro'}:{texto:t.titulo})});
 }
 for(const {id,s,p,concepto,...o} of l.ocurrencias)
  nuevo(id,'Ocurrencia',{...o,titulo:o.forma,subunidad:s,parrafo:p,estado:'lectura',...(concepto?{clasificacion:concepto}:{})});
 for(const [a,b,r] of resolver(conexiones,l.ocurrencias))unir(a,b,r,r==='SE_COMPARA_CON'?{estado:'propuesto'}:{});
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!cat.horizontes_abiertos.some(v=>v.id===h.id||v.pregunta===h.pregunta),'Pregunta existente '+h.id);
  cat.horizontes_abiertos.push({...h,ambito,estado:'pendiente',tipo:'investigacion',voz:'nuestra'});
  for(const a of vinculos)unir('horizonte:'+h.id,a,rel(a),{estado:'propuesto'});
 }
 for(const [i,k] of notas.entries())unir('horizonte:'+ed.interrogantes[[2,3,3,5,1,6][i]].id,k,'REMITE_A',{rol:'Nota de lectura'});
}
export function proyectar(base,bruto,ev,ma,mod){
 const [x,raw]=structuredClone([base,bruto]),previo=lector(x,mod);
 const par=p=>x.tags.parrafos.find(v=>v.parrafo===p),filas=[],tags=[];
 for(const t of ed.cambios){
  const u=previo.SUB[t.id],texto=previo.texto(t.id,'es');
  ok(texto.includes(t.antes)&&x.textRaw.split(t.antes).length===2,'Revisar castellano de §'+t.p+' · '+t.id);
  x.textRaw=x.textRaw.replace(t.antes,t.despues);
  for(const k of ['inicio','fin'])if(t[k])u.es_ancla[k]=t[k];
  if(t.intro){
   u.intro=t.intro;
   const at=raw.red.atributos.find(a=>a.id===sub(t.id));
   if(at)at.props.intro=t.intro;
   else raw.red.atributos.push({id:sub(t.id),props:{intro:t.intro}});
  }
  if(editables.includes(t.id))filas.push({id:t.id,ancla:JSON.stringify(u.es_ancla),intro:u.intro});
 }
 // Las etiquetas de párrafo no deciden por sí solas el sentido de cada uso.
 let delta=0;
 for(const p of [25,26,28,39]){
  const a=par(p).conceptos,prev=a.length;
  const b=a.filter(t=>t.c!=='ergon_obra');
  if(!b.some(t=>t.c==='ergon'))b.push({c:'ergon',n:'presente'});
  if(p<27&&!b.some(t=>t.c==='ergon_funcion'))b.push({c:'ergon_funcion',n:'central'});
  par(p).conceptos=b;delta+=b.length-prev;
 }
 for(const [id,c] of [['1097b22-25','ergon_funcion'],['1097b25-28','ergon_funcion'],['1097b28-33','ergon_funcion'],['1098a29-32','ergon'],['1098a32-33','ergon'],['1100b11-15','ergon']]){
  const a=previo.SUB[id].conceptos_clave;
  if(a.includes(c)){ok(!a.includes('ergon_obra'),'Revisar doble etiqueta '+id);continue}
  const i=a.indexOf('ergon_obra');
  tags.push({id,orden:i<0?a.length:i,antes:i<0?null:'ergon_obra',despues:c});
  if(i<0){a.push(c);delta++}else a[i]=c;
 }
 for(const n of par(28).notas||[])if(n.bekker==='1098a29-32'&&n.voz==='textual')n.t=n.t.replace('para su obra','para su trabajo');
 const notas=ed.notas.map(([p,bekker,voz,t])=>{
  const ns=par(p).notas??=[];
  ok(!ns.some(n=>n.t===t),'Nota ya presente en §'+p);
  const k='nota:parrafo:'+p+':'+ns.length;ns.push({voz,bekker,t});return k;
 });
 const l=validarLectura(x,mod);
 for(const id of Object.keys(l.SUB)){
  const t=ed.cambios.find(v=>v.id===id),es=previo.texto(id,'es');
  ok(l.texto(id,'gr')===previo.texto(id,'gr')&&l.texto(id,'es')===(t?es.replace(t.antes,t.despues):es),'Límites alterados '+id);
 }
 ampliar(raw,notas,l,mod);
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 return {x,tags,delta,destino:{documentos:[raw,x.textRaw,x.tags.parrafos].map(t=>JSON.stringify(t)),filas}};
}
// Una arista por nota, otra por su remisión editorial y una por apertura de pregunta.
export const incrementoAristas=conexiones.length+ed.notas.length*2+ed.interrogantes.reduce((n,h)=>n+1+h.vinculos.length,0);
