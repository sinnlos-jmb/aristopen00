import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const base='b16ef0f1557d3d9d67c1b523147d9826930ada01';
const here=dirname(fileURLToPath(import.meta.url)),root=process.cwd(),output=join(root,'agora-lexico-proposiciones-22.7b.3a-r2.patch');
const expected={
 'public/js/lab/labCatalogGroups.js':'1e8362d398b1f443a1842067436cc5d7d73bdbaf',
 'public/js/views/lab.js':'09727840a0fa8868486e3e9ef2d3040587523466',
};
const added=['public/lab/proposiciones-ergon-piloto.json','public/js/lab/propositionPilot.js','public/js/lab/propositionGrammar.js','public/js/views/labPropositionView.js','public/scripts/check-proposition-pilot.mjs'];
const blob=b=>createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
const original=new Map(),next=new Map();
for(const [path,hash] of Object.entries(expected)){
 const bytes=readFileSync(join(root,path)),normalized=Buffer.from(bytes.toString('utf8').replace(/\r\n/g,'\n'));
 const src=blob(bytes)===hash?bytes:normalized;
 if(blob(src)!==hash)throw Error(`Base incompatible: ${path}. Esperado ${hash}, recibido ${blob(bytes)}. No se generó parche.`);
 original.set(path,src);next.set(path,src.toString('utf8'));
}
for(const path of added)if(existsSync(join(root,path)))throw Error(`El archivo nuevo ya existe: ${path}. No se sobrescribe.`);
function edit(path,a,b){const s=next.get(path),n=s.split(a).length-1;if(n!==1)throw Error(`Ancla incompatible: ${path} (${n} != 1)\n${a}`);next.set(path,s.replace(a,()=>b));}
edit('public/js/lab/labCatalogGroups.js',"['nucleos', 'Articulaciones semánticas']","['nucleos', 'Articulaciones semánticas'], ['proposiciones-ergon', 'Léxico y proposiciones · función humana']");
edit('public/js/views/lab.js','export const EXPERIMENTS = Object.freeze({',`export const EXPERIMENTS = Object.freeze({
  'proposiciones-ergon': {id:'proposiciones-ergon',tab:1,title:'Léxico y proposiciones · función humana',desc:'Lemas, sintagmas recursivos y proposiciones con fundamento textual.',tag:'22.7b.3a-r2 · Propuesta',icon:'🧩',featured:false},`);
edit('public/js/views/lab.js','export function createLabView(App, opts = {}) {',`export function createLabView(App, opts = {}) {
  if (opts.exp === 'proposiciones-ergon') return import('./labPropositionView.js').then(m=>m.createLabPropositionView());`);
for(const path of added)next.set(path,readFileSync(join(here,'files',path),'utf8'));
const temp=mkdtempSync(join(tmpdir(),'agora-prop-'));
const git=(args,options={})=>execFileSync('git',['-c','core.autocrlf=false',...args],{cwd:temp,stdio:['ignore','pipe','pipe'],...options});
function put(path,data){mkdirSync(dirname(join(temp,path)),{recursive:true});writeFileSync(join(temp,path),data);}
try{
 git(['init','-q']);for(const [path,src] of original)put(path,src);git(['add','--',...original.keys()]);
 put('package.json','{"type":"module"}\n');
 for(const [path,src] of next){put(path,src);if(path.endsWith('.json'))JSON.parse(src);else execFileSync(process.execPath,['--check',join(temp,path)],{stdio:'inherit'});}
 git(['add','-N','--',...added]);
 const patch=git(['diff','--binary','--full-index','--no-ext-diff','--',...next.keys()],{maxBuffer:10*1024*1024});
 if(!patch.length)throw Error('Parche vacío.');
 git(['apply','--cached','--check','-'],{input:patch,stdio:['pipe','pipe','pipe']});
 execFileSync('git',['apply','--check','-'],{cwd:root,input:patch,stdio:['pipe','pipe','pipe']});
 execFileSync(process.execPath,['--test',join(temp,'public/scripts/check-proposition-pilot.mjs')],{stdio:'inherit'});
 // Comprueba el catálogo modificado con la implementación real del navegador contextual.
 put('public/js/lab/labNavigation.js',readFileSync(join(root,'public/js/lab/labNavigation.js')));
 put('check-routing.mjs',`import assert from 'node:assert/strict';import {LAB_GROUPS,labExperimentHref,renderLabGroups} from './public/js/lab/labCatalogGroups.js';import {labNavigationContext} from './public/js/lab/labNavigation.js';const id='proposiciones-ergon';assert.equal(LAB_GROUPS.flatMap(g=>g.items).filter(([x])=>x===id).length,1);assert.equal(labExperimentHref(id),'#/lab/'+id);assert.equal(labNavigationContext('/lab/'+id).group.id,'investigacion');assert.ok(renderLabGroups({[id]:{id,title:id}},x=>String(x)).includes('href="#/lab/'+id+'"'));`);
 execFileSync(process.execPath,[join(temp,'check-routing.mjs')],{stdio:'inherit'});
 writeFileSync(output,patch);console.log(`Base ${base}: ${original.size} archivos verificados. Parche generado: ${output}\nNo se modificaron los archivos de la aplicación.`);
}finally{rmSync(temp,{recursive:true,force:true});}
