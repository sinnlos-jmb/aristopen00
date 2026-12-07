// Portable copy of the four existing stores; never writes into the editorial catalog.
import {MANUAL_KEY,validateManual} from './personalManual.js';
import {CARD_KEY,validateLibrary} from './researchPersonalCards.js';
export const ARCHIVE_SCHEMA='agora.personal-archive.v1';
export const ARCHIVE_MAX_BYTES=10*1024*1024;
export const ARCHIVE_KEYS=Object.freeze({manual:MANUAL_KEY,cards:CARD_KEY,variants:'agora.research-workspace.collection.v1',investigations:'agora.research-investigations.v1'});
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const need=(ok,message)=>{if(!ok)throw Error(message);};
const str=(x,n)=>typeof x==='string'&&x.length<=n&&x.trim().length>0;
const bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length;
const graph=x=>obj(x)&&x.schema==='agora.research-workspace.v1'&&['revision','textHash','catalogRevision'].every(k=>str(x[k],128))&&Array.isArray(x.nodeIds)&&Array.isArray(x.edgeIds);
function records(a,limit,check){need(Array.isArray(a)&&a.length<=limit&&a.every(x=>obj(x)&&str(x.id,100)&&str(x.title,120)&&check(x))&&new Set(a.map(x=>x.id)).size===a.length,'Colección personal inválida o repetida.');}
export function validateArchiveBundle(raw){
 need(obj(raw)&&raw.schema===ARCHIVE_SCHEMA&&obj(raw.stores)&&Object.keys(raw).length===2&&Object.keys(raw.stores).length===4&&Object.keys(ARCHIVE_KEYS).every(k=>Object.hasOwn(raw.stores,k)),'Formato de archivo personal incompatible.');
 need(bytes(raw)<=ARCHIVE_MAX_BYTES,'La copia supera 10 MiB. Exportá las colecciones por separado.');
 const s=raw.stores;
 if(s.manual!==null)validateManual(s.manual);
 if(s.cards!==null)validateLibrary(s.cards);
 if(s.variants!==null){records(s.variants,20,r=>graph(r.snapshot));need(JSON.stringify(s.variants).length<=2*1024*1024,'Colección de variantes demasiado grande.');}
 if(s.investigations!==null){records(s.investigations,12,r=>r.schema==='agora.research-investigation.v1'&&graph(r.graph)&&obj(r.dialogue)&&Array.isArray(r.dialogue.turns)&&Array.isArray(r.dialogue.antecedents)&&r.dialogue.turns.length<=6&&r.dialogue.antecedents.length<=6);need(bytes(s.investigations)<=2*1024*1024,'Colección de investigaciones demasiado grande.');}
 // Preserve original data including positions, annotations, prompts and historical copies.
 // Verification against the active catalog remains the responsibility of restoreWorkspace / validateInvestigation.
 return JSON.parse(JSON.stringify({schema:ARCHIVE_SCHEMA,stores:Object.fromEntries(Object.keys(ARCHIVE_KEYS).map(k=>[k,s[k]]))}));
}
export function captureArchiveBundle(storage){return validateArchiveBundle({schema:ARCHIVE_SCHEMA,stores:Object.fromEntries(Object.entries(ARCHIVE_KEYS).map(([k,key])=>{const x=storage.getItem(key);return [k,x===null?null:JSON.parse(x)];}))});}
export function archiveCounts(raw){const s=validateArchiveBundle(raw).stores;return {manual:s.manual?.chapters.reduce((n,c)=>n+c.entries.length,0)||0,cards:s.cards?.cards.length||0,variants:s.variants?.length||0,investigations:s.investigations?.length||0};}
export function restoreArchiveBundle(storage,raw){
 const s=validateArchiveBundle(raw).stores,entries=Object.entries(ARCHIVE_KEYS),previous=entries.map(([,key])=>[key,storage.getItem(key)]);
 try{for(const [,key] of entries)storage.removeItem(key);for(const [k,key] of entries)if(s[k]!==null)storage.setItem(key,JSON.stringify(s[k]));}
 catch(e){try{for(const [,key] of entries)storage.removeItem(key);for(const [key,value] of previous)if(value!==null)storage.setItem(key,value);}catch{throw Error('No se pudo recuperar la sesión ni revertir por completo. Conservá las copias JSON y la de MariaDB.');}throw Error('No se pudo recuperar la sesión; se conservaron los datos anteriores. '+e.message);}
}
export const BROWSER_KEY='agora.personal-archive.browser-key.v1';
export function browserArchiveKey(storage,random=()=>crypto.getRandomValues(new Uint8Array(32))){
 let key=storage.getItem(BROWSER_KEY);if(key!==null){need(/^[a-f0-9]{64}$/.test(key),'Clave local inválida. No se genera otra automáticamente.');return key;}
 key=Array.from(random(),n=>n.toString(16).padStart(2,'0')).join('');need(/^[a-f0-9]{64}$/.test(key),'No se pudo generar una clave segura.');storage.setItem(BROWSER_KEY,key);need(storage.getItem(BROWSER_KEY)===key,'No se confirmó la clave local.');return key;
}
