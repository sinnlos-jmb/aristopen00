// N1-U.22.5e.1 · Anotaciones privadas de la selección, nunca aristas del catálogo.
export const NOTES_VERSION='agora.research-notes.v1';
export const NOTE_LIMIT=24, NOTE_TEXT_LIMIT=600;
export const NOTE_KINDS=Object.freeze({comprension:'Mi comprensión',pregunta:'Pregunta',observacion:'Observación'});
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const coord=x=>Number.isFinite(x)&&Math.abs(x)<=1e7;
export function emptyNotes(){return {schema:NOTES_VERSION,visible:true,notes:[]};}
export function validateNotes(raw,items){
 if(raw===undefined)return emptyNotes(); // snapshots anteriores
 need(obj(raw)&&raw.schema===NOTES_VERSION&&typeof raw.visible==='boolean'&&Array.isArray(raw.notes)&&raw.notes.length<=NOTE_LIMIT,'Capa de notas incompatible.');
 const ids=new Set();const notes=raw.notes.map(n=>{
  need(obj(n)&&typeof n.id==='string'&&/^[a-zA-Z0-9_-]{8,64}$/.test(n.id)&&!ids.has(n.id),'Identidad de nota inválida o repetida.');ids.add(n.id);
  need(typeof n.text==='string'&&n.text.trim()&&n.text.length<=NOTE_TEXT_LIMIT&&Object.hasOwn(NOTE_KINDS,n.kind),'Texto o tipo de nota inválido.');
  need(n.target===null||typeof n.target==='string'&&items.has(n.target),'Referencia de nota no registrada.');
  need(coord(n.x)&&coord(n.y),'Posición de nota inválida.');
  return {id:n.id,kind:n.kind,text:n.text,target:n.target,x:n.x,y:n.y};
 });
 return {schema:NOTES_VERSION,visible:raw.visible,notes};
}
export function upsertNote(state,note,items){
 const notes=state.notes.some(n=>n.id===note.id)?state.notes.map(n=>n.id===note.id?note:n):[...state.notes,note];
 return validateNotes({...state,notes},items);
}
export function removeNote(state,id){return {...state,notes:state.notes.filter(n=>n.id!==id)};}
export function targetVisible(note,visible){return note.target===null||visible.nodes.has(note.target)||visible.edges.has(note.target);}
export function screenPoint(point,zoom,pan){return {x:point.x*zoom+pan.x,y:point.y*zoom+pan.y};}
export function worldPoint(point,zoom,pan){need(Number.isFinite(zoom)&&zoom>0,'Zoom inválido.');return {x:(point.x-pan.x)/zoom,y:(point.y-pan.y)/zoom};}
