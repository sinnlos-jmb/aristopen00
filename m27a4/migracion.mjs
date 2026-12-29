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
  console.log(rev?'M2.7a.3 activa':'M2.7a.4 activa · sin escritura en MariaDB');return;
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
  console.log(rev?'M2.7a.3 restaurada':'M2.7a.4 aplicada',post.revision);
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
  if(modo==='--app')ok(p.activa&&files.activa,'Primero aplicá M2.7a.4');
  const g=await verificar(app,p.x,p.bundle,files,modo==='--app');
  console.log('M2.7a.4 '+(p.activa&&files.activa?'activa':p.activa||!files.original?'parcial · revisá con --aplicar o --revertir':'simulada'),p.b.post);
  const cat=p.x.m1.catalogo,f=cat.formacion_deseo;
  console.log('Formación del deseo · §§50–52 y §33 · 12 recortes · 3 articulaciones · 13 proposiciones');
  console.log(f.dificultad);
  console.log('Hipótesis abierta ·',f.hipotesis);
  console.log('Hipótesis sobre el placer ·',f.placer);
  for(const id of f.preguntas){
   const h=cat.horizontes_abiertos.find(q=>q.id===id);
   console.log(h.destacada?'★':'·',h.eje_candidato,id===f.preguntas[0]?'· reutilizada':'· nueva',h.pregunta);
  }
  console.log('Texto bilingüe intacto · 11 preguntas abiertas (10 nuevas) · 124 pendientes · n16 · 4 relaciones nuevas · 6 consultas Cypher',g);
  if(write)await aplicar(c,app,p,files,false);
  else console.log(modo==='--app'?'M2.7a.4 VERIFICADA · MariaDB, catálogo, Playground y Árboles':'Comprobación correcta · solo lectura');
 }finally{
  if(tomado)await c.query('SELECT RELEASE_LOCK(?) AS liberado',[lock]).catch(()=>{});
  c?.release();await db.closePool();
 }
}
main(process.argv[2]).catch(e=>{
 console.error('M2.7a.4 DETENIDA',e.code||'',e.sql||e.sqlState||e.errno?'Revisá la conexión, la estructura y los permisos en MariaDB.':String(e.message).split('\n')[0].slice(0,400));
 process.exitCode=1;
});
