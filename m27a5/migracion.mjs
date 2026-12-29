import {sha,exige as ok} from '../m22a/anclas.mjs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {archivos} from './archivos.mjs';
import {inspeccionar,escribir,respaldo} from './datos.mjs';
import {verificar} from './verificar.mjs';
const src=r=>import(pathToFileURL(resolve('src',r)).href);
async function aplicar(c,app,pre,files,rev){
 const dir=app.config.publicDir;
 if(pre.activa===!rev){
  if(!(rev?files.original:files.activa)){
   respaldo(app.config,files,pre.b);
   files.escribir(rev);
  }
  console.log(rev?'M2.7a.4 activa':'M2.7a.5 activa · sin escritura en MariaDB');return;
 }
 const b=respaldo(app.config,files,pre.b);
 console.log('Respaldo privado validado en ~/.agora/respaldos');
 await c.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');
 await c.query('START TRANSACTION READ WRITE');
 let intento=false,confirmado=false,cambio=false;
 try{
  const current=archivos(dir);
  const reread=await inspeccionar(c,app,current,true);
  ok(reread.revision===pre.revision&&sha(reread.b)===sha(b)&&sha(files.items)===sha(current.items),'Cambio concurrente');
  await escribir(c,b,rev);
  const post=await inspeccionar(c,app,current,true);
  ok(post.activa===!rev&&post.revision===(rev?b.pre:b.post),'La relectura de MariaDB difiere de la proyección');
  if(!rev&&!current.activa){current.escribir(false);cambio=true}
  if(!rev)ok(archivos(dir).activa,'Falta un módulo nuevo');
  intento=true;await c.commit();confirmado=true;
  if(rev)current.escribir(true);
  console.log(rev?'M2.7a.4 restaurada':'M2.7a.5 aplicada',post.revision);
 }catch(e){
  if(!confirmado)await c.rollback().catch(()=>console.error('Revisá la conexión'));
  if(cambio&&!intento)archivos(dir).escribir(true);
  if(intento)console.error('Comprobá el estado con --check antes de reiniciar el servidor.');
  throw e;
 }
}
async function main(modo){
 ok(['--check','--aplicar','--revertir','--app'].includes(modo)&&process.argv.length===3,'Elegí --check, --aplicar, --revertir o --app');
 const {config}=await src('config.js'),db=await src('utils/db.js');
 const app={config,sql:await src('labo/snapshot.js'),contenido:await src('services/contenido.service.js'),servicio:await src('labo/corpus-service.js'),edicion:await src('labo/edicion-m1.js')};
 const files=archivos(config.publicDir),lock='agora-m22c-'+sha(config.db.database).slice(0,20);
 const write=['--aplicar','--revertir'].includes(modo);
 let c,tomado=false;
 try{
  c=await db.getPool().getConnection();
  if(write){
   const [z]=await c.query('SELECT GET_LOCK(?,5) AS obtenido',[lock]);
   tomado=Number(z.obtenido)===1;ok(tomado,'Otra migración en curso');
  }
  await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
  await c.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
  let p;
  try{p=await inspeccionar(c,app,files)}finally{await c.rollback()}
  console.log('Revisión actual',p.revision);
  if(modo==='--revertir')return await aplicar(c,app,p,files,true);
  if(modo==='--app')ok(p.activa&&files.activa,'Primero aplicá M2.7a.5');
  const g=await verificar(app,p.x,p.bundle,files,modo==='--app');
  console.log('M2.7a.5 '+(p.activa&&files.activa?'activa':p.activa||!files.original?'parcial · revisá con --aplicar o --revertir':'simulada'),p.b.post);
  const cat=p.x.m1.catalogo,f=cat.ergon_revisado;
  console.log('El argumento del érgon · §§25–27 · 11 recortes · n02, n12, n03 y n04');
  console.log('p05–p10 · Dos lecturas de 1098a12–16 · p04 y sus tres determinaciones');
  console.log('Hipótesis abierta ·',f.hipotesis);
  const nuevas=new Set(cat.horizontes_abiertos.slice(-5).map(h=>'horizonte:'+h.id));
  for(const [i,q] of g.preguntas.entries()){
   console.log([3,8,10].includes(i)?'★':'·',i<6?'Caminos del argumento':i===11?'Felicidad y tiempo':'Formación humana',nuevas.has(q.id)?'· nueva':'· reutilizada',q.texto);
  }
  console.log('Texto bilingüe intacto · 12 preguntas abiertas (5 nuevas) · 129 pendientes en el catálogo · 11 consultas Cypher',{nodos:g.nodos,aristas:g.aristas});
  if(write)await aplicar(c,app,p,files,false);
  else console.log(modo==='--app'?'M2.7a.5 VERIFICADA · MariaDB, catálogo, Playground y Árboles':'Comprobación correcta · solo lectura');
 }finally{
  if(tomado)await c.query('SELECT RELEASE_LOCK(?) AS liberado',[lock]).catch(()=>{});
  c?.release();await db.closePool();
 }
}
main(process.argv[2]).catch(e=>{
 console.error('M2.7a.5 DETENIDA',e.code||'',e.sql||e.sqlState||e.errno?'Revisá la conexión, la estructura y los permisos en MariaDB.':String(e.message).split('\n')[0].slice(0,400));
 process.exitCode=1;
});
