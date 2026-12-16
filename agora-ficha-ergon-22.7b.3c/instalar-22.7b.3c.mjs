import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const base='ecb2ac98c3787a7a2151742df260509ffab06e54';
const here=dirname(fileURLToPath(import.meta.url)),root=process.cwd(),output=join(root,'agora-ficha-ergon-22.7b.3c.patch');
const expected={
 'public/js/lab/labCatalogGroups.js':'aa26ca598be817a145b21f1abc96a23aad56e519',
 'public/js/views/lab.js':'0762ec6b54aefcf83a028f458778e8714b778d57',
 'public/js/views/labArgumentView.js':'f0d614b2bc0637bd1a4d926ae76e09902e584d95',
 'public/js/lab/educationSheetNetworkView.js':'fd75edc19c591529b5fd0dfe4c16d813b2b5f029',
};
const dependencies={
 'public/js/lab/argumentPilot.js':'bde61bd091ffb7da0f3d8061012ce4f9d4890a94',
 'public/lab/articulaciones-ergon-piloto.json':'aaa8e71583a2b6eabcb90addabbbe2d34a612aec',
 'public/js/lab/propositionGrammar.js':'daeab48326307004e0348c5681fa038aed6bf59e',
 'public/js/lab/propositionPilot.js':'412c67d95f4b714045297e1844ef35c1250e9dc5',
 'public/lab/proposiciones-ergon-piloto.json':'02382b9028b988a3b30630e4ab4d6f2136d8bbba',
 'public/js/views/labPropositionView.js':'104aa07ea337f6977d6ef5d4fa632c781ac5261b',
 'public/scripts/check-proposition-pilot.mjs':'1731fc883afc3a051420a0625948dacb7f8333a9',
 'public/scripts/check-argument-pilot.mjs':'cc48d10e21328f2bd6afb106e987833a706e2538',
 'public/js/lab/educationSheetNetwork.js':'06c20e149cc850c715b45bdadea36f73d16c8971',
 'public/js/lab/educationIntegrated.js':'dba319f8bb308584fb334d9d3f2d5a8371abfc52',
 'public/js/lab/educationSheetViewport.js':'b0908eb5269d0d83a60fef8631191b4261342472',
 'public/js/lab/cytoscapeLoader.js':'79aab95ece224e604e7c7e87737db2a148e7f7a2',
 'public/scripts/check-education-sheet-viewport.mjs':'d419f25531bab0c788da7f4ec532368abf17c82a',
 'public/js/lab/labNavigation.js':'7be26a568c2957ca6deb14815b7e2777ded2d409',
 'public/js/main.js':'258a418fbc9198efa81dbe4f3baa8b1ef0ecdad0',
 'public/lab/n1u1935e-nucleos-semanticos.json':'c91f55bc788276c4afed66535f60b61a00afd917',
 'public/labo/ficha-educacion.css':'f4b3164701ebbe53e5ec19bcc5d941590e819fad',
 'public/index.html':'9a695ee1d2adc43ad7a0674703cbedc114c3e238',
 'public/js/lab/labCorpus.js':'78e977d5905ba03eb24b3cd816999b3588e0a761',
 'public/js/lab/semanticNuclei.js':'61baef5e25123fa3fc24377f3ef5e5fb8dabac68',
};
const added=['public/lab/ficha-ergon-comparativa.json','public/js/lab/ergonComparativeSheet.js','public/js/views/labErgonSheetView.js','public/scripts/check-ergon-comparative-sheet.mjs'];
const blob=b=>createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
function checked(path,hash){const bytes=readFileSync(join(root,path)),normalized=Buffer.from(bytes.toString('utf8').replace(/\r\n/g,'\n'));const src=blob(bytes)===hash?bytes:normalized;if(blob(src)!==hash)throw Error(`Base incompatible: ${path}. Esperado ${hash}, recibido ${blob(bytes)}. No se generó parche.`);return src;}
const original=new Map(),next=new Map(),deps=new Map();
for(const [path,hash] of Object.entries(expected)){const src=checked(path,hash);original.set(path,src);next.set(path,src.toString('utf8'));}
for(const [path,hash] of Object.entries(dependencies))deps.set(path,checked(path,hash));
for(const path of added)if(existsSync(join(root,path)))throw Error(`El archivo nuevo ya existe: ${path}. No se sobrescribe.`);
let edits=0;
function edit(path,a,b){const s=next.get(path),n=s.split(a).length-1;if(n!==1)throw Error(`Ancla incompatible: ${path} (${n} != 1)\n${a}`);next.set(path,s.replace(a,()=>b));edits++;}
edit('public/js/lab/labCatalogGroups.js',"['argumentos-ergon', 'Argumentos y explicaciones · érgon']","['argumentos-ergon', 'Argumentos y explicaciones · érgon'], ['ficha-ergon', 'Ficha comparativa · argumento del érgon']");
edit('public/js/views/lab.js','export const EXPERIMENTS = Object.freeze({',`export const EXPERIMENTS = Object.freeze({
  'ficha-ergon': {id:'ficha-ergon',tab:1,title:'Ficha comparativa · argumento del érgon',desc:'Tres lecturas, red de fichas, articulaciones, examinación e interrogantes.',tag:'22.7b.3c · Propuesta',icon:'📖',featured:false},`);
