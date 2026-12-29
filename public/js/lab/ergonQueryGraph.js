// 22.7b.4a · Proyección consultable de un catálogo ya verificado. Sin escrituras.
import {addBookContext} from './bookContext.js';
import {projectErgonSheet} from './ergonComparativeSheet.js';
const labels={ficha:'Ficha',articulacion:'Articulacion',proposicion:'Proposicion',nucleo:'Nucleo',nexo:'Nexo'};
const componentTypes={miembro:'MIEMBRO_GRAMATICAL',pronombre:'PRONOMBRE',complemento:'COMPLEMENTO',sujeto:'SUJETO',nucleo:'NUCLEO_GRAMATICAL',atributo:'ATRIBUTO',complemento_nombre:'COMPLEMENTO_NOMBRE',determinante:'DETERMINANTE',modificador:'MODIFICADOR',termino:'TERMINO',predicado:'PREDICADO',auxiliar:'AUXILIAR',clitico:'CLITICO',relativo:'RELATIVO',complemento_directo:'COMPLEMENTO_DIRECTO',alternativa:'ALTERNATIVA',conector:'CONECTOR',negador:'NEGADOR',alcance:'ALCANCE'};
export const NODE_LABELS=['Libro','Macrounidad','Ficha','Articulacion','Proposicion','Nucleo','Nexo','Lexema','Sintagma','Ocurrencia','Fuente','Evidencia','Subunidad','Momento','Unidad','Manifestacion','Concepto','Sentido'];
export const REL_TYPES=['CONTIENE_MACROUNIDAD','CONTIENE_UNIDAD','SUBFICHA','USA_ARTICULACION','REMITE_A_NUCLEO','CONTIENE_PROPOSICION','CONTIENE_NEXO','ENTRADA','SALIDA','SUJETO','SEGUNDO_MIEMBRO','PREDICADO','USA_LEXEMA','TIENE_LEXEMA','ALINEADO_CON','FUNDAMENTADO_EN','PROCEDE_DE','LOCALIZADO_EN','CONTIENE_MOMENTO','CONTIENE_SUBUNIDAD','CONTIENE_MANIFESTACION','MANIFIESTA','TIENE_SENTIDO','RELACION_CONTEXTUAL','REUTILIZA_MANIFESTACION',...new Set(Object.values(componentTypes))];
const identity=(...parts)=>JSON.stringify(parts);
export function buildErgonQueryGraph(net,{scope='catalogo',state}={}){
 if(!['catalogo','visible'].includes(scope))throw Error('Ámbito desconocido.');
 if(scope==='visible'&&(!state||!(state.expanded instanceof Set)))throw Error('Falta el estado del grafo.');
 const m=net.argument,nodes=new Map(),edges=new Map();
 const projection=scope==='visible'?projectErgonSheet(net,state.expanded,{semantic:state.semantic}):null;
 const node=(key,label,props,graphId=null)=>{if(!nodes.has(key))nodes.set(key,{key,label,props,graphId});return key;};
 const edge=(from,to,type,props={},key=identity(from,to,type,props))=>{if(!nodes.has(from)||!nodes.has(to))throw Error('Extremo no resuelto: '+key);if(!edges.has(key))edges.set(key,{key,from,to,type,props});};
 for(const n of net.nodes.values()){
  if(projection&&!projection.nodes.has(n.id))continue;
  const r=n.record,p=n.kind==='proposicion'?r.p:r;
  const props={id:n.kind==='nucleo'?r.id:n.id,titulo:n.label};
  if(n.kind==='proposicion')Object.assign(props,{...(p.corchetes!==undefined?{corchetes:p.corchetes?'sí':'no'}:{}),formulacion:p.formulacion,modalidad:p.forma.modalidad,polaridad:p.forma.polaridad,alcance:p.forma.alcance,voz:p.voz,fuenteId:r.sourceId,estado:p.estado,limite:p.limite});
  if(n.kind==='ficha')Object.assign(props,{fuenteId:r.fuenteId,interpretacion:r.interpretacion,limite:r.limite,...(m.estudio&&n.id==='ficha.ergon.texto'?{hipotesis:m.estudio.hipotesis,pregunta:m.estudio.pregunta,estado_hipotesis:'abierta'}:{})});
  if(n.kind==='articulacion')Object.assign(props,{tipo:r.tipo,fuenteId:r.fuenteId,alcance:r.alcance,limite:r.limite,estado:r.estado,pendiente:r.pendiente??null});
  if(n.kind==='nucleo')Object.assign(props,{formulacion:r.formulacion,voz:r.voz,estado:r.estado,limite:r.limite});
  if(n.kind==='nexo')Object.assign(props,{tipo:r.tipo,articulacionId:n.articulationId,desde:[...r.desde],hacia:r.hacia,justificacion:r.justificacion,estado:'propuesto'});
  node(n.id,labels[n.kind],props,n.id);
 }
 for(const e of net.edges.values()){
  if(projection&&!projection.edges.has(e.id))continue;
  const from=net.nodes.get(e.source).kind,to=net.nodes.get(e.target).kind;
  const type=e.kind==='entrada'?'ENTRADA':e.kind==='salida'?'SALIDA':from==='ficha'?({ficha:'SUBFICHA',articulacion:'USA_ARTICULACION',nucleo:'REMITE_A_NUCLEO'})[to]:to==='nexo'?'CONTIENE_NEXO':'CONTIENE_PROPOSICION';
  if(!type)throw Error('Arista de ficha no reconocida.');
  const nexo=from==='nexo'?net.nodes.get(e.source):to==='nexo'?net.nodes.get(e.target):null;
  const extra=nexo?{tipo:nexo.record.tipo,justificacion:nexo.record.justificacion,voz:'nuestra',estado:'propuesto'}:{};
  edge(e.source,e.target,type,{rol:e.codigo||e.label,scope:e.scope,...extra},e.id);
 }
 if(scope==='catalogo'){
  const g=m.grammar;
  for(const s of m.sources.values())node(s.id,'Fuente',{id:s.id,autor:s.autor,titulo:s.titulo,referencia:s.referencia,tipo:s.tipo,estado:s.estado??null});
  for(const l of g.lex.values())node(l.id,'Lexema',{...l});
  for(const o of g.occurrences.values())node(o.id,'Ocurrencia',{...o});
  for(const s of g.phrases.values())node(s.id,'Sintagma',{id:s.id,tipo:s.tipo,texto:g.surface(s.id),operador:s.operador??null,contraccion:s.contraccion??null});
  for(const o of g.occurrences.values())edge(o.id,o.lexemaId,'TIENE_LEXEMA');
  for(const s of g.phrases.values())for(const [orden,c] of s.componentes.entries())edge(s.id,c.refId,componentTypes[c.rol],{rol:c.rol,orden});
  const unit=net.base.unit;const unitKey='unidad:'+unit.id;node(unitKey,'Unidad',{id:unit.id,titulo:unit.titulo??unit.id});
  for(const mo of net.base.moments){const mk='momento:'+unit.id+':'+mo.id;node(mk,'Momento',{id:mo.id,titulo:mo.titulo,unidad:unit.id});edge(unitKey,mk,'CONTIENE_MOMENTO');for(const sid of mo.subs){const sub=unit.subunidades.find(s=>s.id===sid);const sk='subunidad:'+unit.id+':'+sid;node(sk,'Subunidad',{id:sid,titulo:sub?.titulo??sid,bekker:sub?.bekker??null});edge(mk,sk,'CONTIENE_SUBUNIDAD');}}
  for(const [id,r] of m.props){const p=r.p;edge(id,r.sourceId,'PROCEDE_DE');edge(id,p.forma.sujetoId,'SUJETO');edge(id,p.forma.predicadoId,'PREDICADO');if(p.forma.paraleloId)edge(id,p.forma.paraleloId,'SEGUNDO_MIEMBRO');const gr=g.byProp.get(id);
   // Índice derivado de ocurrencias/alineaciones, no equivalencia conceptual.
   for(const lid of gr.lexemaIds)edge(id,lid,'USA_LEXEMA',{castellano:gr.tokens.some(o=>o.lexemaId===lid),alineacion_griega:gr.aligns.some(a=>a.lexemaGrId===lid)});
   for(const a of gr.aligns)edge(a.ocurrenciaId,a.lexemaGrId,'ALINEADO_CON',{formaGr:a.formaGr,evidencia:a.evidencia});
   for(const [i,s] of r.supports.entries()){
    const ek='evidencia:'+id+':'+i;
    if(s.bibliografico){node(ek,'Evidencia',{id:ek,tipo:'bibliografica',localizador:s.localizador,fuenteId:r.sourceId});edge(ek,r.sourceId,'PROCEDE_DE');}
    else{node(ek,'Evidencia',{id:ek,tipo:'textual',subunidad:s.sub.id,parrafo:s.evidence.parrafo_local,gr_ancla:s.evidence.gr_ancla,es:s.passage.es,gr:s.passage.gr});edge(ek,'subunidad:'+unit.id+':'+s.sub.id,'LOCALIZADO_EN');}
    edge(id,ek,'FUNDAMENTADO_EN');
   }
  }
  for(const a of m.articulations.values())edge(a.id,a.fuenteId,'PROCEDE_DE');
  for(const f of net.sheets.values())if(f.fuenteId)edge(f.id,f.fuenteId,'PROCEDE_DE');
  for(const n of net.nodes.values())if(n.kind==='nucleo'){
   const r=n.record;for(const [i,e] of (r.evidencias||[]).entries()){const ek='evidencia:'+n.id+':'+i,passage=net.base.documentary.passages.get(e.subunidad);node(ek,'Evidencia',{id:ek,tipo:'textual',subunidad:e.subunidad,parrafo:e.parrafo_local,gr_ancla:e.gr_ancla,es:passage?.es??null,gr:passage?.gr??null});edge(n.id,ek,'FUNDAMENTADO_EN');const sk='subunidad:'+e.unidad+':'+e.subunidad;if(e.unidad!==unit.id){const t=net.base.structure?.subs.get(e.subunidad);node(sk,'Subunidad',{id:e.subunidad,titulo:t?.titulo??e.subunidad,bekker:t?.bekker??null,unidad:e.unidad});}edge(ek,sk,'LOCALIZADO_EN');}
   for(const man of r.manifestaciones||[]){const mk='manifestacion:'+r.id+':'+man.id,ck='concepto:'+man.concepto,c=net.base.documentary.check.concepts.get(man.concepto);if(!c)throw Error('Concepto no resuelto.');node(mk,'Manifestacion',{...man,id:r.id+'/'+man.id});node(ck,'Concepto',{id:man.concepto,titulo:c.label??man.concepto});edge(n.id,mk,'CONTIENE_MANIFESTACION');edge(mk,ck,'MANIFIESTA');if(man.sentido!=null){const sk='sentido:'+man.concepto+':'+man.sentido;node(sk,'Sentido',{id:man.sentido,conceptoId:man.concepto});edge(mk,sk,'TIENE_SENTIDO');}}
   for(const rel of r.relaciones||[])edge('manifestacion:'+r.id+':'+rel.de,'manifestacion:'+r.id+':'+rel.a,'RELACION_CONTEXTUAL',{...rel});
  }
  for(const [id,r] of m.props)if(r.original)for(const mid of r.p.manifestaciones||[])edge(id,'manifestacion:n02:'+mid,'REUTILIZA_MANIFESTACION');
 }
 const graph={nodes,edges,scope,revision:m.revision,textHash:m.textHash};
 return projection?graph:addBookContext(graph,net.base.structure,net.base.documentary.check.nodes?.values()||[],'ergon');
}
