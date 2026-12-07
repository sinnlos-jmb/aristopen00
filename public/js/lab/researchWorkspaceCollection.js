import {validateNotes} from './researchNotes.js';
import {validateCardLayer} from './researchPersonalCards.js';
// R.2.1.2 · Instantáneas locales. Resolver las identidades en el catálogo activo.
import {WORKSPACE_VERSION,workspaceSelection,workspaceVisible} from './researchWorkspace.js';
import {findWorkspacePath} from './researchWorkspacePaths.js';
import {MODES,PILOT_ID,projectArticulation} from './researchArticulation.js';
export const COLLECTION_KEY='agora.research-workspace.collection.v1';
export const COLLECTION_LIMIT=20;
export const IMPORT_LIMIT=512*1024;
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const ids=(a,max)=>Array.isArray(a)&&a.length<=max&&a.every(x=>typeof x==='string'&&x.length>0&&x.length<=1000)&&new Set(a).size===a.length;
const same=(a,b)=>a.length===b.size&&a.every(x=>b.has(x));
const coord=x=>Number.isFinite(x)&&Math.abs(x)<=1e7;
export function restoreWorkspace(raw,{model,items,layer,pilot,expand}){
 need(object(raw)&&raw.schema===WORKSPACE_VERSION,'Formato de selección no compatible.');
 for(const k of ['revision','textHash','catalogRevision'])need(typeof raw[k]==='string'&&raw[k]===model.identity[k],'Revisión no compatible: '+k+'. Conservá el archivo original; no se migra automáticamente.');
 need(ids(raw.nodeIds,60)&&ids(raw.edgeIds,10000),'Identidades inválidas o repetidas.');
 const selected=workspaceSelection(model,raw.nodeIds),base=workspaceVisible(model,selected);
 need(same(raw.edgeIds,base.edges),'Las aristas registradas no coinciden con la selección actual.');
 need(Object.hasOwn(MODES,raw.mode),'Modalidad desconocida.');
 need(ids(raw.expandedFaqs,60)&&raw.expandedFaqs.every(id=>selected.has(id)&&layer.branches.has(id)),'Despliegues de FAQ no disponibles.');
 const opened=new Set(raw.expandedFaqs),p=raw.presentation;
 need(p===undefined||object(p)&&[null,PILOT_ID].includes(p.pilot)&&typeof p.documentary==='boolean'&&typeof p.legends==='boolean'&&ids(p.visibleEdgeIds,10000),'Presentación inválida.');
 const pilotEnabled=p?.pilot===PILOT_ID,documentary=p?.documentary??true,legends=p?.legends??true;
 need(!pilotEnabled||pilot,'Recorte experimental no disponible.');
 const visible=projectArticulation(expand(base,layer,opened),items,pilot,{enabled:pilotEnabled,documentary});
 if(p){need(same(p.visibleEdgeIds,visible.edges),'Las aristas visibles no coinciden con la proyección reconstruida.');const projected=pilot&&visible.edges.has(pilot.id)?pilot:null;need(projected?object(p.projectedEdge)&&p.projectedEdge.id===projected.id&&p.projectedEdge.source===projected.source&&p.projectedEdge.target===projected.target&&JSON.stringify(p.projectedEdge.path)===JSON.stringify(projected.path):p.projectedEdge===null,'Proyección editorial incompatible.');}
 need(Array.isArray(raw.positions)&&raw.positions.length<=visible.nodes.size,'Posiciones inválidas.');
 const positions=new Map();for(const v of raw.positions){need(object(v)&&visible.nodes.has(v.id)&&!positions.has(v.id)&&coord(v.x)&&coord(v.y),'Posición no válida.');positions.set(v.id,{x:v.x,y:v.y});}
 need(raw.focus===null||visible.nodes.has(raw.focus)||visible.edges.has(raw.focus),'Selección de inspector inválida.');
 const viewport=raw.viewport;need(viewport===null||object(viewport)&&Number.isFinite(viewport.zoom)&&viewport.zoom>=.12&&viewport.zoom<=2.8&&coord(viewport.pan?.x)&&coord(viewport.pan?.y),'Zoom o desplazamiento no válido.');
 const paths=raw.connections??[];need(Array.isArray(paths)&&paths.length<=100,'Demasiados caminos guardados.');
 const connections=[];for(const path of paths){need(object(path)&&path.status==='found'&&ids(path.nodeIds,9)&&ids(path.edgeIds,8)&&path.nodeIds.every(id=>selected.has(id))&&path.edgeIds.every(id=>base.edges.has(id))&&typeof path.sense==='string'&&typeof path.structural==='boolean','Camino guardado inválido.');const verified=findWorkspacePath(model,{start:path.start,target:path.target,end:path.end,sense:path.sense,structural:path.structural});need(verified.status==='found'&&JSON.stringify(verified.nodeIds)===JSON.stringify(path.nodeIds)&&JSON.stringify(verified.edgeIds)===JSON.stringify(path.edgeIds),'El camino guardado no coincide con el catálogo.');connections.push(verified);}
 return {selected,opened,positions,mode:raw.mode,pilotEnabled,documentary,legends,focus:raw.focus,viewport,connections,annotations:validateNotes(raw.annotations,items),personalCards:validateCardLayer(raw.personalCards)};
}
export function readCollection(storage){
 const raw=storage.getItem(COLLECTION_KEY);if(raw===null)return [];
 need(raw.length<=IMPORT_LIMIT*4,'Colección local demasiado grande.');const a=JSON.parse(raw);
 need(Array.isArray(a)&&a.length<=COLLECTION_LIMIT&&a.every(r=>object(r)&&typeof r.id==='string'&&typeof r.title==='string'&&r.title.length<=120&&object(r.snapshot))&&new Set(a.map(r=>r.id)).size===a.length,'Colección local inválida.');return a;
}
export function writeCollection(storage,records){const raw=JSON.stringify(records);need(records.length<=COLLECTION_LIMIT&&raw.length<=IMPORT_LIMIT*4,'Límite de colección; exportá alguna variante y eliminá su copia local.');storage.setItem(COLLECTION_KEY,raw);}
export function appendVariant(records,{id,title,parent=null,snapshot,created=null}){
 title=String(title??'').trim();need(title&&title.length<=120,'Escribí un nombre de hasta 120 caracteres.');need(records.length<COLLECTION_LIMIT,'Colección llena (20 variantes).');need(typeof id==='string'&&!records.some(r=>r.id===id),'Identidad de variante inválida.');need(parent===null||records.some(r=>r.id===parent),'Variante de origen no disponible.');
 return [...records,{id,title,parent,created,snapshot:JSON.parse(JSON.stringify(snapshot))}];
}