edit('public/js/views/lab.js','export function createLabView(App, opts = {}) {',`export function createLabView(App, opts = {}) {
  if (opts.exp === 'ficha-ergon') return import('./labErgonSheetView.js').then(m=>m.createLabErgonSheetView());`);
let p='public/js/views/labArgumentView.js';
edit(p,'export function createLabArgumentView(){',`export async function loadArgumentPilot(signal){
 const [base,extension]=await Promise.all([loadPropositionPilot(signal),fetchLabJSON('/lab/articulaciones-ergon-piloto.json',signal)]);
 signal?.throwIfAborted();
 const m=buildArgumentPilot({base,extension,documentary:base.documentary,anchorMatches:containsAnchor});
 return {m,base};
}
export function createLabArgumentView(){`);
edit(p,"const [base,extension]=await Promise.all([loadPropositionPilot(controller.signal),fetchLabJSON('/lab/articulaciones-ergon-piloto.json',controller.signal)]);if(!live())return;const m=buildArgumentPilot({base,extension,documentary:base.documentary,anchorMatches:containsAnchor});render(panel,m);","const {m}=await loadArgumentPilot(controller.signal);if(!live())return;render(panel,m);");
edit(p,"Son preguntas de investigación, no conclusiones del sistema. En el siguiente incremento integraremos las interpretaciones en la ficha del érgon.","Son preguntas de investigación, no conclusiones del sistema. La ficha comparativa integra las lecturas y abre un horizonte de interrogación.");
edit(p,"panel.append(q);\n}","const next=n('a','Continuar: Ficha comparativa · argumento del érgon');next.href='#/lab/ficha-ergon';q.append(next);panel.append(q);\n}");
p='public/js/lab/educationSheetNetworkView.js';
edit(p,'{inspect,load=cargarCytoscape}={})','{inspect,load=cargarCytoscape,project=projectSheetNetwork,labels={},extraStyles=[]}={})');
edit(p,"add(root,'h2','Red de fichas · Formación humana');add(root,'p','Seleccioná un nodo y desplegá o retraé su rama. Las subfichas son propuestas editoriales locales, no pasos renombrados ni nuevas identidades canónicas.');","add(root,'h2',labels.title??'Red de fichas · Formación humana');add(root,'p',labels.description??'Seleccioná un nodo y desplegá o retraé su rama. Las subfichas son propuestas editoriales locales, no pasos renombrados ni nuevas identidades canónicas.');");
edit(p,"button(tools,'Expandir subfichas',()=>","button(tools,labels.expand??'Expandir subfichas',()=>");
edit(p,"l.append(' Mostrar aristas semánticas registradas');","l.append(' '+(labels.semantic??'Mostrar aristas semánticas registradas'));");
edit(p,"canvas.setAttribute('aria-label','Grafo de fichas, núcleos y manifestaciones');","canvas.setAttribute('aria-label',labels.canvas??'Grafo de fichas, núcleos y manifestaciones');");
edit(p,"add(root,'p','Azul: ficha · verde: núcleo · gris: manifestación. Línea discontinua: composición/uso/pertenencia; flecha continua: relación o transición registrada. No toda transición constituye una inferencia.','small');","add(root,'p',labels.legend??'Azul: ficha · verde: núcleo · gris: manifestación. Línea discontinua: composición/uso/pertenencia; flecha continua: relación o transición registrada. No toda transición constituye una inferencia.','small');");
edit(p,'visible=projectSheetNetwork(network,state.expanded,{semantic:state.semantic});','visible=project(network,state.expanded,{semantic:state.semantic});');
edit(p,`{selector:'edge[kind = "composicion"],edge[kind = "uso"],edge[kind = "manifestacion"]',style:{'line-style':'dashed','target-arrow-shape':'none','line-color':'#7898c7'}}]});`,`{selector:'edge[kind = "composicion"],edge[kind = "uso"],edge[kind = "manifestacion"]',style:{'line-style':'dashed','target-arrow-shape':'none','line-color':'#7898c7'}},...extraStyles]});`);
for(const path of added)next.set(path,readFileSync(join(here,'files',path),'utf8'));
const temp=mkdtempSync(join(tmpdir(),'agora-ergon-ficha-'));
const git=(args,options={})=>execFileSync('git',['-c','core.autocrlf=false',...args],{cwd:temp,stdio:['ignore','pipe','pipe'],...options});
function put(path,data){mkdirSync(dirname(join(temp,path)),{recursive:true});writeFileSync(join(temp,path),data);}
try{
 git(['init','-q']);for(const [path,src] of original)put(path,src);git(['add','--',...original.keys()]);
 put('package.json','{"type":"module"}\n');for(const [path,src] of deps)put(path,src);
 for(const [path,src] of next){put(path,src);if(path.endsWith('.json'))JSON.parse(src);else execFileSync(process.execPath,['--check',join(temp,path)],{stdio:'inherit'});}
 git(['add','-N','--',...added]);
 const patch=git(['diff','--binary','--full-index','--no-ext-diff','--',...next.keys()],{maxBuffer:10*1024*1024});
 if(!patch.length)throw Error('Parche vacío.');
 git(['apply','--cached','--check','-'],{input:patch,stdio:['pipe','pipe','pipe']});
 execFileSync('git',['apply','--check','-'],{cwd:root,input:patch,stdio:['pipe','pipe','pipe']});
 execFileSync(process.execPath,['--test',...['check-proposition-pilot.mjs','check-argument-pilot.mjs','check-ergon-comparative-sheet.mjs','check-education-sheet-viewport.mjs'].map(s=>join(temp,'public/scripts',s))],{stdio:'inherit'});
 put('check-routing.mjs',`import assert from 'node:assert/strict';import {LAB_GROUPS,labExperimentHref,renderLabGroups} from './public/js/lab/labCatalogGroups.js';import {labNavigationContext} from './public/js/lab/labNavigation.js';const id='ficha-ergon';assert.equal(LAB_GROUPS.flatMap(g=>g.items).filter(([x])=>x===id).length,1);assert.equal(labExperimentHref(id),'#/lab/'+id);assert.equal(labNavigationContext('/lab/'+id).group.id,'investigacion');assert.ok(renderLabGroups({[id]:{id,title:id}},x=>String(x)).includes('href="#/lab/'+id+'"'));`);
 execFileSync(process.execPath,[join(temp,'check-routing.mjs')],{stdio:'inherit'});
 writeFileSync(output,patch);console.log(`Base ${base}: ${original.size+deps.size} archivos verificados, ${edits} sustituciones. Parche generado: ${output}\nNo se modificaron los archivos de la aplicación.`);
}finally{rmSync(temp,{recursive:true,force:true});}
