import {sha,exige as ok} from '../m22a/anclas.mjs';
import {inspeccionar,respaldo,escribir} from './datos.mjs';
import {ed,validarLectura} from './plan.mjs';
import {comprobarApp} from './grafo.mjs';
import {pathToFileURL} from 'node:url';
import {archivo,clientes,lf} from './archivo.mjs';
import {resolve} from 'node:path';
const src=r=>import(pathToFileURL(resolve('src',r)).href);
async function leer(c,app){
 await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
 await c.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
 try{return await inspeccionar(c,app)}finally{await c.rollback()}
}
async function migrar(c,app,pre,rev){
 if(pre.activa===!rev){
   if(rev&&!pre.a.original){respaldo(app.config,pre.a,pre.b);pre.a.restaurar()}
   console.log(rev?'M2.3r activa':'M2.3s ya aplicada');return;
 }
 const b=respaldo(app.config,pre.a,pre.b);
 console.log('Respaldo privado validado en ~/.agora/respaldos');
 await c.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');
 await c.query('START TRANSACTION READ WRITE');
 let instalado=false,intento=false,confirmado=false;
 try{
  const p=await inspeccionar(c,app,true);
  ok(p.revision===pre.revision&&sha(p.b)===sha(b)&&sha(p.a.actual)===sha(pre.a.actual),'Cambio concurrente');
  if(!rev&&!p.a.instalado){p.a.instalar();instalado=true}
  await escribir(c,b,rev);
  const r=await inspeccionar(c,app,true);
  ok(r.activa===!rev&&sha(r.b)===sha(b)&&r.revision===(rev?b.pre:b.post),'No coincide la relectura');
  intento=true;await c.commit();confirmado=true;
  if(rev)r.a.restaurar();
  console.log(rev?'M2.3r restaurada':'M2.3s aplicada',r.revision);
 }catch(e){
  if(!confirmado)await c.rollback().catch(()=>console.error('Revisá la conexión'));
  if(instalado&&!intento)archivo(app.config.publicDir).restaurar();
  if(intento&&!confirmado)console.error('Confirmación incierta. Mantené la app detenida y ejecutá --check.');
  if(confirmado)console.error('Datos revertidos. Revisá el archivo y repetí --revertir.');
  throw e;
 }
}
async function verificar(config,p){
 ok(p.activa,'Primero hay que aplicar M2.3s');
 const origen='http://127.0.0.1:'+config.port;
 const pedir=globalThis.fetch;
 const local=async(ruta,opts={})=>{
  const url=new URL(ruta,origen);
  ok(url.origin===origen,'Solo consultas locales');
  const r=await pedir(url,{method:'GET',redirect:'error',cache:'no-store',signal:opts.signal??AbortSignal.timeout(30000)});
  ok(r.ok,'HTTP '+r.status+' en '+url.pathname);return r;
 };
 for(const [i,ruta] of clientes.entries()){
  const js=await (await local('/'+ruta)).text();
  ok(sha(lf(js))===sha(lf(p.a.despues[i])),'El servidor entrega otra versión de '+ruta);
 }
 const g=await comprobarApp(config.publicDir,local,p.x);
 ok(sha(g)===sha(p.g),"El grafo servido difiere del simulado");
 console.log('M2.3s VERIFICADA · MariaDB, lector, catálogo, Playground y Árboles',g);
}
async function main(modo){
 ok(['--check','--aplicar','--revertir','--app'].includes(modo)&&process.argv.length===3,'Elegí --check, --aplicar, --revertir o --app');
 const {config}=await src('config.js'),db=await src('utils/db.js');
 const app={config,sql:await src('labo/snapshot.js'),contenido:await src('services/contenido.service.js'),servicio:await src('labo/corpus-service.js'),sentidos:await src('repositories/sentidos.repository.mjs'),mod:await import(pathToFileURL(resolve(config.publicDir,'js/reader/text.js')).href)};
 let c,tomado=false;
 const lock='agora-m22c-'+sha(config.db.database).slice(0,20);
 try{
  c=await db.getPool().getConnection();
  const escritura=['--aplicar','--revertir'].includes(modo);
  if(escritura){
   const [r]=await c.query('SELECT GET_LOCK(?,5) AS obtenido',[lock]);
   tomado=Number(r.obtenido)===1;ok(tomado,'Otra migración en curso');
  }
  const p=await leer(c,app);
  console.log('Revisión actual',p.revision);
  console.log(p.activa?'M2.3s activa':'M2.3s simulada',p.b.post);
  const l=validarLectura(p.x,app.mod);
  console.log('καλῶς · 10   ῥοπή · 4   βρῖθος · 1');
  for(const {number,es} of l.book.chapters.flatMap(c=>c.paragraphs)){
   if([3,7,28,29,40,43].includes(number)){
    const t=ed.ocurrencias.find(o=>o.p===number&&(number!==29||o.forma==='ῥοπὴν'));
    const ancla=l.SUB[t.s].es_ancla;
    const i=es.indexOf(ancla.inicio),j=es.indexOf(ancla.fin,i);
    console.log('§'+number,i>=0&&j>=i?es.slice(i,j+ancla.fin.length):l.texto(t.s,'es'));
   }
  }
  console.log('§3 · μεγάλην ἔχει ῥοπήν   §29 · μεγάλην γὰρ ἔχουσι ῥοπὴν   §45 · analogía abierta');
  for(const h of ed.interrogantes){
   console.log(h.destacada?'★':'·',h.eje_candidato,'·',h.pregunta);
   if(h.hipotesis)console.log('Hipótesis abierta ·',h.hipotesis);
  }
  console.log('175 subunidades · 17 núcleos · 86 evidencias · 87 vínculos · 77 manifestaciones · 3 lexemas · 4 sintagmas · 15 ocurrencias · 8 preguntas abiertas',p.g);
  if(escritura)await migrar(c,app,p,modo==='--revertir');
  else if(modo==='--app')await verificar(config,p);
  else console.log('Comprobación correcta · solo lectura',!p.activa&&!p.a.original?'· Archivo ya ajustado, comprobar respaldo':'');
 }finally{
  if(tomado)await c.query('SELECT RELEASE_LOCK(?) AS liberado',[lock]).catch(()=>{});
  c?.release();await db.closePool();
 }
}
main(process.argv[2]).catch(e=>{
 console.error('M2.3s DETENIDA',e.code||'',e.sql||e.sqlState||e.errno?'Revisar conexión, estructura y permisos en MariaDB.':String(e.message).split('\n')[0].slice(0,300));
 process.exitCode=1;
});
