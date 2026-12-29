import {readFileSync,writeFileSync,lstatSync,mkdirSync,renameSync,unlinkSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {homedir} from 'node:os';
import {createHash,randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {dictionary,meanings,readRelation,graphVerb} from './relationGuide.js';
const check=(ok,message)=>{if(!ok)throw Error(message)};
const lf=s=>s.replaceAll('\r\n','\n');
const sha=s=>createHash('sha256').update(s).digest('hex');
const view='js/views/labFreePlaygroundView.js';
const engine='js/lab/graphQuery.js';
const patches=JSON.parse(readFileSync(new URL('changes.json',import.meta.url),'utf8'));
const files=['js/lab/relationGuide.js','css/relation-guide.css',...Object.keys(patches).map(x=>'js/lab/'+x+'.js')];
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
 check(read(join(dir,view))?.includes("mountEntityGuide("),'Se requiere la vista M2.7a.2');
 return files.map(name=>{
  const path=join(dir,name),old=read(path),file=name.split('/').at(-1);
  const patch=patches[file.slice(0,-3)];
  let active,next,before=null;
  if(!patch){
   next=lf(readFileSync(new URL(file,import.meta.url),'utf8'));
   active=old!==null&&lf(old)===next;
   check(active||old===null,'Revisá el archivo existente '+name);
  }else{
   check(old,'Falta '+name);
   const norm=lf(old);
   active=norm.includes("from './relationGuide.js'");
   const eol=s=>old.includes('\r\n')?s.replaceAll('\n','\r\n'):s;
   function transform(text,back){
    for(const [a,b] of back?[...patch.pairs].reverse():patch.pairs){
     const [src,dest]=back?[b,a]:[a,b];
     check(text.split(src).length===2,'Se conservan los cambios locales en '+name);
     text=text.replace(src,()=>dest);
    }
    return text;
   }
   const base=active?transform(norm,true):norm;
   check(sha(base.trimEnd())===patch.sha,'Se conservan los cambios locales en '+name);
   before=eol(base);next=eol(transform(base,false));
   check(!active||next===old,'No se puede validar '+name);
  }
  if(name.endsWith('.js'))syntax(next);
  return {path,name,old,active,next,before};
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
 if(!todo.length)return console.log('M2.7a.3 ya '+(apply?'aplicada':'revertida'));
 const backup=join(homedir(),'.agora','respaldos','M27a3-'+sha(resolve(dir)).slice(0,16));
 for(const v of todo.filter(t=>t.before!==null)){
  const path=join(backup,v.name.split('/').at(-1));
  if(apply&&read(path)===null){
   mkdirSync(backup,{recursive:true,mode:0o700});
   writeFileSync(path,v.old,{flag:'wx',mode:0o600,flush:true});
  }
  const saved=read(path);
  check(saved!==null&&lf(saved)===lf(v.before),'Falta el respaldo de '+v.name+' o no coincide');
  v.before=saved;
  console.log('Respaldo privado validado · '+v.name);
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
 console.log('M2.7a.3 '+(apply?'aplicada':'revertida')+' · sin cambios en MariaDB');
}

function verify(g,run){
 const pending=new Set(),types=new Set();
 for(const e of g.edges.values()){
  const d=readRelation(g,e);
  check(d.direct&&d.inverse&&d.explanation,'Lectura incompleta · '+e.type);
  types.add(e.type);
  if(d.review)pending.add(d.from+' → '+e.type+' → '+d.to);
 }
 const desire=run("MATCH (a:Ficha)-[:SUBFICHA]->(f:Ficha)-[r]->(x) WHERE f.id = 'ficha:piloto.educacion-ciudad.deseo' RETURN a, f, r, x LIMIT 50",g);
 const ergon=run("MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion)-[r:CONTIENE_PROPOSICION]->(p:Proposicion) WHERE f.id = 'ficha.ergon.texto' RETURN a.titulo, r.rol, p.formulacion LIMIT 50",g);
 check(desire.nodes.length===6&&desire.edges.length===5,'Revisá la ficha Formación del deseo');
 const verbs=r=>new Set(r.edges.map(e=>readRelation(g,e).direct));
 for(const v of ['incorpora','se desarrolla en','recurre a'])check(verbs(desire).has(v),'Revisá '+v);
 for(const v of ['busca explicar','parte de','recoge como resultado'])check(verbs(ergon).has(v),'Revisá '+v);
 check(ergon.total===5,'Revisá las articulaciones del érgon');
 console.log('Formación del deseo · 6 nodos y 5 aristas · érgon · 5 usos proposicionales');
 console.log(types.size+' tipos de relación presentes · '+g.nodes.size+' nodos · '+g.edges.size+' aristas');
 if(pending.size)console.log('Para revisión editorial ·', [...pending].join(' / '));
}
function fixture(run){
 const g={nodes:new Map(),edges:new Map()};
 for(const [key,label] of [['a','Articulacion'],['b','Articulacion'],['p','Proposicion']])g.nodes.set(key,{key,label,props:{id:key}});
 for(const [key,rol] of [['a','explanandum'],['b','antecedente']]){
  g.edges.set(key,{key,from:key,to:'p',type:'CONTIENE_PROPOSICION',props:{rol}});
 }
 g.schema={labels:['Articulacion','Proposicion'],relations:['CONTIENE_PROPOSICION']};
 const r=run('MATCH (a:Articulacion)-[r:CONTIENE_PROPOSICION]->(p:Proposicion) RETURN a.id, r.rol, p.id',g);
 check(r.total===2&&r.nodes.length===3&&r.edges.map(e=>readRelation(g,e).direct).join('/')==='busca explicar/parte de','Revisá las dos funciones de la proposición');
 for(const [k,d] of Object.entries(dictionary)){
  check(d.readings.every(Boolean)&&meanings[k],'Falta descripción para '+k);
  const edge={type:k,from:'a',to:'p',props:{}};
  check(graphVerb(g,edge).replaceAll('\n',' ')===d.readings[0],'Lectura incompleta en '+k);
 }
}
async function app(config,state,run){
 check(state.every(a=>a.active),'Aplicá M2.7a.3 antes de --app');
 const origin='http://127.0.0.1:'+config.port;
 const get=globalThis.fetch;
 const local=async(path,opts={})=>{
  const url=new URL(path,origin);
  check(url.origin===origin,'Sólo se comprueban recursos locales');
  const r=await get(url,{method:'GET',redirect:'error',cache:'no-store',signal:opts.signal||AbortSignal.timeout(60000)});
  check(r.ok,'HTTP '+r.status+' en '+url.pathname);return r;
 };
 const mod=name=>import(pathToFileURL(join(config.publicDir,name)));
 for(const name of [...files,view,engine]){
  const txt=await (await local('/'+name)).text();
  check(lf(txt)===lf(read(join(config.publicDir,name))),'El servidor entrega otro archivo · '+name);
 }
 try{
  globalThis.fetch=local;
  const data=await (await local('/api/contenido')).json();
  const {buildStore}=await mod('js/store.js');
  const {loadFreeGraph}=await mod(view);
  const g=await loadFreeGraph(buildStore(data.tags,data),AbortSignal.timeout(90000));
  verify(g,run);
  console.log('M2.7a.3 VERIFICADA · Playground libre, diccionario y consultas Cypher · sin escritura en MariaDB ni consultas a IA');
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
  console.log('Playground libre · M2.7a.3 '+(state.every(x=>x.active)?'activa':state.some(x=>x.active)?'parcial':'simulada'));
  console.log(Object.keys(dictionary).length+' relaciones · lecturas directa e inversa · roles y procedencia');
  console.log('Comprobación correcta · prueba local del motor Cypher con datos de ejemplo · solo lectura');
 }else update(config.publicDir,state,mode==='--aplicar');
}
main().catch(e=>{console.error('M2.7a.3 DETENIDA ·',e.message,e.cause?.message||'');process.exitCode=1});
