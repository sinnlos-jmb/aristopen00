import {readFileSync,writeFileSync,lstatSync,mkdirSync,renameSync,unlinkSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {homedir} from 'node:os';
import {createHash,randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {indexGuide,singleQuery} from './entityGuide.js';

const check=(ok,message)=>{if(!ok)throw Error(message)};
const lf=s=>s.replaceAll('\r\n','\n');
const sha=s=>createHash('sha256').update(s).digest('hex');
const sourceHash='691c2b476a36d1fd607fbe8b2d4246bfa3d8bffdf0be12e1b5145dd5dae814f1';
const view='js/views/labFreePlaygroundView.js';
const engine='js/lab/graphQuery.js';
const files=['js/lab/entityGuide.js','css/entity-guide.css',view];
const header="import {mountEntityGuide} from '../lab/entityGuide.js';\n";
const anchor=" const form=add(root,'div',null,'first-editor');";
const insert=` mountEntityGuide(root,graph,(query,guide,launch)=>{
  if(closed)return;
  if(launch)run(query,guide);
  else {prepare(query);feedback.textContent='Consulta lista para editar. Ejecutá para ver el resultado.';}
  area.focus();area.scrollIntoView?.({block:'nearest'});
 });
`;
function read(p){
 const info=lstatSync(p,{throwIfNoEntry:false});
 if(!info)return null;
 check(info.isFile(),'Archivo no regular · '+p);
 return readFileSync(p,'utf8');
}
function syntax(code){
 const test=spawnSync(process.execPath,['--input-type=module','--check'],{input:code,encoding:'utf8'});
 check(test.status===0,test.stderr||'Error de sintaxis');
}
function inspect(dir){
 const src=read(join(dir,view));
 check(src,'No se encontró la vista del Playground libre');
 const norm=lf(src);
 const base=norm.startsWith(header)?norm.slice(header.length).replace(insert,''):norm;
 check(sha(base.trimEnd())===sourceHash&&base.split(anchor).length===2,'La vista difiere de la revisión preparada. Se conservan los cambios locales.');
 const result=header+base.replace(anchor,insert+anchor);
 const eol=s=>src.includes('\r\n')?s.replaceAll('\n','\r\n'):s;
 return files.map((name,i)=>{
  const path=join(dir,name),old=read(path);
  const next=i===2?result:lf(readFileSync(new URL(name.split('/').at(-1),import.meta.url),'utf8'));
  const active=old!==null&&lf(old)===next;
  check(active||(i===2?norm===base:old===null),'Hay cambios locales en '+name);
  if(name.endsWith('.js'))syntax(next);
  return {path,name,old,active,next:eol(next),before:i===2?eol(base):null};
 });
}
function replace(path,old,value){
 check(read(path)===old,'Cambió el archivo · '+path);
 if(value===null)return unlinkSync(path);
 if(old===null)return writeFileSync(path,value,{flag:'wx',flush:true});
 const tmp=path+'.'+randomUUID()+'.tmp';
 try{
  writeFileSync(tmp,value,{flag:'wx',flush:true,mode:lstatSync(path).mode&0o777});
  check(read(path)===old,'Cambió la vista durante la instalación');
  renameSync(tmp,path);
 }finally{if(lstatSync(tmp,{throwIfNoEntry:false}))unlinkSync(tmp)}
}
function update(dir,state,apply){
 const todo=state.filter(x=>x.active!==apply);
 if(!todo.length)return console.log('M2.7a.2 ya '+(apply?'aplicada':'revertida'));
 const backup=join(homedir(),'.agora','respaldos','M27a2-'+sha(resolve(dir)).slice(0,16));
 const path=join(backup,'labFreePlaygroundView.js');
 const v=state[2];
 if(apply&&!v.active&&read(path)===null){
  mkdirSync(backup,{recursive:true,mode:0o700});
  writeFileSync(path,v.old,{flag:'wx',mode:0o600,flush:true});
 }
 if(todo.includes(v)){
  const saved=read(path);
  check(saved!==null&&lf(saved)===lf(v.before),'Falta el respaldo de esta vista o no coincide');
  v.before=saved;
  console.log('Respaldo privado validado en ~/.agora/respaldos');
 }
 if(!apply)todo.reverse();
 const done=[];
 try{
  for(const x of todo){
   const value=apply?x.next:x.before;
   replace(x.path,x.old,value);done.push({...x,value});
  }
  check(inspect(dir).every(x=>x.active===apply),'La comprobación posterior falló');
 }catch(err){
  for(const x of done.reverse())replace(x.path,x.value,x.old);
  throw err;
 }
 console.log('M2.7a.2 '+(apply?'aplicada':'revertida')+' · sin cambios en MariaDB');
}

function verify(g,run,real){
 const inv=indexGuide(g);
 const assertQuery=(q,n)=>{check(q,'Falta una consulta');const r=run(q,g);check(r.total===n&&r.rows.length===Math.min(n,50),'Revisá el resultado de '+q);};
 for(const t of inv.list){
  check(t.nodes.length===g.counts.get(t.label),'Recuento de '+t.label);
  assertQuery(t.query,t.nodes.length);
  assertQuery(singleQuery(t.nodes.at(-1)),1);
 }
 for(const r of inv.routes)assertQuery(r.query,r.count);
 check(inv.routes.reduce((s,r)=>s+r.count,0)===g.edges.size,'Hay aristas sin clasificar');
 for(const label of ['Ficha','Nucleo','Macrounidad'])check(inv.types.has(label),'Falta '+label);
 check(inv.example&&run(inv.example,g).total>0,'No se pudo recorrer la ficha del érgon');
 if(real){
  console.log(inv.list.map(t=>t.label+' · '+t.nodes.length).join('  '));
  console.log(inv.list.length+' tipos · '+inv.routes.length+' combinaciones de origen, relación y destino · '+g.nodes.size+' nodos · '+g.edges.size+' vínculos');
  const pending=inv.list.filter(x=>x.family==='Otros tipos').map(x=>x.label).concat(inv.routes.filter(x=>x.description.includes('pendiente')).map(x=>x.type));
  if(pending.length)console.log('Descripciones para revisar · '+[...new Set(pending)].join(', '));
 }
}
function fixture(run){
 const nodes=new Map(),edges=new Map(),counts=new Map();
 function add(key,label,id=key){
  nodes.set(key,{label,key,props:{id,uid:key}});counts.set(label,(counts.get(label)||0)+1);
 }
 function link(from,type,to){const key=String(edges.size);edges.set(key,{from,type,to,key,props:{}})}
 add('f','Ficha','ficha.ergon.texto');add('s','Ficha');add('n','Nucleo');add('m','Macrounidad');add('u','Unidad');
 link('s','SUBFICHA','f');link('f','REMITE_A_NUCLEO','n');link('n','LOCALIZADO_EN','u');link('m','CONTIENE_UNIDAD','u');
 for(let i=0;i<52;i++)add("s'"+i,'Subunidad');
 const schema={labels:[...counts.keys()],relations:[...edges.values()].map(e=>e.type)};
 verify({nodes,edges,counts,schema},run,false);
}
async function app(config,state,run){
 check(state.every(a=>a.active),'Aplicá M2.7a.2 antes de --app');
 const origin='http://127.0.0.1:'+config.port;
 const get=globalThis.fetch;
 const local=async(path,opts={})=>{
  const url=new URL(path,origin);
  check(url.origin===origin,'Sólo se comprueban recursos locales');
  const r=await get(url,{method:'GET',redirect:'error',cache:'no-store',signal:opts.signal||AbortSignal.timeout(60000)});
  check(r.ok,'HTTP '+r.status+' en '+url.pathname);return r;
 };
 const mod=name=>import(pathToFileURL(join(config.publicDir,name)));
 for(const name of [...files,engine]){
  const txt=await (await local('/'+name)).text();
  check(lf(txt)===lf(read(join(config.publicDir,name))),'El servidor entrega otro archivo · '+name);
 }
 try{
  globalThis.fetch=local;
  const data=await (await local('/api/contenido')).json();
  const {buildStore}=await mod('js/store.js');
  const {loadFreeGraph}=await mod(view);
  const g=await loadFreeGraph(buildStore(data.tags,data),AbortSignal.timeout(90000));
  verify(g,run,true);
  console.log('M2.7a.2 VERIFICADA · Playground libre, inventario y consultas Cypher · sin escritura en MariaDB ni consultas a IA');
 }finally{globalThis.fetch=get}
}
async function main(){
 const mode=process.argv[2];
 check(process.argv.length===3&&['--check','--aplicar','--app','--revertir'].includes(mode),'Usá --check, --aplicar, --app o --revertir');
 const {config}=await import(pathToFileURL(resolve('src/config.js')));
 const state=inspect(config.publicDir);
 const {runGraphQuery}=await import(pathToFileURL(join(config.publicDir,engine)));
 fixture(runGraphQuery);
 if(mode==='--app')return app(config,state,runGraphQuery);
 if(mode==='--check'){
  console.log('Playground libre · M2.7a.2 '+(state.every(x=>x.active)?'activa':state.some(x=>x.active)?'parcial':'simulada'));
  console.log('Siete familias · entidades y relaciones · caso del érgon · consultas editables');
  console.log('Comprobación correcta · prueba local del motor Cypher con datos de ejemplo · solo lectura');
 }else update(config.publicDir,state,mode==='--aplicar');
}
main().catch(e=>{console.error('M2.7a.2 DETENIDA ·',e.message,e.cause?.message||'');process.exitCode=1});
