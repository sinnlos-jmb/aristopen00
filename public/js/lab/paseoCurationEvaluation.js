// N1-U.21.4d · Comparación descriptiva de las fichas y aristas del expediente.
// La proximidad y la coincidencia de apoyos no miden verdad ni pertinencia filosófica.
import {validateCuration,CURATION_VERSION} from './paseoCuration.js';
export const EVALUATION_VERSION='agora.paseo-curation-evaluation.v1';
export const REVIEW_OPTIONS=Object.freeze([
 ['','Sin evaluar'],['fundamental','Fundamental para este paseo'],['complementaria','Complementaria'],
 ['lejana','Interesante, requiere contexto'],['redundante','Redundante para este paseo'],['impertinente','No pertinente para este paseo']
]);
const compare=(a,b)=>a<b?-1:a>b?1:0;
const sorted=xs=>[...new Set(xs)].sort(compare);
const finite=n=>Number.isFinite(n)&&n>=0?n:null;
function measure(packet,sheetIds,edgeIds){
 const included=new Set(sheetIds),steps=new Set(packet.steps.map(s=>s.id));
 const edges=packet.edges.filter(e=>edgeIds.has(e.id)&&((steps.has(e.source)||included.has(e.source))&&(steps.has(e.target)||included.has(e.target))));
 const adjacency=new Map(),supportRefs=new Map();
 const link=(from,to)=>{if(!adjacency.has(from))adjacency.set(from,new Set());adjacency.get(from).add(to);};
 for(const e of edges){
  link(e.source,e.target);link(e.target,e.source);
  if(e.kind==='apoyo'){
   const fid=included.has(e.target)?e.target:e.source;
   if(!supportRefs.has(fid))supportRefs.set(fid,new Set());
   for(const ref of String(e.reference??'').split(';').map(x=>x.trim()).filter(Boolean))supportRefs.get(fid).add(ref);
  }
 }
 const min=new Map();
 const perStep=packet.steps.map(step=>{
  const direct=new Set([...(adjacency.get(step.id)||[])].filter(id=>included.has(id))),second=new Set();
  for(const id of direct)for(const neighbor of adjacency.get(id)||[])if(included.has(neighbor)&&!direct.has(neighbor))second.add(neighbor);
  for(const id of direct)min.set(id,1);
  for(const id of second)if(!min.has(id))min.set(id,2);
  return {id:step.id,direct:sorted(direct),second:sorted(second)};
 });
 const sheetDistances=sorted(included).map(id=>({id,distance:min.get(id)??null}));
 const overlap=[];
 for(const [i,a] of sheetDistances.entries())for(const b of sheetDistances.slice(i+1)){
  const refs=sorted([...(supportRefs.get(a.id)||[])].filter(ref=>supportRefs.get(b.id)?.has(ref)));
  if(refs.length)overlap.push({a:a.id,b:b.id,references:refs});
 }
 return {sheets:included.size,edges:edges.length,sheetIds:sorted(included),edgeIds:edges.map(e=>e.id).sort(compare),
  coveredSteps:perStep.filter(s=>s.direct.length+s.second.length>0).length,directSteps:perStep.filter(s=>s.direct.length>0).length,
  oneHop:sheetDistances.filter(s=>s.distance===1).length,twoHops:sheetDistances.filter(s=>s.distance===2).length,
  withoutPath:sheetDistances.filter(s=>s.distance===null).length,perStep,sheetDistances,sharedSupportPairs:overlap};
}
export function evaluatePaseoCuration(packet,result,editorial=null){
 if(packet.schema!==CURATION_VERSION||result?.schema!==CURATION_VERSION||!/^[a-f0-9]{64}$/.test(result.contextHash||''))throw Error('Expediente de selección no verificable.');
 const selection=validateCuration(packet,result.selection),candidateIds=new Set(packet.sheets.map(s=>s.id)),candidateEdges=new Set(packet.edges.map(e=>e.id));
 const chosen=new Set(selection.sheets.map(s=>s.id));
 const candidates=measure(packet,candidateIds,candidateEdges),curated=measure(packet,chosen,new Set(selection.edgeIds));
 let editorialSnapshot=null;
 if(editorial){
  const nodes=new Set(editorial.nodes),edges=new Set(editorial.edges);
  editorialSnapshot={...measure(packet,[...candidateIds].filter(id=>nodes.has(id)),new Set([...candidateEdges].filter(id=>edges.has(id)))),
   outsideCandidateSheets:[...nodes].filter(id=>id.startsWith('ficha:')&&!candidateIds.has(id)).length,
   concepts:[...nodes].filter(id=>id.startsWith('concepto:')).length};
 }
 const rows=packet.sheets.map(s=>({id:s.id,title:s.title,state:s.state,selected:chosen.has(s.id),reason:selection.sheets.find(x=>x.id===s.id)?.reason??null,
  candidateDistance:candidates.sheetDistances.find(x=>x.id===s.id)?.distance??null,
  curatedDistance:curated.sheetDistances.find(x=>x.id===s.id)?.distance??null}));
 return {schema:EVALUATION_VERSION,contextHash:result.contextHash,revision:packet.revision,textHash:packet.textHash,catalogRevision:packet.catalogRevision,
  themeId:packet.themeId,steps:packet.steps.map(({id,focus,kind,question})=>({id,focus,kind,question})),
  limits:{maxSheets:packet.maxSheets,maxHops:2},candidates,curated,editorial:editorialSnapshot,rows,
  omitted:rows.filter(r=>!r.selected).map(r=>r.id),model:{requested:result.requestedModel??null,reported:result.reportedModel??null,
   originalLatencyMs:finite(result.latencyMs),inputTokens:finite(result.usage?.prompt_tokens),outputTokens:finite(result.usage?.completion_tokens),
   reasoningTokens:finite(result.usage?.completion_tokens_details?.reasoning_tokens),reused:result.reused===true,noCandidates:result.noCandidates===true}};
}
// Evaluación explícita del lector; ausencia de juicio no equivale a impertinencia.
export function attachPaseoReview(report,ratings=new Map(),notes=''){
 const valid=new Set(REVIEW_OPTIONS.map(([id])=>id).filter(Boolean));
 return {...report,review:{ratings:report.rows.filter(r=>valid.has(ratings.get(r.id))).map(r=>({id:r.id,rating:ratings.get(r.id)})),
  notes:String(notes).slice(0,2000),state:'evaluacion_manual_no_aprobacion_editorial'}};
}
