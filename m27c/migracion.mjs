// M2.7c · Publicación estática, sin escrituras en MariaDB.
import {readFileSync,writeFileSync,mkdirSync,renameSync,lstatSync,unlinkSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {homedir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {createHash,randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {Script} from 'node:vm';
import {config} from '../src/config.js';
const dir=resolve(config.publicDir),page='Manual-editorial-Agora.html',lab='js/views/lab.js';
const target=join(dir,page),path=join(dir,lab);
const norm=s=>s.replaceAll('\r\n','\n');
const sha=s=>createHash('sha256').update(norm(s)).digest('hex');
const ok=(b,m)=>{if(!b)throw Error(m)};
const source=norm(readFileSync(new URL(page,import.meta.url),'utf8'));
const baseHash='ef2823ea5dde509032020d59505232dbfc21207700e1ab44586ab41e2258a241';
const manualHash='e497553c7b516b61b1c3a8786f6670d417ac32ea625aeb6b2f353fef0d5a2f41';
const anchor='      <section class="section catalog-section">';
const add='      <div style="display:flex;gap:10px;flex-wrap:wrap;margin:0 0 20px;align-items:center" data-manual="M2.7c">\n'+
 '        <a class="btn btn--secondary" style="white-space:normal;line-height:1.4" href="/'+page+'" target="_blank" rel="noopener">Manual editorial y protocolo de tagueo ↗</a>\n'+
 '        <a class="btn btn--ghost" href="/'+page+'" download>Descargar HTML</a>\n      </div>\n';
const write=(file,str)=>writeFileSync(file,str,{encoding:'utf8',flag:'wx',mode:0o644,flush:true});
function read(f){
 const s=lstatSync(f,{throwIfNoEntry:false});if(!s)return null;
 ok(s.isFile(),'Se esperaba un archivo regular · '+f);
 return readFileSync(f,'utf8');
}
function inspect(){
 ok(sha(source)===manualHash,'El manual del paquete cambió');
 const before=read(path),html=read(target);
 ok(before,'No se encontró '+path);
 const code=norm(before),base=code.replace(add,'');
 ok(sha(base)===baseHash&&base.split(anchor).length===2,'Otra edición de lab.js. Se conserva el archivo local.');
 const post=base.replace(anchor,add+anchor),fix=s=>before.includes('\r\n')?s.replaceAll('\n','\r\n'):s;
 ok(before===fix(base)||before===fix(post),'Revisá los finales de línea de lab.js');
 ok(html===null||norm(html)===source,'Ya hay un manual local diferente. Se conserva.');
 return {before,html,base:fix(base),post:fix(post),active:html!==null&&code===post,partial:(html!==null)!==(code===post)};
}
async function validate(p){
 const result=spawnSync(process.execPath,['--input-type=module','--check'],{input:p.post,encoding:'utf8'});
 ok(result.status===0,'Revisá la sintaxis de lab.js');
 new Script(source.match(/<script>([\s\S]+?)<\/script>/)[1]);
 const tags=[...source.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 ok(new Set(tags).size===tags.length,'Hay una marca duplicada');
 for(const [,k] of source.matchAll(/href="#([^"]+)"/g))ok(tags.includes(k),'Falta '+k);
 for(const [,k] of source.matchAll(/href="\/#\/lab\/([^"]+)"/g))ok(p.post.includes("'"+k+"'"),'Falta el experimento '+k);
 const {compileGraphQuery}=await import(pathToFileURL(join(dir,'js/lab/graphQuery.js')).href);
 const schema={labels:'Ficha Nucleo Nota Interrogante Articulacion Proposicion Evidencia Subunidad Manifestacion Determinacion'.split(' '),
 relations:'ABRE_PREGUNTA REMITE_A_NUCLEO CONTIENE_PROPOSICION FUNDAMENTADO_EN LOCALIZADO_EN SE_PRECISA_EN SE_APOYA_EN RELACION_CONTEXTUAL'.split(' ')};
 const queries=[...source.matchAll(/<pre><code>([\s\S]+?)<\/code><\/pre>/g)];
 ok(queries.length===7,'Revisá las consultas');for(const [,q] of queries)compileGraphQuery(q,schema);
 ok((source.match(/<section id=/g)||[]).length===11,'Revisá el índice');
 ok(read(join(dir,'js/lab/notasLaterales.js'))?.includes('Estudio del §51'),'Falta M2.7b.1');
}
function save(p){
 const folder=join(homedir(),'.agora','respaldos','M27c-'+sha(dir).slice(0,18)),file=join(folder,'lab.js');
 mkdirSync(folder,{recursive:true,mode:0o700});
 if(read(file)===null)writeFileSync(file,p.base,{mode:0o600,flag:'wx',flush:true});
 ok(sha(read(file))===baseHash,'Respaldo privado inconsistente');
}
function replace(prev,next){
 if(prev===next)return;
 const tmp=path+'.'+randomUUID()+'.tmp';
 write(tmp,next);
 try{
  ok(read(path)===prev&&read(tmp)===next,'Cambio concurrente de lab.js');
  renameSync(tmp,path);
 }finally{if(read(tmp)!==null)unlinkSync(tmp)}
}
function install(p,reverse){
 if(reverse?!p.partial&&!p.active:p.active)return console.log(reverse?'M2.7c ya retirada':'M2.7c ya aplicada');
 save(p);
 ok(read(target)===p.html&&read(path)===p.before,'Cambio concurrente. Volvé a comprobar.');
 let created=false,removed=false,changed=false;
 const next=reverse?p.base:p.post;
 try{
  if(!reverse&&p.html===null){write(target,source);created=true}
  replace(p.before,next);changed=true;
  if(reverse&&p.html!==null){ok(read(target)===p.html,'Cambio local del manual');unlinkSync(target);removed=true}
  const after=inspect();ok(!after.partial&&after.active!==reverse,'Instalación incompleta');
 }catch(e){
  if(removed&&read(target)===null)write(target,p.html);
  if(changed)replace(next,p.before);
  if(created&&read(target)===source)unlinkSync(target);
  throw e;
 }
 console.log('Respaldo privado validado en ~/.agora/respaldos');
 console.log(reverse?'M2.7c retirada · acceso anterior restaurado':'M2.7c aplicada');
}
async function verifyApp(p){
 ok(p.active,'Aplicá primero M2.7c');
 const get=async k=>{
  const res=await fetch('http://127.0.0.1:'+config.port+'/'+k,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)});
  ok(res.ok,'HTTP '+res.status+' · '+k);return res.text();
 };
 ok(norm(await get(lab))===norm(p.post),'El servidor entrega otro catálogo');
 ok(norm(await get(page))===source,'El servidor no entrega el manual instalado');
 const datos=JSON.parse(await get('api/labo/notas-laterales'));
 ok(datos.estudio51?.preguntas?.length===14,'Revisá la edición del §51');
 console.log('M2.7c VERIFICADA · catálogo, manual y API de notas del §51');
}
async function main(){
 const mode=process.argv[2];ok(process.argv.length===3&&['--check','--aplicar','--app','--revertir'].includes(mode),'Usá --check, --aplicar, --app o --revertir');
 const p=inspect();await validate(p);
 console.log('Laboratorio ·',p.active?'M2.7c activa':p.partial?'M2.7c parcial':'M2.7c simulada',sha(source));
 console.log('11 secciones · 2 fichas · 7 consultas compiladas · 8 controles · hoja de revisión');
 if(mode==='--check')return console.log('Comprobación correcta · solo lectura · sin cambios en MariaDB');
 if(mode==='--app')return verifyApp(p);
 install(p,mode==='--revertir');
}
main().catch(e=>{console.error('M2.7c DETENIDA ·',e.message);process.exitCode=1});
