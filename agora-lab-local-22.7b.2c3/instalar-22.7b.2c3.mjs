import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const base='57ad81bb7a1dd239adc9b782294168f6f587af44';
const here=dirname(fileURLToPath(import.meta.url)),root=process.cwd();
const output=join(root,'agora-lab-local-22.7b.2c3.patch');
const expected={
 'public/js/lab/labCatalogGroups.js':'ac21a7e3a2e4f3882a14b376e83d669365740a5e',
 'public/js/views/lab.js':'2fa9b27f9d2d109a1190784c184b7854f53f2ce5',
 'public/labo/js/views/config.js':'195e936ffeaf4954e1098a7dca16e84b23057dc7',
 'public/labo/js/views/historial.js':'a7c907c408049f17cf3ec0967eebf9723b1e926f',
 'public/scripts/check-lab-unification.mjs':'6999848c4fa9285c435240404d06880ebe8587fb',
};
const added={
 'public/labo/js/localToolsLifecycle.js':'localToolsLifecycle.js',
 'public/js/views/labLocalToolsView.js':'labLocalToolsView.js',
 'public/scripts/check-local-tools.mjs':'check-local-tools.mjs',
 'public/scripts/check-local-tools-view.mjs':'check-local-tools-view.mjs',
};
function blob(buf){return createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');}
const original=new Map(),next=new Map();
for(const [path,hash] of Object.entries(expected)){
 const bytes=readFileSync(join(root,path)),normalized=Buffer.from(bytes.toString('utf8').replace(/\r\n/g,'\n'));
 if(blob(bytes)!==hash&&blob(normalized)!==hash)throw Error(`Base incompatible: ${path}. Esperado ${hash}, recibido ${blob(bytes)}. No se generó parche.`);
 const src=blob(bytes)===hash?bytes:normalized;original.set(path,src);next.set(path,src.toString('utf8'));
}
for(const path of Object.keys(added))if(existsSync(join(root,path)))throw Error(`El archivo nuevo ya existe: ${path}. No se sobrescribe.`);
function edit(path,a,b){const s=next.get(path),n=s.split(a).length-1;if(n!==1)throw Error(`Ancla incompatible: ${path} (${n} != 1)\n${a.slice(0,160)}`);next.set(path,s.replace(a,()=>b));}
let p='public/js/lab/labCatalogGroups.js';
edit(p,"  'labo-config':'config', 'labo-historial':'historial', 'labo-grafos':'grafos', 'labo-agentes':'agentes'","  'labo-grafos':'grafos', 'labo-agentes':'agentes'");
edit(p,"'Configuración · transitorio'","'Configuración de recuperación'");
edit(p,"'Historial · transitorio'","'Historial de consultas'");
edit(p,'Explorá herramientas de búsqueda y patrones; los accesos transitorios conservan la aplicación histórica.','Explorá herramientas de búsqueda y patrones sobre el corpus activo.');
p='public/js/views/lab.js';
edit(p,'export const EXPERIMENTS = Object.freeze({',`export const EXPERIMENTS = Object.freeze({
  'labo-config': {id:'labo-config',tab:3,title:'Configuración de recuperación',desc:'Preferencias de búsqueda y política de voces del corpus.',tag:'22.7b.2c.3',icon:'⚙️',featured:false},
  'labo-historial': {id:'labo-historial',tab:3,title:'Historial de consultas',desc:'Recuperá, exportá e importá consultas y evaluaciones locales.',tag:'22.7b.2c.3',icon:'📚',featured:false},`);
edit(p,'export function createLabView(App, opts = {}) {',`export function createLabView(App, opts = {}) {
  if (['labo-config','labo-historial'].includes(opts.exp)) return import('./labLocalToolsView.js').then(m=>m.createLabLocalToolsView(opts.exp));`);
p='public/labo/js/views/config.js';
edit(p,"import { esc, toast } from '../ui.js';","import { esc, toast } from '../ui.js';\nimport {localToolActive} from '../localToolsLifecycle.js';");
edit(p,'export async function render(root, app) {',"export async function render(root, app) {\n  if(!localToolActive(app,'config'))return;\n  const notify=message=>{if(localToolActive(app,'config'))(app.notify||toast)(message);};");
edit(p,'    event.preventDefault();\n    const form = new FormData(event.currentTarget);',"    event.preventDefault();\n    if(!localToolActive(app,'config'))return;\n    const form = new FormData(event.currentTarget);");
edit(p,"    toast('Configuración guardada.');","    notify('Configuración guardada.');");
// La vista histórica conserva su contrato; se reemplaza íntegramente para evitar anclas solapadas.
next.set('public/labo/js/views/historial.js',readFileSync(join(here,'historial-view.js'),'utf8'));
p='public/scripts/check-lab-unification.mjs';
edit(p,"'labo-recorrido-anterior','editor','nuevo'","'labo-recorrido-anterior','labo-config','labo-historial','editor','nuevo'");
edit(p,"'labo-recorrido-anterior','nuevo'","'labo-recorrido-anterior','labo-config','labo-historial','nuevo'");
edit(p,'cuatro accesos históricos y cinco vistas nativas','dos marcadores históricos y siete vistas nativas');
edit(p,'Object.keys(LEGACY_LAB).length,4','Object.keys(LEGACY_LAB).length,2');
edit(p,"assert.equal(labNavigationContext('/lab/editor').active,'trayectorias');","assert.equal(labNavigationContext('/lab/editor').active,'trayectorias');assert.equal(labNavigationContext('/lab/labo-config').group.id,'taller');assert.equal(labNavigationContext('/lab/labo-historial').group.id,'taller');");
for(const [path,name] of Object.entries(added))next.set(path,readFileSync(join(here,name),'utf8'));
const temp=mkdtempSync(join(tmpdir(),'agora-c3-'));
const git=(args,options={})=>execFileSync('git',['-c','core.autocrlf=false',...args],{cwd:temp,stdio:['ignore','pipe','pipe'],...options});
function put(path,data){mkdirSync(dirname(join(temp,path)),{recursive:true});writeFileSync(join(temp,path),data);}
try{
 git(['init','-q']);for(const [path,src] of original)put(path,src);git(['add','--',...original.keys()]);
 put('package.json','{"type":"module"}\n');
 for(const [path,src] of next){put(path,src);execFileSync(process.execPath,['--check',join(temp,path)],{stdio:'inherit'});}
 git(['add','-N','--',...Object.keys(added)]);
 const patch=git(['diff','--binary','--full-index','--no-ext-diff','--',...next.keys()],{maxBuffer:10*1024*1024});
 if(!patch.length)throw Error('Parche vacío.');
 git(['apply','--cached','--check','-'],{input:patch,stdio:['pipe','pipe','pipe']});
 execFileSync('git',['apply','--check','-'],{cwd:root,input:patch,stdio:['pipe','pipe','pipe']});
 // Dependencias originales de solo lectura para probar el renderizador real en el temporal.
 for(const path of ['public/labo/js/historial.js','public/labo/js/ui.js','public/labo/js/store.js','public/labo/js/buscar.js','public/shared/escape-html.js'])put(path,readFileSync(join(root,path)));
 execFileSync(process.execPath,['--test',join(temp,'public/scripts/check-local-tools.mjs'),join(temp,'public/scripts/check-local-tools-view.mjs')],{stdio:'inherit'});
 writeFileSync(output,patch);console.log(`Base ${base}: ${original.size} archivos verificados. Parche generado: ${output}\nNo se modificaron los archivos de la aplicación. Aplicá con git apply si estás conforme.`);
}finally{rmSync(temp,{recursive:true,force:true});}
