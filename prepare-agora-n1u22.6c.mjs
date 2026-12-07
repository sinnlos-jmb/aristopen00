// N1-U.22.6c · Preparador local. No escribe en el árbol de trabajo de Ágora.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const patchName='agora-n1u22.6c-manual-transversal.patch';
const R='public/js/views/reading.js',P='public/js/views/labPaseosView.js',G='public/js/lab/paseoGraphView.js';
const expected={
 [R]:'d1fd2f84b9c0fbafef09820fe67af1bfd6236541',
 [P]:'6d1890d9bfa6685fc1b48224b8ed7f84d9cdca3f',
 [G]:'d031603c64bd7c0ec47cf13eab50f1e6942e9b5d',
 'public/js/lab/personalManual.js':'af55e93541acda67b02077fe08e0ef91c8cb3632',
 'public/js/lab/personalManualView.js':'870c45fd977f71f259b81a8a3cc0628535a44928',
 'public/js/lab/paseoConclusion.js':'c5047800101476303e73fac3c3065914995c96fe'
};
const added=['public/js/lab/personalManualAccess.js','public/js/lab/personalManualExternalSources.js','public/scripts/check-n1u22.6c.mjs'];
function replace(s,a,b,name){const i=s.indexOf(a);if(i<0||s.indexOf(a,i+a.length)>=0)throw Error('Ancla no inequívoca: '+name+' · '+a.slice(0,100));return s.slice(0,i)+b+s.slice(i+a.length);}
export function transform(name,s){
 const r=(a,b)=>{s=replace(s,a,b,name);};
 if(name===R){
  r('export async function createReadingView(App) {',"import { createManualAccess } from '../lab/personalManualAccess.js';\nimport { readerManualMaterial, collectReaderMaterials } from '../lab/personalManualExternalSources.js';\n\nexport async function createReadingView(App) {");
  r('  let chapters = new Map();',`  let chapters = new Map(), booksById = new Map(), currentReading = null;
  const manualAccess = createManualAccess({getMaterials:()=>currentReading?collectReaderMaterials(currentReading.book,currentReading.chapter):{materials:[],warnings:[]}});
  function manualFailure(button,error){el.querySelector('[data-reader-manual-error]')?.remove();const p=document.createElement('p');p.dataset.readerManualError='1';p.setAttribute('role','alert');p.textContent=error.message;button.after(p);}`);
  r("    if (!content || content.dataset.loaded === 'true') return;",'    if (!content) return;');
  r('    try {\n      content.innerHTML = renderChapter(chapter);',`    currentReading={book:booksById.get(content.dataset.book),chapter};
    if(content.dataset.loaded==='true')return;
    try {
      content.innerHTML = renderChapter(chapter);
      for(const article of content.querySelectorAll('.reader-paragraph[data-paragraph]')){
        const button=document.createElement('button');button.type='button';button.className='btn';button.dataset.readerManualParagraph=article.dataset.paragraph;button.textContent='Agregar párrafo al manual';article.append(button);
      }`);
  r('      const books = library.books || [];','      const books = library.books || [];\n      booksById=new Map(books.map(book=>[String(book.id),book]));currentReading=null;');
  r('<div class="agora-reading-controls">${controlesTamanoLector()}</div>', '<div class="agora-reading-controls">${controlesTamanoLector()} <button type="button" class="btn" data-reader-manual-open>Mi manual personal</button></div>');
  r("    const ajuste = event.target.closest('[data-reader-font-step]');",`    const add=event.target.closest('[data-reader-manual-paragraph]'),open=event.target.closest('[data-reader-manual-open]');
    if(add||open){try{el.querySelector('[data-reader-manual-error]')?.remove();if(open)manualAccess.open();else{const host=add.closest('.reader-chapter-content');const book=booksById.get(host.dataset.book),chapter=chapters.get(chapterKey(host.dataset.book,host.dataset.chapter));const ps=chapter?.paragraphs.filter(p=>String(p.number)===add.dataset.readerManualParagraph)||[];if(ps.length!==1)throw Error('Párrafo no localizado de manera inequívoca.');currentReading={book,chapter};manualAccess.offer(readerManualMaterial(book,chapter,ps[0]));}}catch(error){manualFailure(add||open,error);}return;}
    const ajuste = event.target.closest('[data-reader-font-step]');`);
  r("return { el, destroy() { document.removeEventListener?.('agora:reader-font-change', sincronizarTamano); } };","return { el, destroy() { manualAccess.destroy(); document.removeEventListener?.('agora:reader-font-change', sincronizarTamano); } };");
 }else if(name===P){
  r('export function createLabPaseosView(){',"import {createManualAccess} from '../lab/personalManualAccess.js';\nimport {collectPaseoMaterials,paseoStepMaterial,paseoReadingMaterial,paseoGraphMaterial} from '../lab/personalManualExternalSources.js';\nexport function createLabPaseosView(){");
  r(" let finishedGraph=null,graphHandle=null,exploration=null,passportStatus='pending';",` let finishedGraph=null,graphHandle=null,exploration=null,passportStatus='pending';
 const manualIdentity=()=>data?{revision:data.options.revision,textHash:data.options.textHash,catalogRevision:data.pilot.revision_catalogo}:{};
 const manualAccess=createManualAccess({getMaterials:()=>collectPaseoMaterials({history,identity:manualIdentity(),themeId:theme?.id,themeTitle:theme?.title,snapshot:graphHandle?.manualSnapshot(),conclusion:graphHandle?.getConclusion()})});`);
  r('t.sources.map(renderSemanticSource)',"t.sources.map((s,j)=>renderSemanticSource(s).replace(/<\\/details>$/,`<button type=\"button\" data-paseo-manual-source=\"${i}:${j}\">Agregar lectura al manual</button></details>`))");
  r('</details></article>`;}', '</details><button type="button" data-paseo-manual-turn="${i}">Agregar paso al manual</button></article>`;}');
  r('</button></div>${controlesTamanoLector()}</header>','</button> <button type="button" data-paseo-manual-open>Mi manual personal</button></div>${controlesTamanoLector()}</header>');
  r('graphHandle={destroy(){reviewExport.destroy();conclusionView?.destroy();graphView.destroy();}};',`graphHandle={manualSnapshot:()=>graphView.manualSnapshot(),getConclusion:()=>conclusionView?.result??null,destroy(){reviewExport.destroy();conclusionView?.destroy();graphView.destroy();}};dialog.querySelector('.paseo-graph-header')?.insertAdjacentHTML('beforeend','<button type="button" data-paseo-manual-graph>Agregar grafo visible al manual</button> <button type="button" data-paseo-manual-open>Mi manual · materiales y cierre</button>');`);
  r("  if(b.hasAttribute('data-reader-font-step'))",`  if(b.matches('[data-paseo-manual-open],[data-paseo-manual-turn],[data-paseo-manual-source],[data-paseo-manual-graph]')){try{el.querySelector('[data-paseo-manual-error]')?.remove();if(b.hasAttribute('data-paseo-manual-open'))manualAccess.open();else if(b.hasAttribute('data-paseo-manual-graph'))manualAccess.offer(paseoGraphMaterial(graphHandle?.manualSnapshot(),manualIdentity(),theme?.id,theme?.title));else if(b.hasAttribute('data-paseo-manual-turn')){const i=Number(b.dataset.paseoManualTurn);manualAccess.offer(paseoStepMaterial(history[i],i,manualIdentity(),theme?.id));}else{const [i,j]=b.dataset.paseoManualSource.split(':').map(Number);manualAccess.offer(paseoReadingMaterial(history[i]?.sources[j],manualIdentity()));}}catch(e){const p=document.createElement('p');p.dataset.paseoManualError='1';p.setAttribute('role','alert');p.textContent=e.message;b.after(p);}return;}
  if(b.hasAttribute('data-reader-font-step'))`);
  r('return {el,destroy(){disposed=true;passport.destroy();','return {el,destroy(){disposed=true;manualAccess.destroy();passport.destroy();');
 }else if(name===G){
  r('return {ready,reviewSnapshot(){',`return {ready,manualSnapshot(){return {perspective:perspective(),nodes:[...visible.nodes].map(id=>{const n=items.get(id),v=cy?.getElementById(id),p=v?.length?v.position():null;return {id,label:compactGraphLabel(n),kind:n.kind,...(Number.isFinite(p?.x)&&Number.isFinite(p?.y)?{x:p.x,y:p.y}:{})};}),edges:[...visible.edges].map(id=>{const e=items.get(id);return {id,source:e.source,target:e.target,kind:e.kind,label:e.label??'',justification:e.justification,reference:e.reference};})};},reviewSnapshot(){`);
  r('El grafo existe durante esta visita. Todavía no se guardan recorridos completos ni se exportan a PDF.','El grafo existe durante esta visita. Podés incorporar su copia visible al manual personal y generar una edición PDF; eso no guarda automáticamente el recorrido completo.');
 }else throw Error('Archivo no previsto: '+name);
 return s;
}
function run(args,cwd=process.cwd(),binary=false){const p=spawnSync('git',args,{cwd,encoding:binary?null:'utf8',maxBuffer:16*1024*1024});if(p.error||p.status!==0)throw Error('git '+args.join(' ')+': '+(p.error?.message||String(p.stderr||p.stdout)));return p.stdout;}
function write(root,name,data){const p=path.join(root,name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,data);}
function checkSyntax(name,cwd){const p=spawnSync(process.execPath,['--check',name],{cwd,encoding:'utf8'});if(p.status!==0)throw Error('Sintaxis: '+name+'\n'+p.stderr);}
function gitBlob(data){return createHash('sha1').update(Buffer.from('blob '+data.length+'\0')).update(data).digest('hex');}
function prepare(){const root=run(['rev-parse','--show-toplevel']).trim();if(path.resolve(process.cwd())!==path.resolve(root))throw Error('Ejecutá el preparador desde la raíz del repositorio.');
 const changed=[R,P,G];run(['diff','--quiet','HEAD','--',...Object.keys(expected)],root);
 const originals={};for(const [name,hash] of Object.entries(expected)){const content=run(['show','HEAD:'+name],root,true);if(gitBlob(content)!==hash)throw Error('Base distinta para '+name+'; se esperaba '+hash+'. No se generó un parche.');if(changed.includes(name))originals[name]=content;}
 for(const name of added){if(fs.existsSync(path.join(root,name)))throw Error('Ya existe '+name+'; no se sobreescribe.');}
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'agora226c-'));
 try{run(['init','-q'],tmp);run(['config','core.autocrlf','false'],tmp);write(tmp,'package.json','{"type":"module"}\n');for(const name of changed)write(tmp,name,originals[name]);run(['add','--',...changed],tmp);for(const name of changed){write(tmp,name,transform(name,originals[name].toString('utf8')));checkSyntax(name,tmp);}
  for(const name of added){const payload=fs.readFileSync(path.join(here,'agora-22.6c-files',name));write(tmp,name,payload);checkSyntax(name,tmp);}run(['add','-N','--',...added],tmp);
  const diff=run(['diff','--no-ext-diff','--binary','--',...changed,...added],tmp,true);if(!diff.length)throw Error('No hay cambios.');const dest=path.join(root,patchName);fs.writeFileSync(dest,diff);try{run(['apply','--check',dest],root);}catch(e){fs.unlinkSync(dest);throw e;}console.log('Parche generado y comprobado con git apply --check: '+patchName+'\nNo se modificó ningún archivo de la aplicación.');
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(fileURLToPath(import.meta.url))){try{prepare();}catch(e){console.error(e.message);process.exitCode=1;}}
