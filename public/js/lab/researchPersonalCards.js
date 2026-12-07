// N1-U.22.5e.2 — Private, portable user-authored cards. No canonical edges.
export const CARD_SCHEMA='agora.personal-card-library.v1', PLACEMENT_SCHEMA='agora.personal-card-layer.v1';
export const CARD_KEY=CARD_SCHEMA, LIBRARY_LIMIT=60, PLACEMENT_LIMIT=16, CARD_BYTES=512*1024;
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=(x,max,empty=false)=>typeof x==='string'&&x.length<=max&&(empty||!!x.trim());
const id=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x);
const coord=x=>Number.isFinite(x)&&Math.abs(x)<=1e7;
const bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length;
export const newCardId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
export function validateCard(c){
 need(obj(c)&&id(c.id)&&Number.isSafeInteger(c.version)&&c.version>=1&&c.version<=1e6&&str(c.title,120)&&str(c.body,4000)&&str(c.reference,1000,true),'Ficha personal inválida.');
 const out={id:c.id,version:c.version,title:c.title,body:c.body,reference:c.reference,origin:null};
 if(c.origin!=null){const o=c.origin;need(obj(o)&&typeof o.noteId==='string'&&/^[a-zA-Z0-9_-]{8,64}$/.test(o.noteId)&&str(o.text,600)&&str(o.reference,1000,true),'Origen de nota inválido.');out.origin={noteId:o.noteId,text:o.text,reference:o.reference};for(const k of ['revision','textHash','catalogRevision']){need(str(o[k],128),'Revisión de origen inválida.');out.origin[k]=o[k];}}
 return out;
}
export const emptyLibrary=()=>({schema:CARD_SCHEMA,cards:[]});
export function validateLibrary(raw){need(obj(raw)&&raw.schema===CARD_SCHEMA&&Array.isArray(raw.cards)&&raw.cards.length<=LIBRARY_LIMIT,'Biblioteca personal inválida.');const cards=raw.cards.map(validateCard);need(new Set(cards.map(c=>c.id)).size===cards.length&&bytes(cards)<=CARD_BYTES,'Biblioteca repetida o demasiado grande.');return {schema:CARD_SCHEMA,cards};}
export function readLibrary(storage){const s=storage.getItem(CARD_KEY);if(s===null)return emptyLibrary();need(s.length<=CARD_BYTES*2,'Biblioteca demasiado grande.');return validateLibrary(JSON.parse(s));}
export function writeLibrary(storage,raw){const v=validateLibrary(raw);storage.setItem(CARD_KEY,JSON.stringify(v));return v;}
export function saveCard(library,draft){const l=validateLibrary(library),old=l.cards.find(c=>c.id===draft.id);const c=validateCard({...draft,version:old?old.version+1:1,origin:old?old.origin:draft.origin??null});return validateLibrary({schema:CARD_SCHEMA,cards:old?l.cards.map(x=>x.id===c.id?c:x):[...l.cards,c]});}
export function draftFromNote(note,identity,reference,id){return validateCard({id,version:1,title:'Mi ficha personal',body:note.text,reference,origin:{noteId:note.id,text:note.text,reference,...identity}});}
export function recoverCard(library,card){const l=validateLibrary(library),c=validateCard(card);need(!l.cards.some(x=>x.id===c.id),'La ficha ya existe en la biblioteca; no se sobrescribe.');return validateLibrary({...l,cards:[...l.cards,c]});}
export const emptyCardLayer=()=>({schema:PLACEMENT_SCHEMA,visible:true,placements:[]});
export function validateCardLayer(raw){if(raw===undefined)return emptyCardLayer();need(obj(raw)&&raw.schema===PLACEMENT_SCHEMA&&typeof raw.visible==='boolean'&&Array.isArray(raw.placements)&&raw.placements.length<=PLACEMENT_LIMIT,'Capa de fichas inválida.');const placements=raw.placements.map(p=>{need(obj(p)&&coord(p.x)&&coord(p.y)&&(p.target===null||str(p.target,1000)),'Posición o asociación de ficha inválida.');return {card:validateCard(p.card),x:p.x,y:p.y,target:p.target};});need(new Set(placements.map(p=>p.card.id)).size===placements.length&&bytes(placements)<=CARD_BYTES,'Fichas repetidas o demasiado grandes.');return {schema:PLACEMENT_SCHEMA,visible:raw.visible,placements};}
export function placeCard(layer,card,{x,y,target=null}){const l=validateCardLayer(layer),c=validateCard(card),old=l.placements.find(p=>p.card.id===c.id);return validateCardLayer({...l,visible:true,placements:old?l.placements.map(p=>p===old?{...p,card:c}:p):[...l.placements,{card:c,x,y,target}]});}
export function moveCard(layer,id,x,y){return validateCardLayer({...layer,placements:layer.placements.map(p=>p.card.id===id?{...p,x,y}:p)});}
export function attachCard(layer,id,target){return validateCardLayer({...layer,placements:layer.placements.map(p=>p.card.id===id?{...p,target}:p)});}
export function removeCardPlacement(layer,id){return validateCardLayer({...layer,placements:layer.placements.filter(p=>p.card.id!==id)});}
export function cardMaterial(raw){const c=validateCard(raw);return {kind:'personal',title:c.title,body:c.body,source:{id:`ficha-personal:${c.id}:v${c.version}`,origin:'Usuario · ficha personal',state:'Elaboración personal no validada',reference:[c.reference,c.origin?'Nota de origen: '+c.origin.noteId:''].filter(Boolean).join(' · '),...(c.origin?{revision:c.origin.revision,textHash:c.origin.textHash,catalogRevision:c.origin.catalogRevision}:{})}};}
