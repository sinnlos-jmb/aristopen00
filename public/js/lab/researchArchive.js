// N1-U.22.5e · Copias inmutables de investigaciones en la sesión del navegador.
import {DIALOGUE_VERSION,DIALOGUE_LIMIT} from './researchGraphDialogue.js';
export const ARCHIVE_VERSION='agora.research-investigation.v1';
export const ARCHIVE_KEY='agora.research-investigations.v1';
export const ARCHIVE_LIMIT=12, ARCHIVE_BYTES=2*1024*1024;
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
const clone=x=>JSON.parse(JSON.stringify(x));
const bytes=x=>new TextEncoder().encode(x).length;
export function validateInvestigation(raw,verifyGraph){
 need(obj(raw)&&raw.schema===ARCHIVE_VERSION&&str(raw.id,100)&&str(raw.title,120)&&str(raw.created,40)&&(raw.parent===null||str(raw.parent,100)),'Investigación incompatible.');
 need(bytes(JSON.stringify(raw))<=ARCHIVE_BYTES,'Investigación mayor de 2 MiB.');
 verifyGraph(raw.graph);
 const checkAnswer=(t,question)=>{
  need(obj(t)&&str(t.answer,48000)&&str(t.model,160)&&['valid','incomplete'].includes(t.status)&&str(t.signature,120000)&&obj(t.packet)&&obj(t.request)&&str(t.request.requestId,64)&&str(t.request.profile,80)&&str(t.request.prompt,12000)&&str(t.request.context,12000),'Respuesta guardada inválida.');
  if(question)need(str(t.question,1000),'Pregunta guardada inválida.');
  const actual=verifyGraph(t.snapshot);
  need(t.signature===actual.signature&&t.packet.mode===t.snapshot.mode&&t.packet.schema==='agora.graph-explanation.v1'&&['revision','textHash','catalogRevision'].every(k=>t.packet.identity?.[k]===t.snapshot[k]),'Expediente histórico incompatible con su instantánea.');
  const equal=(a,b)=>Array.isArray(a)&&a.length===b.size&&new Set(a.map(x=>x?.id)).size===a.length&&a.every(x=>b.has(x?.id));
  need(equal(t.packet.nodes,actual.visible.nodes)&&equal(t.packet.edges,actual.visible.edges),'Identidades del expediente histórico incompatibles.');
 };
 need(obj(raw.dialogue)&&raw.dialogue.schema===DIALOGUE_VERSION&&raw.dialogue.limit===DIALOGUE_LIMIT&&Array.isArray(raw.dialogue.turns)&&raw.dialogue.turns.length<=DIALOGUE_LIMIT&&Array.isArray(raw.dialogue.antecedents)&&raw.dialogue.antecedents.length<=DIALOGUE_LIMIT,'Diálogo incompatible.');
 const turns=[...raw.dialogue.antecedents,...raw.dialogue.turns];turns.forEach(t=>checkAnswer(t,true));
 need(new Set(turns.map(t=>t.request.requestId)).size===turns.length,'Turnos repetidos.');
 if(raw.explanation!==null)checkAnswer(raw.explanation,false);
 return clone(raw);
}
export function makeInvestigation({id,title,parent=null,created,graph,dialogue,explanation=null},verifyGraph){return validateInvestigation({schema:ARCHIVE_VERSION,id,title:String(title??'').trim(),parent,created,graph,dialogue,explanation},verifyGraph);}
// El diálogo exportado en 22.5d carecía de antecedentes y de envoltorio de investigación.
export function importInvestigation(raw,metadata,verifyGraph){
 if(raw?.schema!==DIALOGUE_VERSION)return validateInvestigation(raw,verifyGraph);
 need(Array.isArray(raw.turns)&&raw.turns.length>0&&raw.turns.length<=DIALOGUE_LIMIT,'El diálogo importado no contiene una selección recuperable.');
 return makeInvestigation({...metadata,parent:null,graph:raw.turns.at(-1).snapshot,dialogue:{...raw,antecedents:raw.antecedents??[]},explanation:null},verifyGraph);
}
export function forkInvestigation(record,index){
 need(Number.isInteger(index)&&index>=0&&index<record.dialogue.turns.length,'Turno de origen inexistente.');
 const antecedents=[...record.dialogue.antecedents,...record.dialogue.turns.slice(0,index+1)].slice(-DIALOGUE_LIMIT);
 return {graph:clone(record.dialogue.turns[index].snapshot),dialogue:{schema:DIALOGUE_VERSION,limit:DIALOGUE_LIMIT,turns:[],antecedents:clone(antecedents),state:'dialogo_no_validado_editorialmente'},explanation:null,parent:record.id};
}
export function readInvestigations(storage){const raw=storage.getItem(ARCHIVE_KEY);if(raw===null)return [];need(bytes(raw)<=ARCHIVE_BYTES,'Colección demasiado grande.');const a=JSON.parse(raw);need(Array.isArray(a)&&a.length<=ARCHIVE_LIMIT&&a.every(x=>obj(x)&&x.schema===ARCHIVE_VERSION&&str(x.id,100)&&str(x.title,120))&&new Set(a.map(x=>x.id)).size===a.length,'Colección de investigaciones inválida.');return a;}
export function writeInvestigations(storage,records){const raw=JSON.stringify(records);need(records.length<=ARCHIVE_LIMIT&&bytes(raw)<=ARCHIVE_BYTES,'Límite local: 12 investigaciones / 2 MiB. Exportá antes de quitar una copia.');storage.setItem(ARCHIVE_KEY,raw);}
