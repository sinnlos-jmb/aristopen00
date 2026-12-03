// Ágora N1-U.22.2.2. Genera un parche local; no modifica los archivos de la aplicación.
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
const output='agora-n1u22.2.2-memoria-itinerarios.patch';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:16*1024*1024});
const root=git('rev-parse','--show-toplevel').trim();
process.chdir(root);
const files=new Map();
function edit(file,fn){
 if(git('status','--porcelain','--',file).trim())throw Error('Confirmá o guardá cambios locales antes de continuar: '+file);
 const original=git('show','HEAD:'+file);let s=original;
 const one=(a,b)=>{const i=s.indexOf(a);if(i<0||s.indexOf(a,i+a.length)>=0)throw Error('Contexto ausente o ambiguo en '+file+': '+a.slice(0,100));s=s.slice(0,i)+b+s.slice(i+a.length);};
 const all=(a,b,n)=>{if(s.split(a).length-1!==n)throw Error('Cantidad inesperada de coincidencias en '+file+': '+a);s=s.split(a).join(b);};
 fn(one,all);if(s===original)throw Error('Sin cambio: '+file);files.set(file,{original,s});
}
function add(file,s){if(existsSync(file))throw Error('El archivo ya existe: '+file);files.set(file,{original:null,s});}
const L='public/js/lab/';
const S='src/llm/';
edit(L+'paseoCompactFaq.js',(one)=>{
 one('for(const child of layer.branches.get(parent)||[]){nodes.add(child.id);edges.add(child.edgeId);}\n  for(const id of layer.sequences?.get(parent)||[])edges.add(id);',`const children=layer.branches.get(parent)||[],links=layer.sequences?.get(parent)||[];
  // Una entrada por componente conectado. Si no hay secuencia, cada apoyo es independiente.
  const neighbors=new Map(children.map(c=>[c.id,new Set()])),incoming=new Set();
  for(const id of links){const e=layer.items.get(id);if(!neighbors.has(e?.source)||!neighbors.has(e?.target))continue;neighbors.get(e.source).add(e.target);neighbors.get(e.target).add(e.source);incoming.add(e.target);edges.add(id);}
  const visited=new Set();
  for(const child of children){nodes.add(child.id);if(visited.has(child.id))continue;const queue=[child.id];visited.add(child.id);for(let i=0;i<queue.length;i++)for(const id of neighbors.get(queue[i]))if(!visited.has(id)){visited.add(id);queue.push(id);}
   const entry=children.find(c=>queue.includes(c.id)&&!incoming.has(c.id))||child;edges.add(entry.edgeId);
  }`);
});
edit('public/scripts/check-n1u22.2.1.mjs',one=>one('assert.equal(open.edges.size,11);','assert.equal(open.edges.size,6);'));
// La identidad de itinerario excluye únicamente respuesta y origen de cada paso.
// El expediente histórico conserva su huella completa; nunca se trata como una respuesta actual.
add(S+'paseoItineraryMemory.js',`import {createHash} from 'node:crypto';
import {validateConclusion,CONCLUSION_VERSION} from '../../public/js/lab/paseoConclusion.js';
const sha=x=>createHash('sha256').update(JSON.stringify(x),'utf8').digest('hex');
const parse=x=>typeof x==='string'?JSON.parse(x):x;
const validId=x=>/^[1-9]\\d{0,19}$/.test(String(x));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function itineraryIdentity(packet){
 if(packet?.schema!==CONCLUSION_VERSION||!Array.isArray(packet.steps)||!packet.steps.length||packet.steps.length>24||!packet.steps.every((s,i)=>s&&s.kind===(i?'guiado':'inicio')&&typeof s.focus==='string'&&typeof s.question==='string'&&typeof s.query==='string'))return null;
 if(!Array.isArray(packet.readings)||!Array.isArray(packet.bibliography))return null;
 return sha([packet.schema,packet.themeId,packet.revision,packet.textHash,packet.catalogRevision,packet.steps.map(({focus,kind,question,query,formulation,limit,context})=>({focus,kind,question,query,formulation,limit,context})),packet.readings,packet.bibliography]);
}
export function createItineraryRecall({getDB,prompt}){
 return async function itinerary(ctx){
  const identity=ctx.shared===true?itineraryIdentity(ctx.packet):null;
  if(!identity)return {status:'private',matches:[],scanned:0,truncated:false};
  const p=ctx.packet;
  // Filtrado de revisión y ámbito antes de recuperar expedientes; nunca se leen archivos libres.
  const rows=await (await getDB()).query("SELECT id,alcance,estado_editorial,tema,revision_corpus,revision_catalogo,sha256_texto,prompt_version,clave_contexto,clave_variante,expediente_json,conclusion_json,modelo,modelo_solicitado FROM paseo_conclusiones WHERE alcance='canonico' AND estado_editorial IN ('aprobado','propuesto') AND tema=? AND revision_corpus=? AND revision_catalogo=? AND sha256_texto=? AND prompt_version=? ORDER BY (estado_editorial='aprobado') DESC,id DESC LIMIT 101",[p.themeId,p.revision,p.catalogRevision,p.textHash,CONCLUSION_VERSION]);
  const matches=[],seen=new Set();let incompatible=0,otherItinerary=0,compatible=0;
  for(const r of rows.slice(0,100))try{
   if(r.alcance!=='canonico'||!['aprobado','propuesto'].includes(r.estado_editorial)||r.tema!==p.themeId||r.revision_corpus!==p.revision||r.revision_catalogo!==p.catalogRevision||r.sha256_texto!==p.textHash||r.prompt_version!==CONCLUSION_VERSION||!validId(r.id)||typeof r.modelo!=='string'||typeof r.modelo_solicitado!=='string')throw Error('Metadatos incompatibles');
   const old=parse(r.expediente_json);if(sha([CONCLUSION_VERSION,prompt,old])!==r.clave_contexto||!itineraryIdentity(old))throw Error('Expediente inválido');
   const conclusion=validateConclusion(old,parse(r.conclusion_json));if(sha([conclusion,r.modelo,r.modelo_solicitado])!==r.clave_variante)throw Error('Variante inválida');
   if(itineraryIdentity(old)!==identity||!same(old.readings,p.readings)||!same(old.bibliography,p.bibliography)){otherItinerary++;continue;}
   validateConclusion(p,conclusion);if(seen.has(String(r.id)))continue;seen.add(String(r.id));compatible++;
   if(matches.length<6)matches.push({memoryId:String(r.id),contextHash:r.clave_contexto,match:r.clave_contexto===ctx.key?'exact':'itinerary',memoryState:r.estado_editorial,model:r.modelo,requestedModel:r.modelo_solicitado,conclusion});
  }catch{incompatible++;}
  return {status:'ok',matches,scanned:Math.min(rows.length,100),incompatible,otherItinerary,compatible,truncated:rows.length>100||compatible>matches.length};
 };
}
`);
edit(S+'paseoConclusion.js',(one)=>{
 one("import {isTaskProfile} from '../../public/js/lab/paseoTaskProfiles.js';","import {isTaskProfile} from '../../public/js/lab/paseoTaskProfiles.js';\nimport {createItineraryRecall} from './paseoItineraryMemory.js';");
 one('recall:createInterpretiveRecall({getDB,prompt:PROMPT}),','recall:createInterpretiveRecall({getDB,prompt:PROMPT}),\n itinerary:createItineraryRecall({getDB,prompt:PROMPT}),');
 one('const send=async result=>{let archive=null,conclusionArchive=null;','let itineraryHistory;\n const send=async result=>{let archive=null,conclusionArchive=null;');
 one('...result,archive,conclusionArchive,schema:CONCLUSION_VERSION','...result,archive,conclusionArchive,...(itineraryHistory?{itineraryHistory}:{}),schema:CONCLUSION_VERSION');
 one("if(stored)return await send({...stored,reused:true,usage:null});",`if(b.action==='reuse'&&ctx.shared&&typeof conclusionMemory.itinerary==='function')try{
  itineraryHistory=await conclusionMemory.itinerary(ctx);
 }catch{itineraryHistory={status:'error',matches:[]};console.error('[Ágora conclusión] No se pudo buscar por itinerario.');}
 if(stored)return await send({...stored,reused:true,usage:null});`);
 one("contextHash:ctx.key,shared:ctx.shared,relatedResearch,...sessions.summary(s)","contextHash:ctx.key,shared:ctx.shared,relatedResearch,...(itineraryHistory?{itineraryHistory,readings:ctx.packet.readings,bibliography:ctx.packet.bibliography}:{}),...sessions.summary(s)");
});
edit(L+'paseoConclusionView.js',(one)=>{
 one('<section data-conclusion-result></section></details>','<section data-conclusion-result></section><section data-itinerary-history></section></details>');
 one("function show(body){\n  if(body.schema!==CONCLUSION_VERSION||", "function verifySources(body){\n  if(");
 one("throw Error('El cierre no coincide con el texto activo.');\n  const c=validateConclusion", "throw Error('El cierre no coincide con el texto activo.');\n }\n function notebookHtml(body){\n  const c=validateConclusion");
 one('output.innerHTML=`<article><h3>Cuaderno de investigación</h3>', 'return `<article><h3>Cuaderno de investigación</h3>');
 one("  result=body;generate.hidden=true;",` }
 function show(body){
  if(body.schema!==CONCLUSION_VERSION)throw Error('Versión del cierre desconocida.');verifySources(body);
  output.innerHTML=notebookHtml(body);
  result=body;generate.hidden=true;`);
 one(' async function request(action){',` function showHistory(body){
  const host=q('[data-itinerary-history]');if(!body.itineraryHistory)return;
  const h=body.itineraryHistory;host.replaceChildren();
  if(h.status==='error'){host.textContent='No se pudo comprobar el historial de itinerarios en MariaDB.';return;}
  if(h.status!=='ok'||body.shared!==true||!Array.isArray(h.matches)||h.matches.length>6)return;
  verifySources(body);
  const doc=host.ownerDocument,heading=doc.createElement('h3'),note=doc.createElement('p');heading.textContent='Cuadernos anteriores · mismo itinerario';note.className='paseo-note';
  note.textContent=(h.compatible||0)+' coincidencias verificadas entre '+h.scanned+' registros canónicos de la revisión activa. '+(h.incompatible?h.incompatible+' registros incompatibles descartados. ':'')+(h.truncated?'Búsqueda acotada: puede haber más cuadernos. ':'')+'No son necesariamente la reflexión de esta visita. No se consultó al modelo.';host.append(heading,note);
  for(const m of h.matches){try{
   if(!/^[1-9]\\d{0,19}$/.test(m.memoryId)||!/^[a-f0-9]{64}$/.test(m.contextHash)||!['exact','itinerary'].includes(m.match)||!['aprobado','propuesto'].includes(m.memoryState)||typeof m.model!=='string')continue;
   if(m.memoryId===body.memoryId)continue;
   const details=doc.createElement('details'),summary=doc.createElement('summary');summary.textContent=m.model+' · '+(m.match==='exact'?'Expediente idéntico':'Mismo itinerario, otras explicaciones')+' · #'+m.memoryId;
   details.append(summary);const content=doc.createElement('div');content.innerHTML=notebookHtml({...m,readings:body.readings,bibliography:body.bibliography,reused:true,stored:true,shared:true});details.append(content);host.append(details);
  }catch{/* Un antecedente inválido no altera el cierre actual. */}}
 }
 async function request(action){`);
 one("generate.hidden=false;status.textContent=Array.isArray(body.relatedResearch)","generate.hidden=false;showHistory(body);status.textContent=Array.isArray(body.relatedResearch)");
 one('show(body);if(Array.isArray(body.relatedResearch)', 'show(body);showHistory(body);if(Array.isArray(body.relatedResearch)');
 one("'No hay conclusión compatible. Podés solicitar una generación.';", "(body.itineraryHistory?.matches?.length?'No hay un expediente idéntico. Podés leer los cuadernos del mismo itinerario o solicitar una reflexión nueva.':'No hay conclusión idéntica guardada. Podés solicitar una generación.');");
});
edit(L+'paseoGraphView.js',one=>one('N1-U.22.2.1 · Un clic','N1-U.22.2.2 · Un clic'));
add('public/scripts/check-n1u22.2.2.mjs',`import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {itineraryIdentity,createItineraryRecall} from '../../src/llm/paseoItineraryMemory.js';
import {CONCLUSION_VERSION} from '../js/lab/paseoConclusion.js';
import {createCompactFaqLayer,visibleCompactFaqs} from '../js/lab/paseoCompactFaq.js';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const prompt='prueba';
const packet={schema:CONCLUSION_VERSION,themeId:'felicidad',revision:'r',textHash:'a'.repeat(64),catalogRevision:'c',steps:['n04','n14','n15'].map((focus,i)=>({focus,kind:i?'guiado':'inicio',question:'Pregunta '+i,query:'Consulta '+i,origin:'ia',answer:'Respuesta '+i,formulation:'f',limit:'l',context:[]})),readings:[{id:'EN:1:p27',es:'texto',gr:'λόγος',references:['1098a16-18']}],bibliography:[]};
const conclusion={summary:'Síntesis',distinctions:[],openQuestions:[],readings:[{id:'EN:1:p27',reason:'Lectura'}],research:[]};
const ctx={packet,shared:true,key:hash([CONCLUSION_VERSION,prompt,packet])};
function row(p,id=1){return {id,alcance:'canonico',estado_editorial:'propuesto',tema:p.themeId,revision_corpus:p.revision,revision_catalogo:p.catalogRevision,sha256_texto:p.textHash,prompt_version:CONCLUSION_VERSION,clave_contexto:hash([CONCLUSION_VERSION,prompt,p]),clave_variante:hash([conclusion,'Sol','Sol']),expediente_json:JSON.stringify(p),conclusion_json:JSON.stringify(conclusion),modelo:'Sol',modelo_solicitado:'Sol'};}
const other=()=>{const p=structuredClone(packet);p.steps[0].answer='Otra respuesta';p.steps[0].origin='editorial';return p;};
function backend(rows){let calls=0;const run=createItineraryRecall({prompt,getDB:async()=>({query:async(sql,params)=>{calls++;assert.match(sql,/alcance='canonico'/);assert.deepEqual(params,['felicidad','r','c','a'.repeat(64),CONCLUSION_VERSION]);return rows;}})});return {run,get calls(){return calls;}};}
test('mismo recorrido con distintas respuestas y origen',async()=>{const p=other();assert.equal(itineraryIdentity(p),itineraryIdentity(packet));const h=await backend([row(p,2),row(packet)]).run(ctx);assert.equal(h.compatible,2);assert.deepEqual(h.matches.map(x=>x.match),['itinerary','exact']);});
test('orden, texto, pregunta, contexto y biblioteca forman parte de la identidad',()=>{for(const mutate of [p=>p.steps.reverse(),p=>p.steps[0].question+='!',p=>p.readings[0].gr+='!',p=>p.steps[0].context.push('otro'),p=>p.bibliography.push({id:'b'})]){const p=structuredClone(packet);mutate(p);assert.notEqual(itineraryIdentity(p),itineraryIdentity(packet));}});
test('privado no consulta base ni acepta registros archivados',async()=>{const b=backend([{...row(other()),alcance:'archivo_libre'}]);assert.equal((await b.run({...ctx,shared:false})).status,'private');assert.equal(b.calls,0);const h=await b.run(ctx);assert.equal(h.matches.length,0);assert.equal(h.incompatible,1);});
test('rechaza huellas, referencias y estado alterados',async()=>{const h=await backend([{...row(other(),1),clave_contexto:'a'},{...row(other(),2),clave_variante:'b'},{...row(other(),3),estado_editorial:'retirado'},{...row(other(),4),conclusion_json:JSON.stringify({...conclusion,readings:[{id:'ajeno',reason:'x'}]})}]).run(ctx);assert.equal(h.incompatible,4);assert.equal(h.matches.length,0);});
test('distingue recorridos distintos y acota resultados',async()=>{const p=other();p.steps[1].focus='n01';const h=await backend([row(p,99),...Array.from({length:8},(_,i)=>row(other(),i+1))]).run(ctx);assert.equal(h.otherItinerary,1);assert.equal(h.matches.length,6);assert.equal(h.compatible,8);assert.equal(h.truncated,true);});
function graph(transitions){const id='ficha:f',parts=['a','b','c','d'].map((sub,i)=>({sub,label:sub,stepId:'p'+(i+1)})),parent={id,kind:'ficha',compact:{parts,transitions:transitions.map(([from,to])=>({from,to,label:'Paso',text:'Comentario'}))}};const layer=createCompactFaqLayer({nodes:new Map([[id,parent]]),edges:new Map()}),base={nodes:new Set([id]),edges:new Set()};return {layer,base,id};}
test('una entrada por cadena, sin alterar sus transiciones',()=>{const {layer,base,id}=graph([['a','b'],['b','c'],['c','d']]);const v=visibleCompactFaqs(base,layer,new Set([id]));assert.equal(v.nodes.size,5);assert.equal(v.edges.size,4);assert.deepEqual([...v.edges].filter(x=>layer.items.get(x).kind==='faq-visual'),[layer.branches.get(id)[0].edgeId]);assert.equal(base.edges.size,0);assert.equal(visibleCompactFaqs(base,layer,new Set()).edges.size,0);});
test('dos bloques o apoyos independientes conservan sus entradas',()=>{for(const [links,entries] of [[[['a','b'],['c','d']],2],[[],4]]){const {layer,base,id}=graph(links);const v=visibleCompactFaqs(base,layer,new Set([id]));assert.equal([...v.edges].filter(x=>layer.items.get(x).kind==='faq-visual').length,entries);assert.equal(v.nodes.size,5);}});
`);
// Construir diff con Git sobre copias temporales; comprobar sintaxis y aplicación sin editar el repositorio.
const dir=mkdtempSync(path.join(tmpdir(),'agora-22.2.2-'));let patch='';
try{
 for(const [file,{original,s}] of files){
  const old=path.join(dir,'old',file),next=path.join(dir,'new',file);mkdirSync(path.dirname(next),{recursive:true});writeFileSync(next,s);
  const syntax=path.join(dir,'syntax.mjs');writeFileSync(syntax,s);execFileSync(process.execPath,['--check',syntax],{stdio:'pipe'});
  if(original!==null){mkdirSync(path.dirname(old),{recursive:true});writeFileSync(old,original);}
  const a=original===null?'/dev/null':path.relative(dir,old).split(path.sep).join('/'),b=path.relative(dir,next).split(path.sep).join('/');
  // /dev/null es compatible con Git for Windows, pero usar --no-index sobre carpeta vacía para alta portabilidad.
  if(original===null){patch+=`diff --git a/${file} b/${file}\nnew file mode 100644\n--- /dev/null\n+++ b/${file}\n@@ -0,0 +1,${s.trimEnd().split('\n').length} @@\n`+s.trimEnd().split('\n').map(x=>'+'+x).join('\n')+'\n';continue;}
  const result=spawnSync('git',['-c','core.autocrlf=false','-c','core.quotePath=false','diff','--no-index','--no-color','--',a,b],{cwd:dir,encoding:'utf8',maxBuffer:16*1024*1024});
  if(result.status!==1)throw Error('No se pudo generar diff: '+file+' '+result.stderr);
  patch+=result.stdout.replace('a/old/'+file,'a/'+file).replace('b/new/'+file,'b/'+file).replace('--- a/old/'+file,'--- a/'+file).replace('+++ b/new/'+file,'+++ b/'+file);
 }
 const candidate=path.join(dir,'candidate.patch');writeFileSync(candidate,patch);git('apply','--check',candidate);
 if(existsSync(output)&&readFileSync(output,'utf8')!==patch)throw Error('Ya existe un parche distinto con ese nombre. Movelo antes de continuar.');
 writeFileSync(output,patch);console.log('Parche comprobado: '+output+' ('+files.size+' archivos). No se modificó ningún archivo de la aplicación.');
}catch(e){console.error('No se generó el parche: '+e.message);process.exitCode=1;}finally{rmSync(dir,{recursive:true,force:true});}
