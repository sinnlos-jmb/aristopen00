import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const base='a7065cf1a97fdf5d4e9446e371833b318c9eca15';
const here=dirname(fileURLToPath(import.meta.url));
const root=process.cwd();
const output=join(root,'agora-lab-recorridos-22.7b.2c2.patch');
const expected={
 'public/js/lab/labCatalogGroups.js':'0c4d1609fd58163a04e3f8d750e86d30570d6fb7',
 'public/js/views/lab.js':'6f9b4fd634d22486155afb622fe6432b2e8de83a',
 'public/labo/js/store.js':'245d83d48e66037cb808f7dc023b128dfe77b1d0',
 'public/labo/js/views/fase-cero.js':'131f0541cd7e2161c6c1917f4258a7341e8302f7',
 'public/labo/js/views/recorrido.js':'f7acb3fa903e958a9e118dd9032d4695803a6d9c',
 'public/labo/js/views/fase-cero-stream.js':'c15819e21b85102a6ebc39229f7ae9f2db90bcc1',
 'public/labo/js/stream-container.js':'761ba9087bad8e2e67fe7c7103851a96e7242f8d',
 'public/labo/js/stream.js':'382a0eee3a1ab40aef4ea4efa9a94e5a6c604fb4',
 'public/labo/js/main.js':'d76a9c050036e646e579c91c4da0e40773101abf',
 'public/scripts/check-lab-unification.mjs':'07abee3bc4940a75dd7f76e3afeca5246be7bb3d',
};
const added={
 'public/labo/js/courseLifecycle.js':'courseLifecycle.js',
 'public/js/views/labCourseView.js':'labCourseView.js',
 'public/scripts/check-course-lifecycle.mjs':'check-course-lifecycle.mjs',
};
function blob(buf){return createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');}
const original=new Map(),next=new Map();
for(const [path,hash] of Object.entries(expected)){
 const bytes=readFileSync(join(root,path));
 // En Windows, Git puede haber aplicado autocrlf. Validar LF normalizado solo si coincide exactamente con el blob.
 const normalized=Buffer.from(bytes.toString('utf8').replace(/\r\n/g,'\n'));
 if(blob(bytes)!==hash&&blob(normalized)!==hash)throw Error(`Base incompatible: ${path}. Esperado ${hash}, recibido ${blob(bytes)}. No se generó parche.`);
 const src=blob(bytes)===hash?bytes:normalized;original.set(path,src);next.set(path,src.toString('utf8'));
}
for(const path of Object.keys(added))if(existsSync(join(root,path)))throw Error(`El archivo nuevo ya existe: ${path}. No se sobrescribe.`);
function edit(path,a,b,count=1){const src=next.get(path),actual=src.split(a).length-1;if(actual!==count)throw Error(`Ancla incompatible: ${path} (${actual} != ${count})\n${a.slice(0,160)}`);next.set(path,src.split(a).join(b));}
let p='public/js/lab/labCatalogGroups.js';
edit(p,"  'labo-recorrido':'recorrido',\n  'labo-stream':'recorrido-stream', 'labo-recorrido-anterior':'recorrido-anterior',\n",'');
for(const label of ['Bot stream','Recorrido','Recorrido anterior'])edit(p,`'${label} · transitorio'`,`'${label}'`);
p='public/js/views/lab.js';
edit(p,'export const EXPERIMENTS = Object.freeze({',`export const EXPERIMENTS = Object.freeze({
  'labo-recorrido': {id:'labo-recorrido',tab:1,title:'Recorrido · fase cero',desc:'Tres conceptos, fichas y lecturas del guion editorial.',tag:'22.7b.2c.2',icon:'🧭',featured:false},
  'labo-stream': {id:'labo-stream',tab:1,title:'Bot stream',desc:'Conversación guiada, recuperación y escritura simulada.',tag:'22.7b.2c.2',icon:'💬',featured:false},
  'labo-recorrido-anterior': {id:'labo-recorrido-anterior',tab:1,title:'Recorrido anterior',desc:'Guion local original, lecturas y retorno a la pregunta.',tag:'22.7b.2c.2',icon:'🧭',featured:false},`);
edit(p,'export function createLabView(App, opts = {}) {',`export function createLabView(App, opts = {}) {
  if (['labo-recorrido','labo-stream','labo-recorrido-anterior'].includes(opts.exp)) return import('./labCourseView.js').then(m=>m.createLabCourseView(opts.exp));`);
p='public/labo/js/store.js';
edit(p,'export async function loadCourseModel(app,tipo) {','export async function loadCourseModel(app,tipo,signal=app.signal) {');
edit(p,"encodeURIComponent(app.revision)}`,{cache:'no-store'}));","encodeURIComponent(app.revision)}`,{cache:'no-store',signal}));\n  signal?.throwIfAborted();");
edit(p,'export async function loadReadings(app,model) {','export async function loadReadings(app,model,signal=app.signal) {\n  signal?.throwIfAborted();');
edit(p,"cache:'no-store',body:JSON.stringify({revision:app.revision,ids:ids.slice(i,i+100)})}));","cache:'no-store',signal,body:JSON.stringify({revision:app.revision,ids:ids.slice(i,i+100)})}));\n    signal?.throwIfAborted();");
edit(p,'export async function remoteCommand(revision,tipo,payload){','export async function remoteCommand(revision,tipo,payload,signal){');
edit(p,"cache:'no-store',body:JSON.stringify({revision,tipo,...payload})}","cache:'no-store',signal,body:JSON.stringify({revision,tipo,...payload})}");
p='public/labo/js/views/fase-cero.js';
edit(p,'let modalReturn=null;',"import {courseActive} from '../courseLifecycle.js';\nconst notify=(app,message)=>{if(courseActive(app))(app.notify||toast)(message);};");
edit(p,' options.cleanup?.();const storageKey',' if(!courseActive(app))return;\n options.cleanup?.();const storageKey');
edit(p," if(!app.zeroModel)app.zeroModel=await loadCourseModel(app,'fase');\n await loadReadings(app,app.zeroModel);"," try {\n if(!app.zeroModel)app.zeroModel=await loadCourseModel(app,'fase');\n await loadReadings(app,app.zeroModel);\n } catch(error) {if(!courseActive(app))return;throw error;}\n if(!courseActive(app))return;");
edit(p,'const nav=document.querySelector(`','const nav=app.native?null:document.querySelector(`');
edit(p,'const save=()=>{try{','const save=()=>{if(!courseActive(app))return;try{');
edit(p,'const act=async a=>{if(options.isBusy','const act=async a=>{if(!courseActive(app))return;if(options.isBusy');
edit(p,'await render(root,app,options);const target=','await render(root,app,options);if(!courseActive(app))return;const target=');
edit(p,'else window.scrollTo(0,0);','else if(!app.native)window.scrollTo(0,0);');
edit(p,"JSON.parse(await f.text()),m);if(!confirm(","JSON.parse(await f.text()),m);if(!courseActive(app))return;if(!confirm(");
edit(p,"toast(app.zeroNotice)","notify(app,app.zeroNotice)");
edit(p,"toast('Fase cero importada.')","notify(app,'Fase cero importada.')");
edit(p,"catch(e){toast(e.message);}","catch(e){notify(app,e.message);}");
edit(p,'options.beforeLog?.();const m=','if(!courseActive(app))return;options.beforeLog?.();const m=');
edit(p,'root.append(d);modalReturn=button;','root.append(d);');
edit(p,'(options.logReturnTarget?.(modalReturn)||modalReturn)?.focus({preventScroll:true});','if(courseActive(app))(options.logReturnTarget?.(button)||button)?.focus({preventScroll:true});');
p='public/labo/js/views/recorrido.js';
edit(p,"import { href } from '../router.js';","import {courseActive,courseHref} from '../courseLifecycle.js';\nconst notify=(app,message)=>{if(courseActive(app))(app.notify||toast)(message);};");
edit(p,'export async function render(root,app){','export async function render(root,app){\n if(!courseActive(app))return;');
edit(p," if(!app.botModel)app.botModel=await loadCourseModel(app,'bot');\n await loadReadings(app,app.botModel);"," try {\n if(!app.botModel)app.botModel=await loadCourseModel(app,'bot');\n await loadReadings(app,app.botModel);\n } catch(error) {if(!courseActive(app))return;throw error;}\n if(!courseActive(app))return;");
edit(p,`const nav=document.querySelector('[data-section="recorrido"]')`,`const nav=app.native?null:document.querySelector('[data-section="recorrido"]')`);
edit(p,"s.page==='home'?home(s,m):","s.page==='home'?home(s,m,app):");
edit(p,'const act=a=>{app.botState=','const act=a=>{if(!courseActive(app))return;app.botState=');
edit(p,"render(root,app).then(()=>{root.querySelector('.bot-focus')","render(root,app).then(()=>{if(!courseActive(app))return;root.querySelector('.bot-focus')");
edit(p,"window.scrollTo({top:0,behavior:'instant'});","if(!app.native)window.scrollTo({top:0,behavior:'instant'});");
edit(p,"JSON.parse(await file.text()),m);if(!confirm(","JSON.parse(await file.text()),m);if(!courseActive(app))return;if(!confirm(");
for(const arg of ["'Recorrido importado.'","e.message","'Inquietud guardada localmente para revisión.'","'Evaluación guardada; no cambia las respuestas.'","app.botNotice"])edit(p,`toast(${arg})`,`notify(app,${arg})`);
edit(p,'function save(app){try{','function save(app){if(!courseActive(app))return;try{');
edit(p,`const a=document.querySelector('[data-section="recorrido"]')`,`const a=app.native?null:document.querySelector('[data-section="recorrido"]')`);
edit(p,'function home(s,m){','function home(s,m,app){');
edit(p,"${href('buscar',{mode:'libre',q:n.text,src:'paragraphs'})}","${esc(courseHref(app,'buscar',{mode:'libre',q:n.text,src:'paragraphs'}))}");
p='public/labo/js/views/fase-cero-stream.js';
edit(p,"import {mountCourseChat,updateCourseChat} from '../stream-container.js';","import {mountCourseChat,updateCourseChat,unmountCourseChat} from '../stream-container.js';\nimport {createStreamRegistry,courseActive} from '../courseLifecycle.js';");
edit(p,'let active=null,epoch=0;\nexport function dispose(){epoch++;active?.cancel();active=null;}','const registry=createStreamRegistry();\nexport function dispose(root){registry.dispose(root); }');
edit(p," dispose();\n if(!app.zeroModel)app.zeroModel=await loadCourseModel(app,'fase');\n await loadReadings(app,app.zeroModel);",` if(!courseActive(app))return;
 const session=registry.begin(root,app,()=>{unmountCourseChat(root);root.onsubmit=null;});
 if(!session.live())return;
 try {
 if(!app.zeroModel)app.zeroModel=await loadCourseModel(app,'fase',session.signal);
 await loadReadings(app,app.zeroModel,session.signal);
 } catch(error) {if(!session.live())return;dispose(root);throw error;}
 if(!session.live())return;`);
// Usar la llamada de montaje completa; unmountCourseChat contiene el mismo sufijo.
edit(p,"root.classList.add('bot-view','zero-view','stream-view','stream-unified','stream-textual');mountCourseChat(root);","root.classList.add('bot-view','zero-view','stream-view','stream-unified','stream-textual');mountCourseChat(root,app);");
edit(p,'function save(){try{','function save(){if(!session.live())return;try{');
edit(p,'if(animate&&v.newBot)active=revealTurn(v.newBot,root,{textOnly:true,onComplete:()=>{active=null;if(v.follow)v.panel.scrollTop=v.panel.scrollHeight;}});','if(animate&&v.newBot)session.setPlayer(revealTurn(v.newBot,root,{textOnly:true,onComplete:()=>{session.clearPlayer();if(session.live()&&v.follow)v.panel.scrollTop=v.panel.scrollHeight;}}));');
edit(p,'if(busy)return false;','if(!session.live()||busy)return false;');
edit(p,'busy=true;input.disabled=true;const previousEpoch=epoch;','busy=true;input.disabled=true;');
edit(p,'await remoteCommand(app.revision,request.tipo,request.payload);if(previousEpoch!==epoch)return false;','await remoteCommand(app.revision,request.tipo,request.payload,session.signal);if(!session.live())return false;');
edit(p,'if(previousEpoch===epoch){','if(session.live()){');
edit(p,'finally{busy=false;input.disabled=false;}','finally{busy=false;if(session.live())input.disabled=false;}');
edit(p,'active?.finish();dispose();const next=','if(!session.live())return false;session.finish();const next=');
edit(p,"if(!text.trim()){active?.finish();return;}if(await act({type:'command',text})){","if(!session.live())return;if(!text.trim()){session.finish();return;}if(await act({type:'command',text})&&session.live()){");
edit(p,"}input.focus({preventScroll:true});};","}if(session.live())input.focus({preventScroll:true});};");
edit(p,'JSON.parse(await file.text()),m);app.coursePendingImport=next;','JSON.parse(await file.text()),m);if(!session.live())return;app.coursePendingImport=next;');
edit(p,"finally{el.value='';input.focus({preventScroll:true});}","finally{if(session.live()){el.value='';input.focus({preventScroll:true});}}");
p='public/labo/js/stream-container.js';
edit(p,"import {esc} from './ui.js';","import {esc} from './ui.js';\nimport {courseHref} from './courseLifecycle.js';");
edit(p,'export function mountCourseChat(root){\n let v=mounted.get(root);if(v?.panel.parentNode===root)return v;','export function unmountCourseChat(root){const v=mounted.get(root);if(!v)return;v.observer?.disconnect();v.panel.removeEventListener(\'scroll\',v.onScroll);mounted.delete(root);}\nexport function mountCourseChat(root,app={}){\n let v=mounted.get(root);if(v?.panel.parentNode===root)return v;unmountCourseChat(root);');
edit(p,'href="#/recorrido"','href="${esc(courseHref(app,\'recorrido\'))}"');
edit(p,"v.panel.addEventListener('scroll',()=>{v.follow=v.panel.scrollHeight-v.panel.clientHeight-v.panel.scrollTop<90;});","v.onScroll=()=>{v.follow=v.panel.scrollHeight-v.panel.clientHeight-v.panel.scrollTop<90;};v.panel.addEventListener('scroll',v.onScroll);");
p='public/labo/js/stream.js';
edit(p,'panel.contains(document.activeElement)','panel.contains(panel.getRootNode().activeElement)');
p='public/labo/js/main.js';
edit(p,'streamView.dispose();','streamView.dispose(root);');
p='public/scripts/check-lab-unification.mjs';
edit(p,"'labo-buscar','labo-vectorial','editor'","'labo-buscar','labo-vectorial','labo-recorrido','labo-stream','labo-recorrido-anterior','editor'");
edit(p,"'labo-buscar','labo-vectorial','nuevo'","'labo-buscar','labo-vectorial','labo-recorrido','labo-stream','labo-recorrido-anterior','nuevo'");
edit(p,'siete accesos históricos y dos vistas de recuperación nativas','cuatro accesos históricos y cinco vistas nativas');
edit(p,'Object.keys(LEGACY_LAB).length,7','Object.keys(LEGACY_LAB).length,4');
for(const [path,name] of Object.entries(added))next.set(path,readFileSync(join(here,name),'utf8'));
// Generar diff contra originales verificados sin modificar el árbol del usuario.
const temp=mkdtempSync(join(tmpdir(),'agora-c2-'));
const git=(args,options={})=>execFileSync('git',['-c','core.autocrlf=false',...args],{cwd:temp,stdio:['ignore','pipe','pipe'],...options});
function put(path,data){mkdirSync(dirname(join(temp,path)),{recursive:true});writeFileSync(join(temp,path),data);}
try{
 git(['init','-q']);for(const [path,src] of original)put(path,src);git(['add','--',...original.keys()]);
 put('package.json','{"type":"module"}\n');
 for(const [path,src] of next){put(path,src);if(/\.m?js$/.test(path))execFileSync(process.execPath,['--check',join(temp,path)],{stdio:'inherit'});}
 git(['add','-N','--',...Object.keys(added)]);
 const patch=git(['diff','--binary','--full-index','--no-ext-diff','--',...next.keys()],{maxBuffer:10*1024*1024});
 if(!patch.length)throw Error('Parche vacío.');
 // Verificar contra el índice de originales y contra la copia de trabajo real, sin aplicar.
 git(['apply','--cached','--check','-'],{input:patch,stdio:['pipe','pipe','pipe']});
 execFileSync('git',['apply','--check','-'],{cwd:root,input:patch,stdio:['pipe','pipe','pipe']});
 execFileSync(process.execPath,['--test',join(temp,'public/scripts/check-course-lifecycle.mjs')],{stdio:'inherit'});
 writeFileSync(output,patch);console.log(`Base ${base}: ${original.size} archivos verificados. Parche generado: ${output}\nNo se modificaron los archivos de la aplicación. Aplicá con git apply si estás conforme.`);
}finally{rmSync(temp,{recursive:true,force:true});}
