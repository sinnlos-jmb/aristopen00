// N1-U.22.5b · Caminos acotados por identidades registradas; nunca nuevas aristas.
import {changeWorkspace,workspaceVisible} from './researchWorkspace.js';
export const LANDMARKS=Object.freeze([
 {id:'phusis',label:'Phúsis · naturaleza',role:'esencial',uids:['estatico:phusis'],greek:['φύσις']},
 {id:'theion',label:'Theîon · lo divino',role:'esencial',uids:['estatico:theion'],greek:['θεῖον','τὸ θεῖον']},
 {id:'alma',label:'Alma · psychḗ',role:'nexo',uids:['estatico:psyche','estatico:psuche','estatico:alma'],greek:['ψυχή']},
 {id:'bien',label:'Bien · agathón',role:'nexo',uids:['estatico:agathon'],greek:['ἀγαθόν','τὸ ἀγαθόν']}
]);
const norm=x=>String(x??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ς/g,'σ').replace(/\s/g,'');
export function landmarkInventory(model){
 return LANDMARKS.map(l=>{
  const staticNodes=[...model.nodes.values()].filter(n=>n.kind==='concepto'&&n.tree==='estatico');
  const exact=staticNodes.filter(n=>l.uids.includes(n.uid));
  const candidates=exact.length?exact:staticNodes.filter(n=>l.greek.some(g=>norm(g)===norm(n.gr)));
  return {...l,candidates};
 });
}
export function landmarkSenses(model,id){
 const n=model.nodes.get(id);if(n?.kind!=='concepto')return [];
 return (Array.isArray(n.source?.sentidos)?n.source.sentidos:[]).filter(s=>typeof s.id==='string'&&s.id).map(s=>({id:s.id,label:s.label||s.id,definition:s.def||s.descripcion||''}));
}
// La arista documental agrupa manifestaciones. Solo un sentido expreso en sus datos
// permite restringir el paso; no se infiere el sentido por el nombre de una arista.
export function senseProof(model,edge,target,sense){
 if(!sense||!edge)return [];
 if(edge.kind==='remision'&&edge.target===target&&edge.sense===sense)return [{kind:'remision',sense,source:edge.provenance||'funcional.remite_a'}];
 if(edge.kind!=='documental'||edge.target!==target||edge.id!==`manifestacion:${edge.source}:${model.nodes.get(target)?.uid}`)return [];
 const n=model.nodes.get(edge.source),uid=model.nodes.get(target)?.uid;
 if(n?.kind!=='nucleo')return [];
 return (n.manifestations||[]).filter(m=>m.concepto===uid&&m.sentido===sense&&n.evidence?.[m.evidencia]).map(m=>({kind:'manifestacion',sense,nucleus:n.focus,manifestation:m.id,determination:m.determinacion,reference:n.evidence[m.evidencia].subunidad,anchor:n.evidence[m.evidencia].gr_ancla,state:n.state,voice:n.voice}));
}
export function pathEdgeClass(e){
 if(e.kind==='transicion'||(e.kind==='conceptual'&&e.type==='arista_funcional'))return 'argumentativa';
 if(e.kind==='ficha-relacion')return 'editorial';
 if(e.kind==='remision'||e.kind==='identidad')return 'remision';
 if(e.kind==='documental'||e.kind==='apoyo')return 'documental';
 if(e.kind==='conceptual'&&e.type==='jerarquia')return 'estructural';
 return 'excluida'; // categoría explícita no es un puente de investigación por defecto
}
const costs={argumentativa:1,editorial:2,remision:3,documental:4,estructural:6};
export const PATH_LIMITS=Object.freeze({hops:8,states:12000});
export function findWorkspacePath(model,{start,target,sense='',end=null,structural=false}={}){
 const unavailable=(status,reason)=>({status,reason});
 if(!model.nodes.has(start)||!model.nodes.has(target)||start===target||end!=null&&(!model.nodes.has(end)||end===start||end===target))return unavailable('invalid','Elegí un origen y un nexo distintos; el destino opcional debe ser otro nodo.');
 if(sense&&!landmarkSenses(model,target).some(s=>s.id===sense))return unavailable('invalid','El sentido no está registrado en este concepto.');
 const adjacency=new Map();
 for(const [id,e] of model.edges){
  const type=pathEdgeClass(e);if(id!==e.id||!costs[type]||type==='estructural'&&!structural||e.source===e.target||!model.nodes.has(e.source)||!model.nodes.has(e.target))continue;
  for(const [from,to] of [[e.source,e.target],[e.target,e.source]]){if(!adjacency.has(from))adjacency.set(from,[]);adjacency.get(from).push({edge:e,from,to,type,cost:costs[type]});}
 }
 // Coste explícito de navegación; no representa fuerza de una prueba filosófica.
 const buckets=Array.from({length:PATH_LIMITS.hops*6+1},()=>[]);buckets[0].push({id:start,ids:[start],steps:[],passed:false});let queued=1,limited=false;
 for(let weight=0;weight<buckets.length;weight++){
  const bucket=buckets[weight];for(let i=0;i<bucket.length;i++){
   const p=bucket[i];if((!end&&p.id===target)||(end&&p.id===end&&p.passed))return {status:'found',start,target,end,sense,structural,score:weight,nodeIds:p.ids,steps:p.steps,edgeIds:p.steps.map(s=>s.id)};
   if(p.steps.length>=PATH_LIMITS.hops){limited=true;continue;}
   for(const s of adjacency.get(p.id)||[]){
    if(p.ids.includes(s.to)||end&&s.to===end&&!p.passed)continue;
    const atTarget=s.to===target||s.from===target;
    const proof=atTarget&&sense?senseProof(model,s.edge,target,sense):[];
    if(atTarget&&sense&&!proof.length)continue;
    if(queued>=PATH_LIMITS.states){limited=true;continue;}
    const step={id:s.edge.id,from:s.from,to:s.to,source:s.edge.source,target:s.edge.target,reversed:s.from!==s.edge.source,type:s.type,proof};
    buckets[weight+s.cost].push({id:s.to,ids:[...p.ids,s.to],steps:[...p.steps,step],passed:p.passed||s.to===target});queued++;
   }
  }
 }
 return unavailable(limited?'limited':'not-found',limited?'No se encontró un camino dentro del límite de exploración (8 enlaces y 12.000 estados). No demuestra que no exista.':'No se encontró un camino con las relaciones y el sentido admitidos.');
}
export function acceptWorkspacePath(model,selected,path){
 if(path?.status!=='found'||!selected.has(path.start)||path.end&&!selected.has(path.end))throw Error('La vista previa ya no corresponde a la selección.');
 const verified=findWorkspacePath(model,path); // reconstrucción determinista sobre catálogo vigente
 if(verified.status!=='found'||JSON.stringify(verified.edgeIds)!==JSON.stringify(path.edgeIds)||JSON.stringify(verified.nodeIds)!==JSON.stringify(path.nodeIds))throw Error('El camino no coincide con la búsqueda actual.');
 return {selected:changeWorkspace(model,selected,'add',verified.nodeIds),path:verified};
}
export function retainedWorkspacePaths(model,selected,paths){
 const v=workspaceVisible(model,selected);
 return paths.filter(p=>p.status==='found'&&p.nodeIds.every(id=>v.nodes.has(id))&&p.edgeIds.every(id=>v.edges.has(id)));
}
