// Ágora N1-U.22.2.1. Genera un parche local; no modifica los archivos de la aplicación.
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
const output='agora-n1u22.2.1-modelos-navegacion.patch';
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
const helper=`// N1-U.22.2.1 · Perfiles cerrados, sin claves ni URL en el navegador.
export const taskProfileIds=Object.freeze(['openai-luna','openai-terra','openai-sol','openai-gpt54','openai-gpt54-mini']);
export const isTaskProfile=id=>typeof id==='string'&&taskProfileIds.includes(id);
export function taskProfiles(profiles){return (Array.isArray(profiles)?profiles:[]).filter(p=>p?.provider==='openai'&&isTaskProfile(p.id)&&typeof p.label==='string'&&typeof p.model==='string');}
export function mountTaskProfileSelect(before,profiles,preferred){
 const options=taskProfiles(profiles),doc=before.ownerDocument,label=doc.createElement('label'),select=doc.createElement('select');
 label.textContent='Modelo · ';label.append(select);select.setAttribute('aria-label','Modelo para esta función');
 const fallback=doc.createElement('option');fallback.value='';fallback.textContent='Predeterminado del servidor';select.append(fallback);
 for(const p of options){const o=doc.createElement('option');o.value=p.id;o.textContent=p.label;select.append(o);}
 select.value=options.some(p=>p.id===preferred)?preferred:'';before.before(label);return select;
}
`;
add(L+'paseoTaskProfiles.js',helper);
edit(S+'paseoCuration.js',(one,all)=>{
 one("import {openAIOptions,normalizeOpenAIResponse} from './openaiResponses.js';","import {openAIOptions,normalizeOpenAIResponse} from './openaiResponses.js';\nimport {isTaskProfile} from '../../public/js/lab/paseoTaskProfiles.js';");
 one('export function curationProfile(env,providers){','export function curationProfile(env,providers,requested){');
 one("const base=providers.select('openai-luna');","if(requested!==undefined&&!isTaskProfile(requested))throw fail(400,'Perfil de selección inválido.');\n const base=providers.select(requested??'openai-luna');");
 one("Luna directo no está configurado.","El perfil de OpenAI no está configurado.");
 one('const effort=env.OPENAI_CURATION_REASONING_EFFORT??base.reasoningEffort;','const effort=requested?base.reasoningEffort:env.OPENAI_CURATION_REASONING_EFFORT??base.reasoningEffort;');
 one("model:modelId(env,'OPENAI_CURATION_MODEL',base.model)","model:requested?base.model:modelId(env,'OPENAI_CURATION_MODEL',base.model)");
 one("Object.keys(body).sort().join(',')!=='revision,semanticHash,steps,themeId'","Object.keys(body).filter(k=>k!=='profile').sort().join(',')!=='revision,semanticHash,steps,themeId'||(body.profile!==undefined&&!isTaskProfile(body.profile))");
 one('curationProfile(providerEnv,providers);','curationProfile(providerEnv,providers,body.profile);');
 one('packet,profile.model,profile.maxTokens','packet,profile.id,profile.model,profile.maxTokens');
 one('La selección de Luna no pasó','La selección del modelo no pasó');
 one('Se agotó el tiempo de selección con Luna.','Se agotó el tiempo de selección con IA.');
});
edit(L+'paseoCurationView.js',(one,all)=>{
 one("import {mountCurationEvaluation} from './paseoCurationEvaluationView.js';","import {mountCurationEvaluation} from './paseoCurationEvaluationView.js';\nimport {mountTaskProfileSelect,taskProfiles} from './paseoTaskProfiles.js';");
 one('getEditorialVisibility=()=>null}={})','getEditorialVisibility=()=>null,profiles=[]}={})');
 one('Seleccionar fichas con IA · Luna','Seleccionar fichas con IA');
 one('let result=null,closed=false,busy=false,controller=null,evaluation=null;','const modelSelect=mountTaskProfileSelect(ia,profiles,\'\'),results=new Map();\n let result=null,closed=false,busy=false,controller=null,evaluation=null;');
 one("editorial.addEventListener('click',()=>{if(!closed)show(false);});","function showResult(){ia.textContent='Grafo seleccionado por IA';show(true);if(!evaluation)try{evaluation=mountCurationEvaluation(bar,packet,result,{getEditorialVisibility});}catch{const p=doc.createElement('p');p.className='paseo-note';p.textContent='No se pudo preparar la evaluación local. La selección sigue disponible.';bar.append(p);}}\n modelSelect.addEventListener('change',()=>{if(closed||busy)return;evaluation?.destroy();evaluation=null;result=results.get(modelSelect.value)||null;show(false);ia.textContent=result?'Ver selección guardada':'Seleccionar fichas con IA';status.textContent+=' Exportá las evaluaciones antes de cambiar de modelo.';});\n editorial.addEventListener('click',()=>{if(!closed)show(false);});");
 one('if(result){show(true);return;}','if(result){showResult();return;}');
 one('busy=true;ia.disabled=true;editorial.disabled=true;','busy=true;ia.disabled=true;editorial.disabled=true;modelSelect.disabled=true;const profile=modelSelect.value;');
 one('Luna está seleccionando fichas del catálogo…','El modelo está seleccionando fichas del catálogo…');
 one('JSON.stringify({revision:graph.revision,','JSON.stringify({...(profile?{profile}:{}),revision:graph.revision,');
 one("const selection=validateCuration(packet,body.selection);result={...body,selection};ia.textContent='Grafo seleccionado por IA';show(true);\n   try{evaluation=mountCurationEvaluation(bar,packet,result,{getEditorialVisibility});}catch{const p=doc.createElement('p');p.className='paseo-note';p.textContent='No se pudo preparar la evaluación local. La selección sigue disponible.';bar.append(p);}","const expected=taskProfiles(profiles).find(p=>p.id===profile);if(expected&&!body.noCandidates&&body.requestedModel!==expected.model)throw Error('El servidor no confirmó el modelo elegido.');\n   const selection=validateCuration(packet,body.selection);result={...body,selection};results.set(profile,result);showResult();");
 one('ia.disabled=false;editorial.disabled=false;','ia.disabled=false;editorial.disabled=false;modelSelect.disabled=false;');
});
edit(L+'paseoCurationEvaluationView.js',(one,all)=>{
 one('la selección de Luna','la selección del modelo');one('motivos de Luna','motivos del modelo');one("['Luna',report.curated]","[result.reportedModel||result.requestedModel||'IA',report.curated]");one('Luna omitió','El modelo omitió');one('Seleccionada por Luna','Seleccionada por IA');one('Omitida por Luna','Omitida por IA');one('Motivo de Luna:','Motivo del modelo:');
});
edit(S+'paseoConclusion.js',(one,all)=>{
 one("import {positiveInteger,milliseconds} from './providerConfig.js';","import {positiveInteger,milliseconds} from './providerConfig.js';\nimport {isTaskProfile} from '../../public/js/lab/paseoTaskProfiles.js';");
 one("Object.keys(b).sort().join(',')","Object.keys(b).filter(k=>k!=='profile').sort().join(',')");
 one("||(b.archiveConclusion!==undefined", "||(b.profile!==undefined&&(!isTaskProfile(b.profile)||b.action!=='generate'))||(b.archiveConclusion!==undefined");
 one('export function conclusionProfile(env){','export function conclusionProfile(env,requested){');
 one('El cierre con Sol está deshabilitado.','El cierre con IA está deshabilitado.');
 one(' // Habilitación propia: no modifica el selector habitual de Paseos.',' if(requested!==undefined&&!isTaskProfile(requested))throw fail(400,\'Perfil de cierre inválido.\');\n if(requested){const p=openAIProfiles(env,{maxTokens:8192}).find(p=>p.id===requested);if(!p)throw fail(503,\'Modelo de cierre no configurado.\');return {...p,maxTokens:positiveInteger(env,\'OPENAI_CONCLUSION_MAX_TOKENS\',12000),timeoutMs:milliseconds(env,\'OPENAI_CONCLUSION_TIMEOUT_MS\',180000)};}\n // Habilitación propia: no modifica el selector habitual de Paseos.');
 one('Sol no completó la solicitud','El modelo no completó la solicitud');one('Se agotó el tiempo de Sol.','Se agotó el tiempo del modelo de cierre.');
 one('conclusionProfile(providerEnv);','conclusionProfile(providerEnv,b.profile);');
 one("{error:'No hay una conclusión compatible guardada.',relatedResearch,", "{error:'No hay una conclusión compatible guardada.',contextHash:ctx.key,shared:ctx.shared,relatedResearch,");
});
edit(L+'paseoConclusionView.js',(one,all)=>{
 one("import {esc} from '../ui.js';","import {esc} from '../ui.js';\nimport {mountTaskProfileSelect} from './paseoTaskProfiles.js';");
 one('ensurePassport=null}={})','ensurePassport=null,profiles=[]}={})');
 one('Reflexionar sobre el paseo · Sol 6.2','Reflexionar sobre el paseo');
 one('Solo se llama a Sol si elegís generar.','Solo se consulta el modelo elegido si no existe un cierre compatible y elegís generar. La búsqueda no filtra por modelo.');
 one('Generar conclusión con Sol 6.2','Generar conclusión');
 one('let busy=false,closed=false,controller=null,result=null;','const modelSelect=mountTaskProfileSelect(reuse,profiles,\'\');\n let busy=false,closed=false,controller=null,result=null;');
 one('busy=true;reuse.disabled=generate.disabled=true;','busy=true;reuse.disabled=generate.disabled=modelSelect.disabled=true;');
 one('Sol está preparando el cuaderno de investigación…','El modelo está preparando el cuaderno de investigación…');
 one('JSON.stringify(conclusionRequest(graph,history,action))','JSON.stringify({...conclusionRequest(graph,history,action),...(action===\'generate\'&&modelSelect.value?{profile:modelSelect.value}:{})})');
 one('Sol podrá revisarlos','El modelo podrá revisarlos');one('Podés solicitar una generación con Sol.','Podés solicitar una generación.');one('antecedentes de sesión entregados a Sol','antecedentes de sesión entregados al modelo');
 one("'No hay conclusión compatible. Podés solicitar una generación.';return;","'No hay conclusión compatible. Podés solicitar una generación.';if(body.contextHash)status.textContent+=` · ${body.shared?'Canónico':'Privado'} · huella ${body.contextHash}`;return;");
 one('reuse.disabled=generate.disabled=false;','reuse.disabled=generate.disabled=modelSelect.disabled=false;');
});
edit(L+'paseoGraphView.js',(one,all)=>{
 one('onCurationQuota=()=>{}}={})','onCurationQuota=()=>{},profiles=[]}={})');
 one('onQuota:onCurationQuota,getEditorialVisibility','onQuota:onCurationQuota,profiles,getEditorialVisibility');
 one('if(opened.has(k))cy?.fit(undefined,24);','');one('if(faqOpened().has(id))cy?.fit(undefined,24);','');
 one("No es una demostración.';cy?.fit(undefined,24);","No es una demostración.';");
 one('doubleTap.reset();sync();cy?.fit(undefined,24);','doubleTap.reset();sync();');one('if(result.expanded)cy.fit(undefined,24);','');
 one('minZoom:.15,maxZoom:2.5,','minZoom:.15,maxZoom:2.5,wheelSensitivity:1.6,');
 one('N1-U.22.2 · Un clic','N1-U.22.2.1 · Un clic');
});
edit('public/js/views/labPaseosView.js',(one,all)=>{
 one('queryData:data,onCurationQuota','queryData:data,profiles:cap.profiles,onCurationQuota');
 one('ensurePassport:force=>passport.ensure(force)','profiles:cap.profiles,ensurePassport:force=>passport.ensure(force)');
});
// Secuencias: proyección visual de las transiciones existentes, no nuevas relaciones canónicas.
edit(L+'paseoCompactFaq.js',(one,all)=>{
 one('const arr=x=>Array.isArray(x)?x:[];',`const transitionLabels={
 'faq.etica.intro':['Del fin al agente','Posesión y ejercicio','Principios del aprendizaje','Dimensión política','Hacia la felicidad'],
 'faq.agathon.pros_hen':['Pluralidad de sentidos','Pregunta por la unidad','Hacia el bien humano'],
 'faq.lab.felicidad':['Del nombre al sentido','Precisar el fin','Añade autosuficiencia','Determina la actividad','Exige vida entera'],
 'faq.lab.ergon':['Busca función propia','Abre la investigación','Busca lo específico','Pregunta por excelencia','Determina el bien'],
 'faq.lab.alma':['Delimita el examen','Distingue funciones','Examina el deseo','Distingue participación','Dos modos de lógos'],
 'faq.lab.virtudes':['Del cuerpo al alma','Examina los deseos','Distingue modos','Clasifica virtudes','Abre la investigación'],
};
const arr=x=>Array.isArray(x)?x:[];`);
 one('return {label,parts};',`const transitions=[];const steps=arr(f.pasos),texts=arr(f.transiciones),names=transitionLabels[f.id]||[];
 if(texts.length===steps.length-1&&names.length===texts.length)for(let i=0;i<texts.length;i++){
  const from=parts.find(p=>p.stepId===steps[i].id&&p.sub===steps[i].sub_id),to=parts.find(p=>p.stepId===steps[i+1].id&&p.sub===steps[i+1].sub_id);
  if(from&&to&&clean(texts[i]))transitions.push({from:from.sub,to:to.sub,label:names[i],text:texts[i]});
 }
 return {label,parts,transitions};`);
 one('const items=new Map(),branches=new Map();','const items=new Map(),branches=new Map(),sequences=new Map();');
 one('if(list.length)branches.set(parent.id,list);',`if(list.length)branches.set(parent.id,list);
  const links=[];for(const t of parent.compact.transitions||[]){const from=list.find(x=>items.get(x.id).sub===t.from),to=list.find(x=>items.get(x.id).sub===t.to);if(!from||!to||from===to)continue;
   const id=\`visual-faq-sequence:\${parent.id}:\${t.from}:\${t.to}\`;
   if(items.has(id)||exploration.nodes.has(id)||exploration.edges.has(id))continue;
   items.set(id,{id,kind:'faq-secuencia',parentId:parent.id,source:from.id,target:to.id,label:t.label,text:t.text});links.push(id);
  }if(links.length)sequences.set(parent.id,links);`);
 one('return {items,branches};','return {items,branches,sequences};');
 one('nodes.add(child.id);edges.add(child.edgeId);}','nodes.add(child.id);edges.add(child.edgeId);}\n  for(const id of layer.sequences?.get(parent)||[])edges.add(id);');
 one("if(item.kind==='faq-visual')return", "if(item.kind==='faq-secuencia')return `<h3>${esc(item.label)}</h3><p>${esc(items.get(item.source)?.label)} → ${esc(items.get(item.target)?.label)}</p><p>${esc(item.text)}</p><p class=\"paseo-note\">Transición editorial del recorrido explicativo. No equivale a una inferencia demostrada.</p><button type=\"button\" data-graph-item=\"${esc(item.source)}\">Origen</button> <button type=\"button\" data-graph-item=\"${esc(item.target)}\">Destino</button>`;\n if(item.kind==='faq-visual')return");
 // Dejar el rótulo estructural en el inspector, no sobre cada arista radial.
 one("kind:'faq-visual',label:'Apoyo'","kind:'faq-visual',label:''");
 // Numeración visual de los pasos ya ordenados; no numerar apoyos del Proemio.
 one("return item?.compact?.label||item?.label||'';","return item?.compact?.label||(item?.kind==='faq-parte'&&/^p\\d+$/.test(item.stepId||'')?item.stepId.slice(1)+'. '+item.label:item?.kind==='faq-visual'?'Apoyo editorial':item?.label||'');");
});
// Estilo específico para distinguir secuencia editorial de pertenencia visual.
// Ya editamos el visor: aplicar al resultado de esa transformación, con una coincidencia exacta.
{
 const f=files.get(L+'paseoGraphView.js'),anchor="   {selector:'edge.ficha-relacion',style:";
 if(f.s.split(anchor).length!==2)throw Error('Estilo de secuencia ambiguo.');
 f.s=f.s.replace(anchor,"   {selector:'edge.faq-secuencia',style:{'line-style':'dashed','line-color':palette.sheetEdge,'target-arrow-color':palette.sheetEdge}},\n"+anchor);
}
add('public/scripts/check-n1u22.2.1.mjs',`import test from 'node:test';
import assert from 'node:assert/strict';
import {isTaskProfile,taskProfiles} from '../js/lab/paseoTaskProfiles.js';
import {compactFaq,createCompactFaqLayer,visibleCompactFaqs,compactFaqDetail,compactGraphLabel} from '../js/lab/paseoCompactFaq.js';
import {curationProfile,validateCurationRequest} from '../../src/llm/paseoCuration.js';
import {conclusionProfile,validateConclusionRequest} from '../../src/llm/paseoConclusion.js';
import {readFileSync} from 'node:fs';
const body={revision:'r',semanticHash:'a'.repeat(64),themeId:'t',steps:[{focus:'n04',kind:'inicio',question:'¿Qué es?'}]};
test('perfiles cerrados y filtrados',()=>{assert.equal(isTaskProfile('openai-sol'),true);assert.equal(isTaskProfile('https://otra.api'),false);assert.equal(taskProfiles([{id:'openai-sol',provider:'openai',label:'Sol',model:'sol'},{id:'openai-luna',provider:'dit',label:'Luna',model:'luna'}]).length,1);});
test('curador admite Sol y rechaza perfiles arbitrarios',()=>{const providers={select:id=>({id,provider:'openai',model:id,reasoningEffort:'high',maxTokens:1000,timeoutMs:10000})};assert.equal(curationProfile({},providers,'openai-sol').model,'openai-sol');assert.equal(curationProfile({},providers).id,'openai-luna');assert.throws(()=>curationProfile({},providers,'otro'));assert.doesNotThrow(()=>validateCurationRequest({...body,profile:'openai-sol'}));assert.throws(()=>validateCurationRequest({...body,profile:'otro'}));});
test('cierre mantiene Sol por defecto y permite Luna',()=>{const env={AGORA_PASEO_CONCLUSION_ENABLED:'1',OPENAI_API_KEY:'test'};assert.equal(conclusionProfile(env).id,'openai-sol');assert.equal(conclusionProfile(env,'openai-luna').id,'openai-luna');const b={...body,action:'generate',steps:body.steps.map(x=>({...x,origin:'editorial'}))};assert.doesNotThrow(()=>validateConclusionRequest({...b,profile:'openai-luna'}));assert.throws(()=>validateConclusionRequest({...b,action:'reuse',profile:'openai-luna'}));});
test('transiciones reales de FAQ, apertura y cierre sin mutar base',()=>{const f={id:'faq.lab.felicidad',pasos:['1095a17-20','1095a20-26','1097a34-b6','1097b20-21','1098a16-18','1100a3-5'].map((sub_id,i)=>({id:'p'+(i+1),sub_id,comentario:'Comentario '+i})),transiciones:['a','b','c','d','e']};const supports=f.pasos.map(p=>({sub:p.sub_id,unit:'u'}));const compact=compactFaq(f,null,supports);assert.equal(compact.transitions.length,5);const parent={id:'ficha:f',kind:'ficha',compact};const layer=createCompactFaqLayer({nodes:new Map([[parent.id,parent]]),edges:new Map()});const base={nodes:new Set([parent.id]),edges:new Set()};const open=visibleCompactFaqs(base,layer,new Set([parent.id]));assert.equal(open.nodes.size,7);assert.equal(open.edges.size,11);assert.equal(base.edges.size,0);assert.equal(visibleCompactFaqs(base,layer,new Set()).edges.size,0);const sequence=layer.items.get(layer.sequences.get(parent.id)[0]);assert.match(compactFaqDetail(sequence,layer.items),/a<\\/p>/);assert.equal(compactGraphLabel(layer.items.get(layer.branches.get(parent.id)[0].id)),'1. Acuerdo nominal');assert.equal(compactFaq(f,null,supports.slice(1)).transitions.length,4);});
test('encuadre solo por botón después de montaje',()=>{const source=readFileSync(new URL('../js/lab/paseoGraphView.js',import.meta.url),'utf8');assert.equal([...source.matchAll(/cy\\??\\.fit\\(/g)].length,1);assert.match(source,/wheelSensitivity:1\\.6/);});
`);
// Construir diff con Git sobre copias temporales; comprobar sintaxis y aplicación sin editar el repositorio.
const dir=mkdtempSync(path.join(tmpdir(),'agora-22.2.1-'));let patch='';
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
