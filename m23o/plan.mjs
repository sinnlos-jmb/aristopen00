import {readFileSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {proyectar as documentar} from '../m22c/evidencias.repository.mjs';
import {proyectar as manifestar} from '../m23b/manifestaciones.repository.mjs';
import {lector} from '../m23f/plan.mjs';
import {docs as anteriores,rel} from '../m23i/plan.mjs';
import * as K from '../m23k/plan.mjs';
export {rel};
export const docs=[...anteriores,'funcional'],cid='prohairesis',vida='1095b19-22';
export const PRE='0be6cb8f37bd823477ef40173076e1cacf36286c79a3d8c1a2b63418c436223f';
export const ed=JSON.parse(readFileSync(new URL('editorial.json',import.meta.url),'utf8'));
export const ambito='decision_vida',oc=k=>k==='vida'?K.oc('elegir'):'oc.proairesis.'+k;
export const term=t=>t===2?'lex.grc.proaireomai':ed.terminos[t].id;
export const uso='manifestacion:n16:decision',proposito='sentido:estatico:prohairesis:proposito';
const concepto='concepto:estatico:prohairesis';
export const conexiones=[
 [term(0),term(2),'REMITE_A','Nombre y verbo'],
 [term(0),concepto,'REMITE_A','Decisión'],
 [term(0),'lex.gr.haireo','SE_COMPARA_CON','Decidir y elegir'],
 [term(0),'lex.grc.hairetos','SE_COMPARA_CON','Lo elegible'],
 [term(0),'lex.grc.dioktos','SE_COMPARA_CON','Lo que merece buscarse'],
 [term(1),oc('proposito'),'CONTIENE_OCURRENCIA','Propósito inicial'],
 [oc('accion'),oc('conocimiento'),'REMITE_A','De I.1 a I.4'],
 [oc('conocimiento'),oc('fin'),'REMITE_A','Del bien al fin'],
 [oc('fin'),oc('proposito'),'REMITE_A','El propósito de la investigación'],
 [oc('fin'),oc('accion'),'RETOMA','Acción y decisión'],
 [oc('fin'),'oc.n06.felicidad','SE_COMPARA_CON','Decidir y elegir la felicidad'],
 [oc('conocimiento'),'concepto:estatico:orexis','SE_COMPARA_CON','ὀρέγεται · conexión en estudio'],
 [oc('proposito'),proposito,'TIENE_SENTIDO','Propósito de investigación'],
 [oc('vida'),oc('fin'),'SE_COMPARA_CON','Vida y fin · hipótesis'],
 [oc('movimiento'),uso,'REMITE_A','Ejemplo corporal'],
 [oc('movimiento'),'evidencia:n16:5','FUNDAMENTADO_EN','Decisión e impulsos'],
 [oc('movimiento'),'oc.logos.escucha','SE_COMPARA_CON','Conflicto y escucha']
];
export function ajustarK(){
 const k=structuredClone(K.ed),c=k.cambios[2],t=ed.cambios[2];
 c.es=c.es.replace(t.antes,t.despues);
 c.intro=c.intro.replace('Al elegir','Al decidirse por');
 k.traduccion=k.traduccion.replace('«elegir»','«decidirse por»');
 k.lectura=k.lectura.replace('«al elegir»','«al decidirse por»');
 Object.assign(k.proposiciones.find(p=>p.id==='elegir'),{verbo:'se decide por',formulacion:'La mayoría se decide por una vida de bestias.'});
 const h=id=>k.interrogantes.find(h=>h.id===id);
 Object.assign(h('h_amar_elegir'),{titulo_breve:'Amar una forma de vida y decidirse por ella',pregunta:'¿Qué relación existe entre amar una forma de vida y decidirse por ella?'});
 h('h_vida_bestias').pregunta=h('h_vida_bestias').pregunta.replace('para elegir','para decidirse por');
 h('h_vidas_felicidad').pregunta=h('h_vidas_felicidad').pregunta.replace('que elige','por la que se decide');
 return k;
}
function actualizarK(raw,l,par){
 const k=ajustarK(),u=l.SUB[vida],intro=k.cambios[2].intro;
 ok(u.intro===K.ed.cambios[2].intro,'Revisar introducción de §10');
 u.intro=intro;
 const attrs=raw.red.atributos.filter(a=>a.id==='subunidad:'+vida&&a.props.intro===K.ed.cambios[2].intro);
 ok(attrs.length===1,'Introducción de §10 en la red');attrs[0].props.intro=intro;
 const cambios=new Map([[K.ed.lectura,k.lectura],[K.ed.traduccion,k.traduccion],[K.ed.cambios[2].intro,intro]]);
 for(const n of par(10).notas)if(cambios.has(n.t))n.t=cambios.get(n.t);
 for(const t of cambios.values())ok(par(10).notas.some(v=>v.t===t),'Falta una nota revisada de §10');
 for(const n of raw.red.nodos){
  if(n.props.analisis===K.ed.lectura)n.props.analisis=k.lectura;
 }
 const props=id=>raw.red.nodos.find(n=>n.id===id).props;
 Object.assign(props(term(2)),{glosa:'decidir · decidirse por',descripcion:'En §10 los muchos se deciden por una forma de vida. En §50 decidimos mover los miembros del cuerpo. El alcance técnico de cada uso queda abierto.'});
 const p=k.proposiciones.find(p=>p.id==='elegir');
 Object.assign(props(K.prop('elegir')),{titulo:p.formulacion,formulacion:p.formulacion,verbo:p.verbo});
 for(const h of k.interrogantes){
  const prev=raw.catalogo.horizontes_abiertos.find(v=>v.id===h.id);
  ok(prev&&prev.pregunta===K.ed.interrogantes.find(v=>v.id===h.id).pregunta,'Pregunta de §10 alterada '+h.id);
  Object.assign(prev,{pregunta:h.pregunta,titulo_breve:h.titulo_breve});
 }
}
function ampliar(raw,l,mod,notas){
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
  ok(!nodos.some(v=>[v.props.lema,v.props.texto].includes(t.titulo)),'Revisar término existente '+t.titulo);
  nodo(id,t.categoria?'Lexema':'Sintagma',{...t,...(t.categoria?{lema:t.titulo,alternativas:ed.alternativas}:{texto:t.titulo,tipo:'sintagma preposicional'})});
 }
 for(const o of ed.ocurrencias){
  const k=oc(o.id),gr=l.texto(o.s,'gr'),p=l.lib.passages[o.s],t=term(o.t);
  ok(['es','gr'].every(lang=>p[lang].length===1&&p[lang][0].paragraph===o.p),'Localización incorrecta '+k);
  const normal=s=>mod.normalizeWithOffsets(s).value;
  ok(normal(gr).split(normal(o.contexto)).length===2&&o.contexto.includes(o.forma),'Cita ausente o ambigua '+k);
  ok(l.texto(o.s,'es').includes(o.glosa),'Glosa ausente '+k);
  const v={titulo:o.forma,forma:o.forma,contexto:o.contexto,glosa:o.glosa,analisis:o.analisis,subunidad:o.s,parrafo:o.p,estado:'lectura',lexemaId:t};
  if(o.id==='vida'){
   const viejo=nodos.find(n=>n.id===k);
   ok(viejo?.props.lexemaId===t&&viejo.props.forma===o.forma,'Revisar participio de §10');
   Object.assign(viejo.props,v);continue;
  }
  nodo(k,'Ocurrencia',v);unir(k,t,'TIENE_LEXEMA');unir(k,'subunidad:'+o.s,'LOCALIZADO_EN');
 }
 for(const [de,a,r,rol] of conexiones)unir(de,a,r,{rol});
 for(const {vinculos,...h} of ed.interrogantes){
  ok(!cat.horizontes_abiertos.some(v=>v.id===h.id||v.pregunta===h.pregunta),'Pregunta repetida '+h.id);
  cat.horizontes_abiertos.push({...h,ambito,estado:'pendiente',tipo:'investigacion',voz:'nuestra'});
  for(const a of vinculos)unir('horizonte:'+h.id,a,rel(a),{estado:'propuesto'});
 }
 for(const [idx,id] of notas)unir('horizonte:'+ed.interrogantes[idx].id,id,'REMITE_A',{rol:'Nota de lectura'});
}
export function proyectar(base,bruto,ev,m,mod,ss){
 const [x,raw,ma,sent]=structuredClone([base,bruto,m,ss]);
 const l=lector(x,mod),par=p=>x.tags.parrafos.find(t=>t.parrafo===p);
 const todos=xs=>xs.flatMap(v=>[v,...todos(v.hijos||[])]);
 const c=todos(x.estatico.raices).find(z=>z.id===cid),f=todos(x.funcional.categorias).find(z=>z.id===cid);
 ok(c.label==='Elección'&&f.label==='Elección'&&sha(x.funcional)==='a67e3541d7df889ddded2c8f64e5f8e0a641509ca26e43a581c37e52aa6e5c82','Revisar catálogos de προαίρεσις');
 c.label=f.label='Decisión';
 c.def=c.def+' Otras denominaciones en castellano son «elección deliberada» y «elección racional».';
 f.def='Decisión y deliberación en el origen de la acción.';
 const s=ed.proposito,orden=c.sentidos.length,id=Math.max(...sent.sentidos.map(x=>x.id))+1;
 ok(['deseo','principio'].every(id=>c.sentidos.some(z=>z.id===id))&&!c.sentidos.some(z=>z.id===s.id)&&sent.vinculos.filter(v=>v.concepto_id===cid).length===orden,'Revisar sentidos de προαίρεσις');
 const sentido={id,etiqueta:s.label,definicion:s.definicion};
 const vinculo={concepto_id:cid,clave_local:s.id,sentido_id:id,orden,referencia:s.ref,voz:'nuestra',ancla:null,ver_destino:null,en_destino:null};
 sent.sentidos.push(sentido);sent.vinculos.push(vinculo);
 sent.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
 c.sentidos.push({id:s.id,label:s.label,def:s.definicion,ref:s.ref,voz:'nuestra'});
 const subunidad_conceptos=[],etiquetas=[];
 for(const o of ed.ocurrencias){
  const sub=l.SUB[o.s],a=sub.conceptos_clave,ps=par(o.p).conceptos;
  if(!a.includes(cid)){subunidad_conceptos.push({subunidad_id:o.s,orden:a.length,concepto_id:cid});a.push(cid)}
  if(!ps.some(v=>v.c===cid)){
   ps.push({c:cid,n:'presente',...(o.p===46?{s:s.id}:{})});etiquetas.push(o.p);
  }
 }
 for(const t of ed.cambios){
  ok(x.textRaw.split(t.antes).length===2&&l.texto(t.id,'es').includes(t.antes),'Revisar traducción de §'+t.p);
  x.textRaw=x.textRaw.replace(t.antes,t.despues);
 }
 actualizarK(raw,l,par);
 for(const n of par(1).notas)n.t=n.t.replace('acción y elección (el actuar)','acción y decisión (el actuar)');
 for(const n of par(8).notas)n.t=n.t.replace('todo conocimiento (γνῶσις) y toda elección','todo conocimiento (γνῶσις) y toda decisión');
 const notas=[];
 for(const [idx,p,bekker,t,voz] of [[0,8,'1095a14-17',ed.camino],[3,10,vida,ed.lectura],[2,22,'1097a18-22',ed.distincion,'traduccion'],[0,46,'1102a12-13',ed.propositoNota,'traduccion'],[5,50,'1102b18-21',ed.nota]]){
  const ns=par(p).notas??=[];
  ok(!ns.some(n=>n.t===t),'Nota repetida en §'+p);
  notas.push([idx,'nota:parrafo:'+p+':'+ns.length]);ns.push({voz:voz||'nuestra',bekker,t});
 }
 const nucleo_id='n16',evidencia_id=ev.vinculos.find(v=>v.nucleo_id===nucleo_id&&v.orden===5)?.evidencia_id;
 const ev50=ev.evidencias.find(v=>v.id===evidencia_id);
 ok(ev50?.subunidad_id==='1102b18-21'&&ev50.gr_ancla.includes('προαιρουμένων'),'Falta el apoyo de §50 en n16');
 const u={id:'ma0077',nucleo_id,clave_local:'decision',concepto_id:cid,sentido_clave:null,evidencia_id,ancla:'προαιρουμένων',expreso:1,papel_local:'analogia',determinacion:'En el ejemplo corporal decidimos mover los miembros a la derecha. La comparación con el conflicto del alma plantea hasta dónde puede extenderse la analogía. El sentido técnico queda abierto.',funcion_sintactica:null,justificacion_implicito:null,sentido_candidato:null,orden:ma.manifestaciones.filter(v=>v.nucleo_id===nucleo_id).length};
 ok(!ma.manifestaciones.some(a=>a.id===u.id||a.nucleo_id===nucleo_id&&a.concepto_id===cid),'Manifestación duplicada');
 ma.manifestaciones.push(u);ma.manifestaciones.sort((a,b)=>a.nucleo_id.localeCompare(b.nucleo_id)||a.orden-b.orden);
 const actual=lector(x,mod);
 for(const id of Object.keys(l.SUB)){
  const t=ed.cambios.find(t=>t.id===id),es=l.texto(id,'es');
  ok(actual.texto(id,'gr')===l.texto(id,'gr')&&actual.texto(id,'es')===(t?es.replace(t.antes,t.despues):es),'Revisar límites de '+id);
 }
 ampliar(raw,actual,mod,notas);
 raw.texto=raw.catalogo.texto.sha256=sha(x.textRaw);
 raw.baseEditada=sha({...x,m1:undefined});
 x.m1=documentar(manifestar(raw,ma),ev,x.tags.unidades);
 const altas={sentidos:[sentido],concepto_sentido:[vinculo],subunidad_conceptos,manifestaciones:[u]};
 const destino={documentos:[raw,x.textRaw,x.tags.parrafos,x.funcional].map(v=>JSON.stringify(v)),intro:l.SUB[vida].intro,label:c.label,def:c.def};
 return {x,ev,ma,sent,altas,destino,etiquetas};
}
