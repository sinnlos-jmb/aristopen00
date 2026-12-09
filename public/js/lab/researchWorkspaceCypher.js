// N1-U.22.7a · Puente de identidades, no inferencia ni escritura de conocimiento.
import {changeWorkspace,workspaceVisible} from './researchWorkspace.js';
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const valid=id=>typeof id==='string'&&/^[A-Za-z0-9_.:-]{1,100}$/.test(id);
const uid=id=>valid(id)&&/^(estatico|funcional):[A-Za-z0-9_.-]+$/.test(id);
const continuation=(from,to)=>`MATCH (n:Nucleo)-[:CONTINUA_CON]->(s:Nucleo) WHERE n.id = '${from}'${to?` AND s.id = '${to}'`:''} RETURN n, s LIMIT 20`;
export function workspaceQueryTemplates(item,model){
 if(!item)return [];
 if(item.kind==='nucleo'&&valid(item.focus))return [
 ['Continuaciones',continuation(item.focus)],
 ['Relaciones contextuales',`MATCH (n:Nucleo)-[:CONTIENE]->(a:Manifestacion)-[:RELACION_CONTEXTUAL]->(b:Manifestacion) WHERE n.id = '${item.focus}' RETURN n, a, b LIMIT 20`],
 ['Evidencias',`MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia) WHERE n.id = '${item.focus}' RETURN n, e LIMIT 20`]];
 if(item.kind==='concepto'&&uid(item.uid))return [['Manifestaciones de este concepto',`MATCH (n:Nucleo)-[:CONTIENE]->(m:Manifestacion)-[:MANIFIESTA]->(c:Concepto) WHERE c.uid = '${item.uid}' RETURN n, m, c LIMIT 20`]];
 if(item.kind==='transicion'&&model.edges.get(item.id)===item){const a=model.nodes.get(item.source),b=model.nodes.get(item.target);if(a?.kind==='nucleo'&&b?.kind==='nucleo'&&valid(a.focus)&&valid(b.focus))return [['Esta transición dirigida',continuation(a.focus,b.focus)]];}
 return [];
}
// Los resultados vienen del intérprete local. Comprobar revisión e identidades exactas.
export function bridgeWorkspaceQuery(model,result){
 const i=model.identity;
 need(result?.schema==='agora.semantic-query.v1'&&i?.revision&&i.textHash&&i.catalogRevision&&result.revision_activa===i.revision&&result.sha256_activo===i.textHash&&result.sha256_esperado===i.textHash&&result.revision_catalogo===i.catalogRevision,'Consulta de otra revisión o sin huella textual verificada.');
 const kind=result.ast?.kind;need(['manifestaciones','relaciones','evidencias','continuaciones'].includes(kind)&&Array.isArray(result.rows),'Patrón sin puente al grafo.');
 const candidates=new Set();
 const nucleus=n=>{const id=`nucleo:${n?.id}`,v=model.nodes.get(id);need(v?.kind==='nucleo'&&v.focus===n.id&&v.formulation===n.formulacion,'Núcleo del resultado no resuelto exactamente.');return id;};
 const concept=c=>{const id=`concepto:${c}`,v=model.nodes.get(id);need(v?.kind==='concepto'&&v.uid===c,'Concepto del resultado no resuelto exactamente.');return id;};
 const manifest=(n,m)=>{need(m?.uid===`${n.focus}/${m.id}`,'Identidad de manifestación incompatible.');const c=concept(m.concepto),e=model.edges.get(`manifestacion:${n.id}:${m.concepto}`);need(e?.kind==='documental'&&e.source===n.id&&e.target===c,'Falta la proyección documental registrada.');return c;};
 const rows=result.rows.map((r,index)=>{
  const n=nucleus(r.n),node=model.nodes.get(n),ids=[n],matchedEdges=[];let path='',note='';
  if(kind==='continuaciones'){
   const s=nucleus(r.s),t=r.transicion,id=`transicion:${r.n.id}:${r.s.id}`,e=model.edges.get(id);
   need(t?.de===r.n.id&&t.a===r.s.id&&e?.kind==='transicion'&&e.source===n&&e.target===s&&e.label===t.tipo?.replaceAll('_',' ')&&e.justification===t.justificacion,'Transición no registrada exactamente en el grafo.');
   ids.push(s);matchedEdges.push(id);path=`${r.n.id} → ${t.tipo} → ${r.s.id}`;note='Transición editorial dirigida; no es una deducción.';
  }else if(kind==='manifestaciones'){
   const c=manifest(node,r.m);need(r.c?.uid===r.m.concepto,'Concepto de manifestación incompatible.');ids.push(c);matchedEdges.push(`manifestacion:${n}:${r.m.concepto}`);path=`${r.n.id} → CONTIENE → ${r.m.uid} → MANIFIESTA → ${r.c.uid}`;note='La manifestación contextual queda en el resultado; en el grafo principal se proyecta su apoyo documental registrado.';
  }else if(kind==='relaciones'){
   const a=manifest(node,r.a),b=manifest(node,r.b);need(r.relacion?.de===r.a.id&&r.relacion.a===r.b.id,'Extremos de relación contextual incompatibles.');ids.push(a,b);matchedEdges.push(`manifestacion:${n}:${r.a.concepto}`,`manifestacion:${n}:${r.b.concepto}`);path=`${r.a.uid} → ${r.relacion.rel} → ${r.b.uid}`;note='Relación entre manifestaciones en este núcleo. No se crea una arista entre conceptos generales.';
  }else{
   need(typeof r.e?.uid==='string'&&r.e.uid.startsWith(`${r.n.id}/e`),'Identidad de evidencia incompatible.');path=`${r.n.id} → FUNDAMENTADO_EN → ${r.e.uid}`;note='La evidencia permanece en el resultado y en la lectura del núcleo, no como nodo autónomo.';
  }
  const nodeIds=[...new Set(ids)];nodeIds.forEach(id=>candidates.add(id));
  return {index,nodeIds,matchedEdges:[...new Set(matchedEdges)],path,note,record:r};
 });
 return {result,rows,candidateIds:[...candidates]};
}
// Previsualización sobre la selección actual, con la misma proyección que el visor.
export function planWorkspaceQuery(model,selected,bridge,chosen,project=s=>workspaceVisible(model,s)){
 const allowed=new Set(bridge.candidateIds),ids=[...new Set(chosen)];
 need(ids.every(id=>allowed.has(id)),'El nodo no pertenece al resultado de la consulta.');
 const next=changeWorkspace(model,selected,'add',ids),before=project(selected),after=project(next);
 const diff=(a,b)=>[...a].filter(id=>!b.has(id));
 const matched=new Set(bridge.rows.flatMap(r=>r.matchedEdges));
 const addedEdges=diff(after.edges,before.edges);
 return {next,addedNodes:diff(next,selected),addedEdges,matchedEdges:addedEdges.filter(id=>matched.has(id)),otherEdges:addedEdges.filter(id=>!matched.has(id)),removedVisibleEdges:diff(before.edges,after.edges)};
}
