// 21.4c · La IA selecciona identidades existentes, nunca crea relaciones.
import {sheetBranch,visiblePaseoExploration} from './paseoExploration.js';
export const CURATION_VERSION='agora.paseo-curation.v1';
export const MAX_CURATED_SHEETS=5;
const fail=()=>{throw Error('La selección de IA no coincide con las fichas y relaciones verificadas.');};
const sortId=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
export function curationPacket(graph,exploration){
 if(!exploration||exploration.sheetWarning)throw Error('No hay un catálogo de fichas compatible.');
 const edges=[...new Map(graph.nodes.flatMap(n=>sheetBranch(exploration,n.id)).map(e=>[e.id,e])).values()].sort(sortId);
 const ids=new Set(edges.flatMap(e=>[e.source,e.target]));
 const sheets=[...exploration.nodes.values()].filter(n=>n.kind==='ficha'&&ids.has(n.id)).sort(sortId);
 return {schema:CURATION_VERSION,revision:graph.revision,textHash:graph.textHash,catalogRevision:graph.catalogRevision,themeId:graph.themeId,maxSheets:MAX_CURATED_SHEETS,
  steps:graph.nodes.map(n=>({id:n.id,kind:n.kind,focus:n.focus,question:n.question,formulation:n.formulation,limit:n.limit})),
  sheets:sheets.map(n=>({id:n.id,title:n.label,intro:n.intro,references:n.references,state:n.state})),
  edges:edges.map(e=>({id:e.id,source:e.source,target:e.target,kind:e.kind,label:e.label,reference:e.reference??null,justification:e.justification??null,state:e.state??null}))};
}
export function validateCuration(packet,selection){
 if(!selection||Array.isArray(selection)||Object.keys(selection).sort().join(',')!=='edgeIds,sheets'||!Array.isArray(selection.sheets)||!Array.isArray(selection.edgeIds)||selection.sheets.length>packet.maxSheets||selection.edgeIds.length>packet.edges.length)fail();
 const candidates=new Set(packet.sheets.map(n=>n.id)), edges=new Map(packet.edges.map(e=>[e.id,e])), base=new Set(packet.steps.map(n=>n.id));
 const ids=new Set();for(const s of selection.sheets){if(!s||Object.keys(s).sort().join(',')!=='id,reason'||!candidates.has(s.id)||ids.has(s.id)||typeof s.reason!=='string'||!s.reason.trim()||s.reason.length>600)fail();ids.add(s.id);}
 const edgeIds=new Set(selection.edgeIds);if(edgeIds.size!==selection.edgeIds.length)fail();
 const admitted=new Set([...base,...ids]), chosen=[];
 for(const id of edgeIds){const e=edges.get(id);if(!e||!admitted.has(e.source)||!admitted.has(e.target))fail();chosen.push(e);}
 // Cada ficha debe ser alcanzable en hasta dos saltos de algún paso original,
 // por las aristas efectivamente seleccionadas (no por el grafo candidato completo).
 const distance=new Map([...base].map(id=>[id,0]));let queue=[...base];
 while(queue.length){const id=queue.shift(),d=distance.get(id);if(d===2)continue;for(const e of chosen){const other=e.source===id?e.target:e.target===id?e.source:null;if(other&&!distance.has(other)){distance.set(other,d+1);queue.push(other);}}}
 if([...ids].some(id=>!distance.has(id)))fail();
 return {sheets:selection.sheets.map(s=>({id:s.id,reason:s.reason.trim()})),edgeIds:[...edgeIds]};
}
export function curatedVisibility(exploration,opened,selection){
 const active=new Map(opened);if(selection)active.set('seleccion-ia',selection.edgeIds);
 return visiblePaseoExploration(exploration,active);
}
