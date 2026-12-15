import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {dirname,join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
const base=process.cwd(), packageDir=dirname(fileURLToPath(import.meta.url));
const expected={
 'public/js/router.js':'b38ac018049249b8d2ef377b03edeafc5332f125',
 'public/js/views/lab.js':'4af42fa0f7000ac5193ba5b094e12019de046632',
 'public/js/lab/labCatalogGroups.js':'9c4796f5a72b0fd384a5b9cd65593c4067dc004f',
 'public/js/lab/labNavigation.js':'7be26a568c2957ca6deb14815b7e2777ded2d409',
 'public/labo/js/views/busqueda.js':'1c8dd8cd3ded1556c10baeb53284c2fa1ae3eb09',
 'public/labo/js/views/constructor.js':'0122a00c520c4594593fa5bcd0bd585a5902431c',
 'public/labo/js/views/vectorial.js':'8778e3e7191e34aa1d9bdd144b01ff553dc9b425',
 'public/labo/js/store.js':'ee869ca19723b033c89068382c68f29d596a87a8',
 'public/labo/css/labo.css':'36291c1dd26ea15f56005d7bdb58d2e1042565aa',
 'public/scripts/check-lab-unification.mjs':'1083b3f2d52fea1fa1593071ebf16d72c9c2a32d',
};
const git=(args,cwd=base)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']});
const blob=b=>createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
const old={},next={};
function one(s,a,b){if(s.split(a).length!==2)throw Error('Ancla no única: '+a.slice(0,100));return s.replace(a,()=>b);}
function all(s,a,b,n){if(s.split(a).length!==n+1)throw Error('Cantidad inesperada: '+a);return s.replaceAll(a,()=>b);}
function edit(path,fn){next[path]=fn(old[path].toString('utf8'));}
function put(path,file){if(existsSync(join(base,path)))throw Error('El archivo nuevo ya existe: '+path);next[path]=readFileSync(join(packageDir,file),'utf8');}
try {
 if(resolve(git(['rev-parse','--show-toplevel']).trim())!==resolve(base))throw Error('Ejecutá desde la raíz del repositorio.');
 for(const [p,h] of Object.entries(expected)){const b=readFileSync(join(base,p));if(blob(b)!==h){
 // Git checkout en Windows puede convertir LF a CRLF. Solo se admite si el blob normalizado coincide.
 const normalized=Buffer.from(b.toString('utf8').replace(/\r\n/g,'\n'),'utf8');if(blob(normalized)!==h)throw Error('Hash incompatible: '+p+' (esperado '+h+', obtenido '+blob(b)+')');old[p]=normalized;
 }else old[p]=b;}
 edit('public/js/router.js',s=>one(s,"const h = location.hash.replace(/^#/, '') || '/';","let h = location.hash.replace(/^#/, '') || '/';\n    // Solo estas rutas admiten parámetros de consulta; el resto conserva su contrato.\n    if (/^\\/lab\\/labo-(buscar|vectorial)(?:\\?|$)/.test(h)) h = h.split('?')[0];"));
 edit('public/js/views/lab.js',s=>{
  s=one(s,'export const EXPERIMENTS = Object.freeze({',`export const EXPERIMENTS = Object.freeze({
  'labo-buscar': {id:'labo-buscar',tab:1,title:'Búsqueda y constructor',desc:'Recuperación textual y consultas guiadas sobre el corpus activo.',tag:'22.7b.2c.1',icon:'🔎',featured:false},
  'labo-vectorial': {id:'labo-vectorial',tab:1,title:'Vectorial',desc:'Recuperación léxica vectorizada TF-IDF con contraste de pasajes.',tag:'22.7b.2c.1',icon:'🔎',featured:false},`);
  return one(s,'export function createLabView(App, opts = {}) {',`export function createLabView(App, opts = {}) {
  if (['labo-buscar','labo-vectorial'].includes(opts.exp)) return import('./labRetrievalView.js').then(m=>m.createLabRetrievalView(opts.exp));`);
 });
 edit('public/js/lab/labCatalogGroups.js',s=>one(one(one(s,"  'labo-buscar':'buscar', 'labo-vectorial':'vectorial', 'labo-recorrido':'recorrido',","  'labo-recorrido':'recorrido',"),'Búsqueda y constructor · transitorio','Búsqueda y constructor'),'Vectorial · transitorio','Vectorial'));
 // Los siete accesos históricos permanecen. El contexto de navegación ya distingue LEGACY_LAB.
 edit('public/labo/js/store.js',s=>{
  s=one(s,'export async function loadInitial() {','export async function loadInitial(signal) {');
  s=one(s,"fetch('/api/labo/inicio', {cache:'no-store'})","fetch('/api/labo/inicio', {cache:'no-store',signal})");
  s=one(s,'export async function remoteSearch(revision, params) {','export async function remoteSearch(revision, params, signal) {');
  return one(s,"cache:'no-store',body:JSON.stringify({revision,...params})","cache:'no-store',signal,body:JSON.stringify({revision,...params})");
 });
 edit('public/labo/js/views/busqueda.js',s=>{
  s="import {searchActive,replaceSearchUrl} from '../searchLifecycle.js';\n"+s;
  s=one(s,'export async function render(root, app, route) {','export async function render(root, app, route) {\n  if (!searchActive(app)) return;');
  s=one(s,"  const guided = app.search.mode === 'builder';\n  root.classList.toggle", "  if (!searchActive(app)) return;\n  const guided = app.search.mode === 'builder';\n  root.classList.toggle");
  s=all(s,"history.replaceState(null, '', ","replaceSearchUrl(app, ",3);
  // La URL se actualiza en perform() solo si sigue vigente. Evitar una segunda escritura tardía.
  s=one(s,'    replaceSearchUrl(app, searchUrl(app));\n    await render(root, app,', '    if (!searchActive(app)) return;\n    await render(root, app,');
  s=all(s,'toast(', '(app.notify || toast)(',7);
  s=one(s,'async function perform(app, query, save) {','async function perform(app, query, save) {\n  if (!searchActive(app)) return false;');
  s=one(s,'const stillCurrent = () => serial === app.search.requestSeq && fingerprint() === atRequest;', 'const stillCurrent = () => searchActive(app) && serial === app.search.requestSeq && fingerprint() === atRequest;');
  s=one(s,'await remoteSearch(app.revision, requested);','await remoteSearch(app.revision, requested, app.signal);');
  s=one(s,"    if (!stillCurrent()) return false;\n    app.search.error = '';", "    if (!stillCurrent()) return false;\n    if (response.revision !== app.revision) throw Error('La búsqueda pertenece a otra revisión del corpus.');\n    app.search.error = '';");
  s=one(s,'    if (save && app.search.hasRun) app.search.interactionId = await saveCurrent(app);','    if (save && app.search.hasRun) {\n      const id = await saveCurrent(app);\n      if (!stillCurrent()) return false;\n      app.search.interactionId = id;\n    }\n    if (!stillCurrent()) return false;');
  s=one(s,'    if (!app.search.interactionId) app.search.interactionId = await saveCurrent(app);','    if (!searchActive(app)) return;\n    if (!app.search.interactionId) {\n      const id = await saveCurrent(app);\n      if (!searchActive(app)) return;\n      app.search.interactionId = id;\n    }');
  s=one(s,"    app.search.evaluation = { rating,", "    if (!searchActive(app)) return;\n    app.search.evaluation = { rating,");
  return s;
 });
 edit('public/labo/js/views/constructor.js',s=>"import {replaceSearchUrl} from '../searchLifecycle.js';\n"+one(s,"history.replaceState(null,'','#/buscar');","replaceSearchUrl(app,'#/buscar');"));
 edit('public/labo/js/views/vectorial.js',s=>{
  s="import {searchActive} from '../searchLifecycle.js';\n"+s;
  s=one(s,'const getJSON = async url => {','const getJSON = async (url,signal) => {');
  s=one(s,"fetch(url,{cache:'no-store'})","fetch(url,{cache:'no-store',signal})");
  s=one(s,`  const [lectura, texto, f5, f6, f7] = await Promise.all([
    getJSON('/api/labo/lectura'),
    fetch('/api/texto/EN_libro1_v8.txt',{cache:'no-store'}).then(async r=>{
      if(!r.ok) throw Error(\`No se pudo cargar el texto bilingüe (\${r.status}).\`);
      return r.text();
    }),`,`  const [lectura, f5, f6, f7] = await Promise.all([
    getJSON('/api/labo/lectura?revision='+encodeURIComponent(app.revision),app.signal),`);
  for(const name of ['n1u5-fichas-explicativas.json','n1u6-puentes-explicativos.json','n1u7-fichas-red-piloto.json'])s=one(s,`getJSON('/lab/${name}').catch`, `getJSON('/lab/${name}',app.signal).catch`);
  s=one(s,'  const book=parseBook(texto);',"  if (!searchActive(app)) throw Error('Vista cerrada.');\n  if (lectura.revision!==app.revision || typeof lectura.txt!=='string' || !lectura.txt.trim()) throw Error('Instantánea documental incompatible.');\n  const book=parseBook(lectura.txt);");
  s=one(s,'const matching=editorialRevisions.every(rev=>rev===lectura.revision);','const matching=Boolean(f5&&f6&&f7)&&editorialRevisions.length===3&&editorialRevisions.every(rev=>rev===lectura.revision);');
  s=all(s,'href="#/buscar"','href="${app.active ? \'#/lab/labo-buscar\' : \'#/buscar\'}"',2);
  s=one(s,'    renderContents(root,app,data);\n  } catch(error) {','    if (!searchActive(app)) return;\n    renderContents(root,app,data);\n  } catch(error) {\n    if (!searchActive(app)) return;');
  return s;
 });
 // Las pruebas de 2b deben reflejar que estas dos rutas ya no son históricas.
 edit('public/scripts/check-lab-unification.mjs',s=>{
  s=one(s,"[...oldIds,'ficha-educacion','editor','nuevo']","[...oldIds,'ficha-educacion','labo-buscar','labo-vectorial','editor','nuevo']");
  s=one(s,'nueve accesos históricos','siete accesos históricos y dos vistas de recuperación nativas');
  s=one(s,'Object.keys(LEGACY_LAB).length,9','Object.keys(LEGACY_LAB).length,7');
  s=one(s,"[...oldIds,'ficha-educacion','nuevo']","[...oldIds,'ficha-educacion','labo-buscar','labo-vectorial','nuevo']");
  s=one(s,`assert.ok(query.includes('href="/labo/#/buscar"'));assert.equal(labNavigationContext('/lab/labo-buscar'),null);`,`assert.ok(query.includes('href="#/lab/labo-buscar"'));assert.equal(labNavigationContext('/lab/labo-buscar').active,'labo-buscar');`);
  return s;
 });
 // Aislar CSS original en Shadow DOM y hacer que el tema explícito de Ágora prevalezca.
 // Se reemplazan únicamente los bloques oscuros planos de la hoja comprobada.
 let css=old['public/labo/css/labo.css'].toString('utf8');
 const dark=/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{/g;
 let offset=0,out='',match;
 while((match=dark.exec(css))){let start=dark.lastIndex,i=start,depth=1;for(;i<css.length&&depth;i++){if(css[i]==='{')depth++;else if(css[i]==='}')depth--;}
  if(depth)throw Error('Bloque CSS oscuro incompleto.');
  const body=css.slice(start,i-1);let rest=body,converted='';const rule=/([^{}]+)\{([^{}]*)\}/g;let m;while((m=rule.exec(body))){const sel=m[1].trim().split(',').map(x=>{x=x.trim();return x===':root'?':host([data-theme="dark"])':':host([data-theme="dark"]) '+x;}).join(', ');converted+=sel+'{'+m[2]+'}\n';rest=rest.replace(m[0],'');}if(rest.trim())throw Error('CSS oscuro no reconocido.');out+=css.slice(offset,match.index)+converted;offset=i;dark.lastIndex=i;
 }
 css=(out+css.slice(offset)).replaceAll(':root',':host');
 css+='\n:host {display:block;min-width:0;color:var(--text);background:var(--canvas);font: 15px/1.5 var(--font-ui, system-ui,sans-serif);color-scheme:light;}\n:host([data-theme="dark"]){color-scheme:dark;}\n#app {min-height:0;padding:16px;max-width:100%;} .native-notice {padding:8px 16px;color:var(--muted);} .native-notice:empty{display:none;}\n';
 if(existsSync(join(base,'public/css/labo-retrieval-native.css')))throw Error('La hoja nativa ya existe.');next['public/css/labo-retrieval-native.css']=css;
 put('public/labo/js/searchLifecycle.js','searchLifecycle.js');put('public/js/views/labRetrievalView.js','labRetrievalView.js');put('public/scripts/check-retrieval-lifecycle.mjs','check-retrieval-lifecycle.mjs');
 const tmp=mkdtempSync(join(tmpdir(),'agora-retrieval-'));
 try{
  const write=(p,b)=>{const full=join(tmp,p);mkdirSync(dirname(full),{recursive:true});writeFileSync(full,b);};
  git(['init','-q'],tmp);
  for(const p of Object.keys(next))if(old[p])write(p,old[p]);
  git(['add','.'],tmp);
  for(const [p,s] of Object.entries(next))write(p,s);
  git(['add','-N','.'],tmp);
  for(const p of Object.keys(next).filter(x=>/\.m?js$/.test(x)))execFileSync(process.execPath,['--input-type=module','--check'],{input:next[p],stdio:['pipe','pipe','pipe']});
  const patch=git(['diff','--binary','--no-ext-diff'],tmp);
  if(!patch.trim())throw Error('Parche vacío.');
  const patchPath=join(base,'agora-lab-recuperacion-22.7b.2c1.patch');
  if(existsSync(patchPath)&&readFileSync(patchPath,'utf8')!==patch)throw Error('Ya existe un parche diferente: '+patchPath);
  writeFileSync(patchPath,patch);
  git(['apply','--check',patchPath]);
  console.log('Hashes, anclas, sintaxis y git apply --check: OK. Parche: '+patchPath);
  if(process.argv.includes('--apply')){git(['apply',patchPath]);console.log('Aplicado localmente. No se ha hecho commit ni push.');}else console.log('No se modificó ningún archivo de la app. Usá --apply o git apply para instalar.');
 }finally{rmSync(tmp,{recursive:true,force:true});}
}catch(error){console.error(error.stderr?.toString()||error.message);process.exitCode=1;}
