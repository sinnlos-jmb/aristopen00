import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const base='72f67a4bee0619f7b5ef102df7bb58fc465ac43e';
const here=dirname(fileURLToPath(import.meta.url)),root=process.cwd(),output=join(root,'agora-argumentos-22.7b.3b.patch');
const expected={
 'public/js/lab/labCatalogGroups.js':'f0faee2b509d8db5f2ed4494b291751c872df22b',
 'public/js/views/lab.js':'e20edb5dfb8fcdffcd9f60c0c629c37ec5915842',
 'public/js/views/labPropositionView.js':'a3d54ffaa5165369581470262b2ab9d7032339f1',
};
const dependencies={
 'public/js/lab/propositionGrammar.js':'daeab48326307004e0348c5681fa038aed6bf59e',
 'public/js/lab/propositionPilot.js':'412c67d95f4b714045297e1844ef35c1250e9dc5',
 'public/lab/proposiciones-ergon-piloto.json':'02382b9028b988a3b30630e4ab4d6f2136d8bbba',
 'public/scripts/check-proposition-pilot.mjs':'1731fc883afc3a051420a0625948dacb7f8333a9',
 'public/js/lab/labNavigation.js':'7be26a568c2957ca6deb14815b7e2777ded2d409',
 'public/js/main.js':'258a418fbc9198efa81dbe4f3baa8b1ef0ecdad0',
 'public/lab/n1u1935e-nucleos-semanticos.json':'c91f55bc788276c4afed66535f60b61a00afd917',
};
const added=['public/lab/articulaciones-ergon-piloto.json','public/js/lab/argumentPilot.js','public/js/views/labArgumentView.js','public/scripts/check-argument-pilot.mjs'];
const blob=b=>createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
function checked(path,hash){const bytes=readFileSync(join(root,path)),normalized=Buffer.from(bytes.toString('utf8').replace(/\r\n/g,'\n'));const src=blob(bytes)===hash?bytes:normalized;if(blob(src)!==hash)throw Error(`Base incompatible: ${path}. Esperado ${hash}, recibido ${blob(bytes)}. No se generó parche.`);return src;}
const original=new Map(),next=new Map(),deps=new Map();
for(const [path,hash] of Object.entries(expected)){const src=checked(path,hash);original.set(path,src);next.set(path,src.toString('utf8'));}
for(const [path,hash] of Object.entries(dependencies))deps.set(path,checked(path,hash));
for(const path of added)if(existsSync(join(root,path)))throw Error(`El archivo nuevo ya existe: ${path}. No se sobrescribe.`);
function edit(path,a,b){const s=next.get(path),n=s.split(a).length-1;if(n!==1)throw Error(`Ancla incompatible: ${path} (${n} != 1)\n${a}`);next.set(path,s.replace(a,()=>b));}
edit('public/js/lab/labCatalogGroups.js',"['proposiciones-ergon', 'Léxico y proposiciones · función humana']","['proposiciones-ergon', 'Léxico y proposiciones · función humana'], ['argumentos-ergon', 'Argumentos y explicaciones · érgon']");
edit('public/js/views/lab.js','export const EXPERIMENTS = Object.freeze({',`export const EXPERIMENTS = Object.freeze({
  'argumentos-ergon': {id:'argumentos-ergon',tab:1,title:'Argumentos y explicaciones · érgon',desc:'Articulaciones proposicionales, nexos y comparación de lecturas del érgon.',tag:'22.7b.3b · Propuesta',icon:'🧩',featured:false},`);
edit('public/js/views/lab.js','export function createLabView(App, opts = {}) {',`export function createLabView(App, opts = {}) {
  if (opts.exp === 'argumentos-ergon') return import('./labArgumentView.js').then(m=>m.createLabArgumentView());`);
edit('public/js/views/labPropositionView.js','async function load(signal){','export async function load(signal){');
edit('public/js/views/labPropositionView.js','return buildPropositionPilot({pilot,catalog,lectura,check,contractIssues,hashError,anchorMatches:containsAnchor,passages});','return {...buildPropositionPilot({pilot,catalog,lectura,check,contractIssues,hashError,anchorMatches:containsAnchor,passages}),documentary:{check,passages}};');
edit('public/js/views/labPropositionView.js','function phraseTree(g,id,label,choose,depth=0){','export function phraseTree(g,id,label,choose,depth=0){');
edit('public/js/views/labPropositionView.js',"panel.append(node('p','Próximo incremento: articular proposiciones en argumentos y explicaciones. No se han registrado premisas, conclusiones ni aristas inferenciales en este piloto.','hint'));","panel.append(node('p','Este catálogo conserva las tres proposiciones originales sin roles inferenciales. La articulación de argumentos y explicaciones se desarrolla en el siguiente instrumento.','hint'));const next=node('a','Continuar: Argumentos y explicaciones · érgon');next.href='#/lab/argumentos-ergon';panel.append(next);");
for(const path of added)next.set(path,readFileSync(join(here,'files',path),'utf8'));
const temp=mkdtempSync(join(tmpdir(),'agora-arg-'));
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
 execFileSync(process.execPath,['--test',join(temp,'public/scripts/check-proposition-pilot.mjs'),join(temp,'public/scripts/check-argument-pilot.mjs')],{stdio:'inherit'});
 put('check-routing.mjs',`import assert from 'node:assert/strict';import {LAB_GROUPS,labExperimentHref,renderLabGroups} from './public/js/lab/labCatalogGroups.js';import {labNavigationContext} from './public/js/lab/labNavigation.js';const id='argumentos-ergon';assert.equal(LAB_GROUPS.flatMap(g=>g.items).filter(([x])=>x===id).length,1);assert.equal(labExperimentHref(id),'#/lab/'+id);assert.equal(labNavigationContext('/lab/'+id).group.id,'investigacion');assert.ok(renderLabGroups({[id]:{id,title:id}},x=>String(x)).includes('href="#/lab/'+id+'"'));`);
 execFileSync(process.execPath,[join(temp,'check-routing.mjs')],{stdio:'inherit'});
 writeFileSync(output,patch);console.log(`Base ${base}: ${original.size+deps.size} archivos verificados. Parche generado: ${output}\nNo se modificaron los archivos de la aplicación.`);
}finally{rmSync(temp,{recursive:true,force:true});}
