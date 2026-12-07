// Ágora N1-U.22.2.3. Genera un parche local; no modifica los archivos de la aplicación.
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
const output='agora-n1u22.2.3-relaciones-visibles.patch';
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

// Capa visual: ni altera el grafo candidato ni amplía la selección de IA.
add(L+'paseoVisibleRelations.js',String.raw`// N1-U.22.2.3 · Solo relaciones registradas entre extremos ya visibles.
const admitted=new Set(['conceptual','remision','ficha-relacion']);
export function enrichVisiblePaseo(model,base,enabled=true){
 const nodes=new Set(base.nodes),edges=new Set(base.edges),added=new Set();
 if(enabled)for(const [id,e] of model?.edges||[]){
  if(!e||e.id!==id||!admitted.has(e.kind)||e.source===e.target||!nodes.has(e.source)||!nodes.has(e.target)||edges.has(id))continue;
  if(typeof e.label!=='string'||!e.label.trim())continue;
  // Excluir rótulos puramente organizativos: no son relaciones filosóficas adicionales.
  if(/^(agrupaci[oó]n|grupo|pertenece a|concepto del n[uú]cleo|tag de apoyo|apoyo compartido)$/i.test(e.label.trim()))continue;
  edges.add(id);added.add(id);
 }
 return {nodes,edges,added};
}
`);
// Tres caminos originales, no aristas directas nuevas. Cada paso conserva fuente, estado y fundamento.
add(L+'paseoProemioPaths.js',String.raw`// N1-U.22.2.3 · Proyección abreviada de N1-U.3 sobre los cuatro apoyos compactos.
const paths=[
 {from:'1094a1-3',to:'1094a18-22',label:'Hacia fin último',ids:['r01','r02','r03','r05']},
 {from:'1094a18-22',to:'1094a26-b3',label:'Hacia saber rector',ids:['r06','r07','r08']},
 {from:'1094a26-b3',to:'1094b7-10',label:'Hacia bien común',ids:['r09','r10']},
];
const clean=x=>typeof x==='string'&&!!x.trim();
export function projectProemioPaths(parts,resource,revision){
 if(!clean(revision)||resource?.schema!=='agora.lab.n1u3.relaciones_argumentativas.v1'||resource.fuente?.revision!==revision||resource.fuente?.unidad_id!=='proemio'||resource.estado!=='propuesta_no_validada'||!Array.isArray(resource.relaciones))return [];
 const byId=new Map();
 for(const r of resource.relaciones){if(!r||!clean(r.id)||byId.has(r.id)||!['de','a','nombre','tipo','fundamento'].every(k=>clean(r[k]))||r.estado!==resource.estado)return [];byId.set(r.id,r);}
 const visible=new Set(parts.filter(p=>p.unit==='proemio').map(p=>p.sub));
 const result=[];
 for(const p of paths){
  if(!visible.has(p.from)||!visible.has(p.to))continue;
  const chain=p.ids.map(id=>byId.get(id));
  if(chain.some(r=>!r)||chain[0].de!==p.from||chain.at(-1).a!==p.to||chain.some((r,i)=>i>0&&chain[i-1].a!==r.de))continue;
  // Si hay un apoyo visible intermedio, no lo saltamos con una proyección abreviada.
  if(chain.slice(0,-1).some(r=>visible.has(r.a)))continue;
  result.push({from:p.from,to:p.to,label:p.label,text:'Camino abreviado de N1-U.3. Las relaciones intermedias son propuestas editoriales no validadas; no se afirma una inferencia directa.',path:chain.map(({id,de,a,nombre,tipo,fundamento,estado})=>({id,de,a,nombre,tipo,fundamento,estado})),source:'n1u3-relaciones-proemio.json',revision});
 }
 return result;
}
`);
edit(L+'paseoCompactFaq.js',(one)=>{
 one('// N1-U.22.2 · Rótulos editoriales de presentación; no son nuevas tesis ni aristas del corpus.','// N1-U.22.2 · Rótulos editoriales de presentación; no son nuevas tesis ni aristas del corpus.\nimport {projectProemioPaths} from \'./paseoProemioPaths.js\';');
 one('export function compactFaq(f,bridge,supports){','export function compactFaq(f,bridge,supports,{proemioRelations=null,revision=null}={}){');
 one(' return {label,parts,transitions};',' if(f.id===\'proemio\')transitions.push(...projectProemioPaths(parts,proemioRelations,revision));\n return {label,parts,transitions};');
 one("items.set(id,{id,kind:'faq-secuencia',parentId:parent.id,source:from.id,target:to.id,label:t.label,text:t.text});links.push(id);","items.set(id,{id,kind:'faq-secuencia',parentId:parent.id,source:from.id,target:to.id,label:t.label,text:t.text,...(Array.isArray(t.path)?{path:t.path,sourceFile:t.source,revision:t.revision}:{})});links.push(id);");
 one(" if(item.kind==='faq-secuencia')return",String.raw` if(item.kind==='faq-secuencia'&&Array.isArray(item.path))return '<h3>'+esc(item.label)+'</h3><p>'+esc(items.get(item.source)?.label)+' → '+esc(items.get(item.target)?.label)+'</p><p>'+esc(item.text)+'</p><ol>'+item.path.map(r=>'<li><strong>'+esc(r.nombre)+'</strong> · '+esc(r.de)+' → '+esc(r.a)+'<p>'+esc(r.fundamento)+'</p><small>'+esc(r.id)+' · '+esc(r.tipo)+' · '+esc(r.estado)+'</small></li>').join('')+'</ol><p class="paseo-note">Fuente: '+esc(item.sourceFile)+' · revisión '+esc(item.revision)+'</p><button type="button" data-graph-item="'+esc(item.source)+'">Origen</button> <button type="button" data-graph-item="'+esc(item.target)+'">Destino</button>';
 if(item.kind==='faq-secuencia')return`);
});
edit(L+'paseoExploration.js',one=>one('compact:compactFaq(f,f6.puentes.find(p=>p.ficha_id===f.id),verifiedSupports)','compact:compactFaq(f,f6.puentes.find(p=>p.ficha_id===f.id),verifiedSupports,{proemioRelations:data.proemioRelations,revision:graph.revision})'));
edit('public/js/views/labPaseosView.js',one=>{
 one(".catch(()=>null)]).then(async([pilot,{lectura,book},sheetFiles])=>{", ".catch(()=>null),fetchLabJSON('/lab/n1u3-relaciones-proemio.json',abort.signal).catch(()=>null)]).then(async([pilot,{lectura,book},sheetFiles,proemioRelations])=>{");
 one('const candidate={pilot,check,lectura,sheetFiles,options:', 'const candidate={pilot,check,lectura,sheetFiles,proemioRelations,options:');
});
edit(L+'paseoGraphView.js',(one)=>{
 one("import {createCompactFaqLayer,visibleCompactFaqs,toggleCompactFaq,compactGraphLabel,compactFaqControls,compactFaqDetail} from './paseoCompactFaq.js';","import {createCompactFaqLayer,visibleCompactFaqs,toggleCompactFaq,compactGraphLabel,compactFaqControls,compactFaqDetail} from './paseoCompactFaq.js';\nimport {enrichVisiblePaseo} from './paseoVisibleRelations.js';");
 one("   {selector:'edge:selected',style:","   {selector:'edge.visible-enriched',style:{'line-style':'dashed','line-color':palette.sheetEdge,'target-arrow-color':palette.sheetEdge}},\n   {selector:'edge:selected',style:");
 one(' let opened=editorialOpened,pages=editorialPages,curatedSelection=null;',' let opened=editorialOpened,pages=editorialPages,curatedSelection=null;\n const enrichment={editorial:true,curated:false};let addedRelations=new Set();\n const enrichmentControl=q(\'[data-graph-enrich]\'),enrichmentStatus=q(\'[data-graph-enrich-status]\');\n const perspective=()=>curatedSelection?\'curated\':\'editorial\';\n if(enrichmentControl){enrichmentControl.disabled=!exploration;enrichmentControl.checked=enrichment.editorial;}');
 one('  const next=visibleCompactFaqs(underlying,faqLayer,faqOpened());visible=next;',`  const enriched=enrichVisiblePaseo(exploration,underlying,enrichment[perspective()]);addedRelations=enriched.added;
  const next=visibleCompactFaqs(enriched,faqLayer,faqOpened());visible=next;
  if(enrichmentControl)enrichmentControl.checked=enrichment[perspective()];
  if(enrichmentStatus)enrichmentStatus.textContent=addedRelations.size+' relaciones adicionales registradas'+(curatedSelection?' · fuera de la selección original de IA':'');`);
 one("classes:v.kind});}\n   });", "classes:v.kind});}\n    cy.edges().forEach(edge=>{if(addedRelations.has(edge.id()))edge.addClass('visible-enriched');else edge.removeClass('visible-enriched');});\n   });");
 one("  detail.insertAdjacentHTML('afterbegin',extraControls(item));",`  if(addedRelations.has(id)){const note=root.ownerDocument.createElement('p');note.className='paseo-note';note.textContent='Relación registrada entre nodos visibles, añadida por la vista; no es una arista nueva ni una selección de IA.';detail.prepend(note);}
  detail.insertAdjacentHTML('afterbegin',extraControls(item));`);
 one(" root.addEventListener('click',click);select(graph.nodes.at(-1).id);",` const changeEnrichment=()=>{if(closed||!exploration)return;enrichment[perspective()]=enrichmentControl.checked;sync();};
 enrichmentControl?.addEventListener('change',changeEnrichment);
 root.addEventListener('click',click);select(graph.nodes.at(-1).id);`);
 one("root.removeEventListener('click',faqClick,true);","enrichmentControl?.removeEventListener('change',changeEnrichment);root.removeEventListener('click',faqClick,true);");
 one('N1-U.22.2.2 · Un clic','N1-U.22.2.3 · Un clic');
 one('<button type="button" data-graph-fit disabled>Encuadrar grafo</button>','<button type="button" data-graph-fit disabled>Encuadrar grafo</button><div class="paseo-note"><label><input type="checkbox" data-graph-enrich checked> Relaciones registradas entre nodos visibles</label><p data-graph-enrich-status role="status"></p></div>');
});
add('public/scripts/check-n1u22.2.3.mjs',String.raw`import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {enrichVisiblePaseo} from '../js/lab/paseoVisibleRelations.js';
import {projectProemioPaths} from '../js/lab/paseoProemioPaths.js';
import {compactFaq,createCompactFaqLayer,visibleCompactFaqs,compactFaqDetail} from '../js/lab/paseoCompactFaq.js';
const load=name=>JSON.parse(readFileSync(new URL('../lab/'+name,import.meta.url),'utf8'));
const resource=load('n1u3-relaciones-proemio.json'),revision=resource.fuente.revision;
const bridge=load('n1u6-puentes-explicativos.json').puentes.find(p=>p.ficha_id==='proemio');
const supports=bridge.apoyos.map(a=>({sub:a.sub_id,unit:'proemio'}));
const edge=(id,source,target,kind='conceptual',label='Determina')=>({id,source,target,kind,label,provenance:'registro'});
const model={edges:new Map([edge('already','a','b'),edge('registered','b','a'),edge('sheet','a','b','ficha-relacion'),edge('rem','a','b','remision'),edge('hidden','a','c'),edge('struct','a','b','documental'),edge('group','b','a','conceptual','Agrupación'),edge('loop','a','a'),edge('blank','a','b','conceptual','')].map(e=>[e.id,e]))};
const base={nodes:new Set(['a','b']),edges:new Set(['already'])};
test('solo relaciones registradas admitidas entre extremos visibles, dirección y original intactos',()=>{const v=enrichVisiblePaseo(model,base);assert.deepEqual([...v.added],['registered','sheet','rem']);assert.deepEqual([...v.nodes],['a','b']);assert.deepEqual([...v.edges],['already','registered','sheet','rem']);assert.deepEqual([...base.edges],['already']);assert.equal(model.edges.get('registered').source,'b');});
test('apagar o retraer un extremo elimina solo las adiciones',()=>{assert.equal(enrichVisiblePaseo(model,base,false).added.size,0);const collapsed=enrichVisiblePaseo(model,{nodes:new Set(['a']),edges:new Set()});assert.equal(collapsed.added.size,0);assert.equal(collapsed.nodes.size,1);});
test('una relación que ya eligió IA no se vuelve adición',()=>{const selected={nodes:base.nodes,edges:new Set(['registered','sheet'])};const v=enrichVisiblePaseo(model,selected);assert.equal(v.added.has('registered'),false);assert.equal(v.added.has('sheet'),false);assert.equal(selected.edges.size,2);});
test('los tres caminos del recurso real contienen las nueve relaciones originales',()=>{const paths=projectProemioPaths(supports,resource,revision);assert.equal(paths.length,3);assert.deepEqual(paths.map(p=>p.path.map(r=>r.id)),[['r01','r02','r03','r05'],['r06','r07','r08'],['r09','r10']]);for(const p of paths)for(const r of p.path)assert.deepEqual(r,resource.relaciones.find(x=>x.id===r.id));});
test('falla cerrado con otra revisión, ausencia de recurso, trayecto roto o apoyo ausente',()=>{assert.deepEqual(projectProemioPaths(supports,resource,'otra'),[]);assert.deepEqual(projectProemioPaths(supports,null,revision),[]);const bad=structuredClone(resource);bad.relaciones.find(r=>r.id==='r02').a='otro';assert.equal(projectProemioPaths(supports,bad,revision).length,2);assert.equal(projectProemioPaths(supports.slice(1),resource,revision).length,2);});
test('el Proemio conserva cuatro apoyos, una entrada y tres caminos con inspector',()=>{const compact=compactFaq({id:'proemio'},bridge,supports,{proemioRelations:resource,revision});const id='ficha:proemio',parent={id,kind:'ficha',compact};const layer=createCompactFaqLayer({nodes:new Map([[id,parent]]),edges:new Map()});const original={nodes:new Set([id]),edges:new Set()};const v=visibleCompactFaqs(original,layer,new Set([id]));assert.equal(v.nodes.size,5);assert.equal(v.edges.size,4);assert.equal([...v.edges].filter(x=>layer.items.get(x).kind==='faq-visual').length,1);const h=compactFaqDetail(layer.items.get(layer.sequences.get(id)[0]),layer.items);assert.match(h,/r01/);assert.match(h,/1094a9-16/);assert.match(h,/propuesta_no_validada/);assert.match(h,/no se afirma una inferencia directa/);assert.equal(original.edges.size,0);});
test('sin recurso el Proemio anterior sigue disponible y no fabrica caminos',()=>{const c=compactFaq({id:'proemio'},bridge,supports);assert.equal(c.parts.length,4);assert.equal(c.transitions.length,0);});
test('encuadre solo por botón, enriquecimiento no modifica evaluación ni selección',()=>{const src=readFileSync(new URL('../js/lab/paseoGraphView.js',import.meta.url),'utf8');assert.equal([...src.matchAll(/cy\??\.fit\(/g)].length,1);assert.match(src,/enrichment=\{editorial:true,curated:false\}/);assert.match(src,/getEditorialVisibility:\(\)=>exploration\?visiblePaseoExploration\(exploration,editorialOpened\)/);assert.match(src,/enrichVisiblePaseo\(exploration,underlying,enrichment\[perspective\(\)\]\)/);});
`);

// Construir diff con Git sobre copias temporales; comprobar sintaxis y aplicación sin editar el repositorio.
const dir=mkdtempSync(path.join(tmpdir(),'agora-22.2.3-'));let patch='';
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
