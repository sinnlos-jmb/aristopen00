import {resolve,join} from 'node:path';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {simularApp as simular22} from '../m22b/grafo.mjs';
import {estructura,una} from '../m22c/esquema.mjs';
import {plantilla} from '../m22c/archivos.mjs';
import {leerTablas} from '../m22c/evidencias.repository.mjs';
import {codigo,respaldo} from './archivos.mjs';
import {plan} from './plan.mjs';
import {citas,POST} from './cambios.mjs';
import {simularApp} from './grafo.mjs';

const root=resolve(existsSync('src/labo/snapshot.js')?'.':'back');
const src=f=>import(pathToFileURL(join(root,'src',f)).href);
const firmaSentidos='2af96586450fd5d48f47a361781db100101976b9a7a69cf2e2861eeef35f4d2f';

async function inspeccionar(c,app,bloquear=false){
  const archivos=codigo(root);
  const {config,servicio,contenido,sentidos,sql,mod}=app;
  const esquema=await estructura(c,plantilla);
  ok(esquema.presentes.length===3,'Faltan tablas de M2.2c');
  const [fila]=await c.query('SELECT contenido FROM documentos WHERE clave=?'+(bloquear?' FOR UPDATE':''),[sql.M1_KEY]);
  ok(typeof fila?.contenido==='string','Falta el documento M1');
  const documento=JSON.parse(fila.contenido);
  ok(fila.contenido===JSON.stringify(documento),'Formato inesperado del documento editorial');
  ok(await sentidos.activa(c),'Falta M2.1');
  const modelo=await sentidos.leerTablas(c);
  modelo.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
  ok(sha(modelo)===firmaSentidos,'Cambió M2.1');
  let bundle;
  const s=await sql.snapshotEnConexion(c,async conn=>bundle=await contenido.buildBundle(conn));
  const filas=await leerTablas(c);
  const p=plan(s,{documento,filas},mod);
  ok(!p.activa||archivos.instalado,'M2.3a activa sin el ajuste de Árboles. Recuperá edicion-m1.js de la misma versión.');
  const edicion=await archivos.simular();
  const g=await simularApp(config.publicDir,p.post,bundle,servicio,edicion);
  if(bloquear&&!p.activa)await simular22(config.publicDir,p.pre,bundle,servicio,edicion);
  return {...p,archivos,g,clave:sql.M1_KEY};
}

async function comprobar(c,app){
  await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
  await c.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
  try{return await inspeccionar(c,app)}finally{await c.rollback()}
}
function mostrar(p){
  console.log('Revisión actual',p.revision);
  console.log('M2.1 íntegra · 160 sentidos y 160 vínculos');
  console.log('M2.2c · 16 núcleos · 49/49 evidencias · 49 vínculos');
  console.log('n01 · fin y obra · n04 y n05 · virtud · n06 · felicidad · n08 · fortuna');
  console.log('6 citas ampliadas · 4 anclas precisadas · 37 relaciones conservadas');
  console.log('Manifestaciones ancladas en su evidencia · '+p.desde+'/56 → '+p.hasta+'/56 · 51 explícitas y 5 implícitas');
  console.log('34 asignaciones de sentido · 175/175 subunidades bilingües · 0 avisos · texto intacto');
  console.log('Playground y Árboles ·',p.g.nodos,'nodos ·',p.g.aristas,'aristas');
  if(!p.activa&&p.archivos.instalado)console.log('Ajuste de Árboles presente. La base sigue en M2.2c.');
}

async function migrar(c,app,rev){
  const pre=await comprobar(c,app);
  mostrar(pre);
  if(pre.activa&&!rev){console.log('M2.3a YA APLICADA · sin cambios');return}
  if(!pre.activa&&rev&&!pre.archivos.instalado){console.log('M2.2c activa · sin cambios');return}
  const b=respaldo(root,app.config,pre,!rev);
  await c.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');
  await c.query('START TRANSACTION READ WRITE');
  let instalado=false,intento=false,confirmado=false;
  try{
    const p=await inspeccionar(c,app,true);
    ok(p.revision===pre.revision&&p.archivos.actual===pre.archivos.actual,'Cambio concurrente en la base o el servidor');
    if(rev&&!p.activa){
      await c.rollback();
      p.archivos.restaurar(b.lector);
      console.log('M2.2c activa · lector restaurado');return;
    }
    for(const [id,a,nueva] of citas){
      const valor=rev?b.evidencias.find(e=>e.id===id).gr_ancla:nueva;
      await una(c,'UPDATE evidencias SET gr_ancla=? WHERE id=? AND gr_ancla=?',[valor,id,rev?nueva:a]);
    }
    if(!rev&&!p.archivos.instalado){
      p.archivos.instalar();instalado=true;
    }
    await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[rev?b.documento:JSON.stringify(p.despues.documento),p.clave]);
    const leido=await inspeccionar(c,app,true);
    ok(leido.activa===!rev,'No se confirmó el cambio de revisión');
    intento=true;
    await c.commit();confirmado=true;
    if(rev)leido.archivos.restaurar(b.lector);
    console.log(rev?'M2.3a REVERTIDA · M2.2c restaurada':'M2.3a APLICADA · 56/56 manifestaciones · '+POST);
  }catch(e){
    if(!confirmado)await c.rollback().catch(()=>{});
    if(instalado&&!intento)codigo(root).restaurar(b.lector);
    if(intento&&!confirmado)console.error('Confirmación incierta. Mantené Ágora detenida y ejecutá --check.');
    if(confirmado)console.error('M2.2c activa. Revisá edicion-m1.js y repetí --revertir para terminar.');
    throw e;
  }
}
export async function ejecutar(modo,requiereActiva=false){
  ok(['--check','--aplicar','--revertir'].includes(modo),'Usá --check, --aplicar o --revertir');
  ok(Number(process.versions.node.split('.')[0])>=22,'Se necesita Node 22 o posterior');
  codigo(root);
  const {config}=await src('config.js'),db=await src('utils/db.js');
  const app={config,sql:await src('labo/snapshot.js'),mod:await import(pathToFileURL(join(config.publicDir,'js/reader/text.js')).href),servicio:await src('labo/corpus-service.js'),
    contenido:await src('services/contenido.service.js'),sentidos:await src('repositories/sentidos.repository.mjs')};
  // Compartir el bloqueo de M2.2c porque se modifican las mismas tablas.
  const lock='agora-m22c-'+sha(config.db.database).slice(0,20);
  let c,tomado=false;
  try{
    c=await db.getPool().getConnection();
    if(modo==='--check'){
      const p=await comprobar(c,app);
      ok(!requiereActiva||p.activa,'MariaDB sigue en M2.2c.');
      if(!requiereActiva){
        mostrar(p);
        console.log(p.activa?'M2.3a YA APLICADA · comprobación correcta':'M2.3a COMPATIBLE · simulación correcta');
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
  console.error('M2.3a DETENIDA',e.code||'',e.sql||e.sqlState||e.errno?'Revisá la conexión, permisos y estructura en MariaDB.':String(e.message).split('\n')[0].slice(0,260));
  process.exitCode=1;
}
