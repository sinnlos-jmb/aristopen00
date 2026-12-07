// N1-U.22.6a · Cuaderno personal portátil. Copias de materiales, no escritura en el catálogo.
import {NOTE_KINDS} from './researchNotes.js';
export const MANUAL_VERSION='agora.personal-manual.v1';
export const MANUAL_KEY='agora.personal-manual.v1';
export const MANUAL_BYTES=1536*1024, CHAPTER_LIMIT=20, ENTRY_LIMIT=200;
export const MATERIAL_KINDS=Object.freeze({note:'Nota personal',personal:'Elaboración personal',explanation:'Explicación del LLM',dialogue:'Pregunta y respuesta del LLM',graph:'Grafo de investigación',reading:'Lectura bilingüe',editorial:'Elaboración editorial de Ágora'});
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const string=(x,max,empty=false)=>typeof x==='string'&&x.length<=max&&(empty||!!x.trim());
const validId=x=>string(x,100)&&/^[A-Za-z0-9_.:-]+$/.test(x);
const bytes=x=>new TextEncoder().encode(x).length;
const copy=x=>JSON.parse(JSON.stringify(x));
const text=(x,max=50000)=>{need(string(x,max,true),'Texto de material inválido o demasiado largo.');return x;};
const coord=x=>Number.isFinite(x)&&Math.abs(x)<=1e7;
function provenance(raw){
 need(obj(raw)&&string(raw.id,500)&&string(raw.origin,200)&&string(raw.state,300),'Procedencia de material inválida.');
 const out={id:raw.id,origin:raw.origin,state:raw.state};
 for(const k of ['revision','textHash','catalogRevision','model','mode','coverage','reference','graphSignature'])if(raw[k]!==undefined)out[k]=text(raw[k],k==='graphSignature'?120000:4000);
 return out;
}
// Solo datos portátiles. No guardar prompts, credenciales ni notas de terceros por arrastre.
export function validateGraphMaterial(raw){
 need(obj(raw)&&Array.isArray(raw.nodes)&&raw.nodes.length>0&&raw.nodes.length<=500&&Array.isArray(raw.edges)&&raw.edges.length<=4000,'Grafo del manual inválido.');
 const ids=new Set(),edges=new Set();
 const nodes=raw.nodes.map(n=>{need(obj(n)&&string(n.id,500)&&!ids.has(n.id)&&string(n.label,500)&&string(n.kind,100),'Nodo del manual inválido o repetido.');ids.add(n.id);const p={id:n.id,label:n.label,kind:n.kind};if(n.x!==undefined||n.y!==undefined){need(coord(n.x)&&coord(n.y),'Posición de grafo inválida.');p.x=n.x;p.y=n.y;}return p;});
 const links=raw.edges.map(e=>{need(obj(e)&&string(e.id,500)&&!edges.has(e.id)&&ids.has(e.source)&&ids.has(e.target)&&e.source!==e.target&&string(e.kind,100)&&string(e.label,500,true),'Arista del manual inválida o repetida.');edges.add(e.id);return {id:e.id,source:e.source,target:e.target,kind:e.kind,label:e.label,...(e.justification!==undefined?{justification:text(e.justification,10000)}:{}),...(e.reference!==undefined?{reference:text(e.reference,4000)}:{})};});
 return {nodes,edges:links};
}
export function validateMaterial(raw){
 need(obj(raw)&&Object.hasOwn(MATERIAL_KINDS,raw.kind)&&string(raw.title,160)&&string(raw.body,50000,true),'Material inválido.');
 const out={kind:raw.kind,title:raw.title,body:raw.body,source:provenance(raw.source)};
 if(raw.kind==='reading'){need(string(raw.greek,50000)&&raw.body.trim(),'Lectura bilingüe incompleta.');out.greek=raw.greek;}
 if(raw.kind==='graph'||raw.graph!==undefined){need(['graph','explanation','dialogue'].includes(raw.kind),'Grafo fuera de un material gráfico o dialogado.');out.graph=validateGraphMaterial(raw.graph);}
 if(raw.kind==='dialogue'){need(string(raw.question,1000),'Pregunta de diálogo inválida.');out.question=raw.question;}
 need(out.body.trim()||out.kind==='graph','Material vacío.');return out;
}
export function emptyManual(){return {schema:MANUAL_VERSION,title:'Mi manual de filosofía aristotélica',chapters:[],state:'elaboracion_personal_no_validada'};}
export function validateManual(raw){
 need(obj(raw)&&raw.schema===MANUAL_VERSION&&string(raw.title,160)&&Array.isArray(raw.chapters)&&raw.chapters.length<=CHAPTER_LIMIT,'Manual incompatible.');
 need(bytes(JSON.stringify(raw))<=MANUAL_BYTES,'Manual mayor de 1,5 MiB.');
 const ids=new Set();let count=0;
 const unique=id=>{need(validId(id)&&!ids.has(id),'Identidad repetida o inválida en el manual.');ids.add(id);return id;};
 const chapters=raw.chapters.map(c=>{need(obj(c)&&string(c.title,160)&&Array.isArray(c.entries),'Capítulo inválido.');return {id:unique(c.id),title:c.title,entries:c.entries.map(e=>{need(++count<=ENTRY_LIMIT&&obj(e)&&string(e.title,160)&&string(e.comment,4000,true),'Entrada inválida o límite alcanzado.');return {id:unique(e.id),title:e.title,comment:e.comment,material:validateMaterial(e.material)};})};});
 return {schema:MANUAL_VERSION,title:raw.title,chapters,state:'elaboracion_personal_no_validada'};
}
export function readManual(storage){const s=storage.getItem(MANUAL_KEY);if(s===null)return emptyManual();need(bytes(s)<=MANUAL_BYTES,'Manual mayor de 1,5 MiB.');return validateManual(JSON.parse(s));}
export function writeManual(storage,raw){const m=validateManual(raw);const s=JSON.stringify(m);need(bytes(s)<=MANUAL_BYTES,'Límite local de 1,5 MiB. Exportá antes de retirar materiales.');storage.setItem(MANUAL_KEY,s);return m;}
export function editManual(raw,operation){
 const m=copy(raw),c=m.chapters.find(c=>c.id===operation.chapter),e=c?.entries.find(e=>e.id===operation.entry);
 const move=(list,id,delta)=>{need(delta===1||delta===-1,'Desplazamiento inválido.');const i=list.findIndex(v=>v.id===id),j=i+delta;need(i>=0&&j>=0&&j<list.length,'No se puede mover en esa dirección.');[list[i],list[j]]=[list[j],list[i]];};
 switch(operation.type){
 case 'title':m.title=operation.title;break;
 case 'chapter-add':m.chapters.push({id:operation.id,title:operation.title,entries:[]});break;
 case 'chapter-title':need(c,'Capítulo inexistente.');c.title=operation.title;break;
 case 'chapter-remove':need(c,'Capítulo inexistente.');m.chapters=m.chapters.filter(v=>v!==c);break;
 case 'chapter-move':move(m.chapters,operation.chapter,operation.delta);break;
 case 'entry-add':{need(c,'Elegí un capítulo.');const material=validateMaterial(operation.material);need(!c.entries.some(v=>JSON.stringify(v.material)===JSON.stringify(material)),'Ese mismo material ya está en el capítulo.');c.entries.push({id:operation.id,title:material.title,comment:'',material});break;}
 case 'entry-edit':need(e,'Entrada inexistente.');e.title=operation.title;e.comment=operation.comment;break;
 case 'entry-remove':need(e,'Entrada inexistente.');c.entries=c.entries.filter(v=>v!==e);break;
 case 'entry-move':move(c?.entries||[],operation.entry,operation.delta);break;
 case 'entry-transfer':{const dest=m.chapters.find(x=>x.id===operation.destination);need(e&&dest&&dest!==c,'Elegí otro capítulo.');need(!dest.entries.some(v=>JSON.stringify(v.material)===JSON.stringify(e.material)),'Ese mismo material ya está en el capítulo de destino.');c.entries=c.entries.filter(v=>v!==e);dest.entries.push(e);break;}
 default:throw Error('Operación de manual desconocida.');
 }
 return validateManual(m);
}
const identityFields=x=>Object.fromEntries(['revision','textHash','catalogRevision'].filter(k=>typeof x?.[k]==='string').map(k=>[k,x[k]]));
export function graphMaterial(packet,snapshot){
 const pos=new Map((snapshot?.positions||[]).map(p=>[p.id,p]));
 return validateGraphMaterial({nodes:packet.nodes.map(n=>({id:n.id,label:n.label,kind:n.kind,...(pos.has(n.id)?{x:pos.get(n.id).x,y:pos.get(n.id).y}:{})})),edges:packet.edges.map(e=>({id:e.id,source:e.source,target:e.target,kind:e.kind,label:e.label,...(e.justification?{justification:e.justification}:{}),...(e.reference?{reference:e.reference}:{})}))});
}
export function answerMaterial(record,kind){
 need(record&&['explanation','dialogue'].includes(kind),'Respuesta inexistente.');
 return validateMaterial({kind,title:kind==='dialogue'?record.question.slice(0,160):'Explicación del grafo',body:record.answer,...(kind==='dialogue'?{question:record.question}:{}),source:{id:record.request.requestId,origin:'LLM · '+record.model,state:record.status==='valid'?'Generación no validada editorialmente':'Salida incompleta, no validada',...identityFields(record.packet.identity),model:record.model,mode:record.packet.mode,coverage:record.packet.textCoverage,graphSignature:record.signature},graph:graphMaterial(record.packet,record.snapshot)});
}
export function noteMaterial(note,identity,targetLabel){return validateMaterial({kind:'note',title:((NOTE_KINDS[note.kind]||'Nota')+' · '+targetLabel).slice(0,160),body:note.text,source:{id:note.id,origin:'Usuario',state:'Anotación personal',...identityFields(identity),reference:note.target===null?'Grafo entero':targetLabel+' · '+note.target}});}
export function currentGraphMaterial(packet,snapshot){return validateMaterial({kind:'graph',title:'Grafo de investigación',body:'Selección del usuario. Las relaciones documentales y proyecciones no equivalen a inferencias.',source:{id:'grafo-actual',origin:'Usuario · selección de Ágora',state:'No validada filosóficamente',...identityFields(packet.identity),mode:packet.mode},graph:graphMaterial(packet,snapshot)});}
