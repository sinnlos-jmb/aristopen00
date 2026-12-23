import {resolve,join} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {revisar} from '../m23b/laboratorio.mjs';
import {codigo,respaldo,lf} from './archivos.mjs';
import {preparar,escribir} from './datos.mjs';
import {POST} from './firmas.mjs';
import {simularApp} from './grafo.mjs';

const root=resolve('.');
const src=f=>import(pathToFileURL(join(root,'src',f)).href);
async function inspeccionar(c,app,bloquear=false){
 const archivos=codigo(root),dir=app.config.publicDir;
 const {x,bundle,...p}=await preparar(c,app,bloquear,archivos);
 const fuente=readFileSync(join(dir,'js/lab/semanticReview.js'),'utf8');
 ok(sha(lf(fuente))==='7980f4cfe555e5b6f12fe8d3ba0f57870bea2f471d4cada1c00be733c6e443d8','Cambió la revisión del laboratorio');
 const hook=archivos.interceptar();
 try{
  await revisar(dir,fuente,x.m1.catalogo,{...x,txt:x.textRaw,revision:POST});
  const g=await simularApp(dir,x,bundle,app.servicio,await archivos.simular());
  return {...p,archivos,g};
 }finally{hook.deregister()}
}
async function comprobar(c,app){
 await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
 await c.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
 try{return await inspeccionar(c,app)}finally{await c.rollback()}
}
function mostrar(p){
 console.log('Revisión actual',p.revision);
 console.log(p.activa?'Lectura desde tablas':'Proyección en memoria','· 17 núcleos · 164 sentidos · 164 vínculos conceptuales');
 console.log('ψυχή · 16 manifestaciones · 14 asignadas y 2 abiertas · I.6 reservado');
 console.log('n17 · 5 evidencias · premisa política 1102a7-12 · 4 manifestaciones');
 console.log('64/64 evidencias · 65 vínculos · 1099b25-27 compartida por n10 y n04');
 console.log('72/72 manifestaciones · 47 asignadas · 25 abiertas · 38 relaciones');
 console.log('175/175 subunidades bilingües · 0 avisos · 17/17 referencias del laboratorio');
 console.log('Playground y Árboles ·',p.g.nodos,'nodos ·',p.g.aristas,'aristas');
 if(!p.activa&&!p.archivos.original)console.log('Hay archivos instalados sobre M2.3c.1. Conservar el respaldo.');
}
async function migrar(c,app,rev){
 const pre=await comprobar(c,app);mostrar(pre);
 if(pre.activa&&!rev){console.log('M2.3c.2 YA APLICADA · sin cambios');return}
 if(!pre.activa&&rev&&pre.archivos.original){console.log('M2.3c.1 activa · sin cambios');return}
 const b=respaldo(root,app.config,pre,!rev);
 await c.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');
 await c.query('START TRANSACTION READ WRITE');
 let instalado=false,intento=false,confirmado=false;
 try{
  const p=await inspeccionar(c,app,true);
  ok(sha(p.datos)===sha(pre.datos)&&p.revision===pre.revision&&sha(p.archivos.actual)===sha(pre.archivos.actual),'Cambio concurrente en los datos o el código');
  if(rev&&!p.activa){
    await c.rollback();p.archivos.restaurar();console.log('M2.3c.1 activa · archivos restaurados');return;
  }
  if(!rev&&!p.archivos.instalado){p.archivos.instalar();instalado=true}
  await escribir(c,b.original,p.destino,rev);
  const leido=await inspeccionar(c,app,true);
  ok(leido.activa===!rev&&sha(leido.datos.docs)===sha(rev?b.original.docs:p.destino),'La relectura no coincide con el destino');
  intento=true;await c.commit();confirmado=true;
  if(rev)leido.archivos.restaurar();
  console.log(rev?'M2.3c.2 REVERTIDA · M2.3c.1 restaurada':'M2.3c.2 APLICADA · n17 · '+POST);
 }catch(e){
  if(!confirmado)await c.rollback().catch(()=>console.error('Revisá la conexión y ejecutá --check'));
  if(instalado&&!intento)codigo(root).restaurar();
  if(intento&&!confirmado)console.error('Confirmación incierta. Mantené la app detenida y ejecutá --check.');
  if(confirmado)console.error('M2.3c.1 activa. Revisá los archivos y repetí --revertir.');
  throw e;
 }
}
export async function ejecutar(modo,requiereActiva=false){
  ok(['--check','--aplicar','--revertir'].includes(modo),'Usá --check, --aplicar o --revertir');
  ok(Number(process.versions.node.split('.')[0])>=22,'Se necesita Node 22 o posterior');
  codigo(root);
  const {config}=await src('config.js'),db=await src('utils/db.js');
  const app={mod:await import(pathToFileURL(join(config.publicDir,'js/reader/text.js')).href),config,sql:await src('labo/snapshot.js'),servicio:await src('labo/corpus-service.js'),
    contenido:await src('services/contenido.service.js'),sentidos:await src('repositories/sentidos.repository.mjs')};
  // Compartir el bloqueo de M2.3c.1 porque se modifican las mismas tablas.
  const lock='agora-m22c-'+sha(config.db.database).slice(0,20);
  let c,tomado=false;
  try{
    c=await db.getPool().getConnection();
    if(modo==='--check'){
      const p=await comprobar(c,app);
      ok(!requiereActiva||p.activa,'MariaDB sigue en M2.3c.1.');
      if(!requiereActiva){
        mostrar(p);
        console.log(p.activa?'M2.3c.2 YA APLICADA · comprobación correcta':'M2.3c.2 COMPATIBLE · simulación correcta');
        console.log('Solo lectura. Sin modificaciones.');
      }
      return config;
    }
    const [r]=await c.query('SELECT GET_LOCK(?,5) AS obtenido',[lock]);
    tomado=Number(r.obtenido)===1;ok(tomado,'Otra migración está en curso');
    await migrar(c,app,modo==='--revertir');
  }finally{
    if(tomado)await c.query('SELECT RELEASE_LOCK(?) AS liberado',[lock]).catch(()=>{});
    c?.release();
    await db.closePool();
  }
}
export function informar(e){
  console.error('M2.3c.2 DETENIDA',e.code||'',e.sql||e.sqlState||e.errno?'Revisá la conexión, permisos y estructura en MariaDB.':String(e.message).split('\n')[0].slice(0,260));
  process.exitCode=1;
}
