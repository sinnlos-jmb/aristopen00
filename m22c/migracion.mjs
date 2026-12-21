import {resolve,join} from 'node:path';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {POST,sha} from '../m22b/evidencias.mjs';
import {simularApp} from '../m22b/grafo.mjs';
import {exigir as ok,VERSION,leerTablas,separar,proyectar} from './evidencias.repository.mjs';
import {codigo,plantilla,respaldo} from './archivos.mjs';
import {estructura,tablas,una,insertar,retirar} from './esquema.mjs';

const root=resolve(existsSync('src/labo/snapshot.js')?'.':'back');
const src=(f,q='')=>import(pathToFileURL(join(root,'src',f)).href+q);
const json=JSON.stringify;
const firmaFilas='e10061f5bff2838197d599a6829555c9f9867312c75b8cb8144bd20a632af04b';
const firmaDoc='20c4ad90543a7f888ba897beb752396ca8e9bede962f78032dcb432d3ae4be2b';
const firmaSentidos='2af96586450fd5d48f47a361781db100101976b9a7a69cf2e2861eeef35f4d2f';

async function inspeccionar(c,app,bloquear=false){
  const archivos=codigo(root);
  const {config,servicio,edicion,contenido,sentidos}=app;
  const sql=await src('labo/snapshot.js',bloquear?'?relectura='+app.paso++:'');
  const [fila]=await c.query('SELECT contenido FROM documentos WHERE clave=?'+(bloquear?' FOR UPDATE':''),[sql.M1_KEY]);
  ok(typeof fila?.contenido==='string','Falta el documento M1');
  const bruto=JSON.parse(fila.contenido),activa=Object.hasOwn(bruto,'modeloEvidencias');
  const esquema=await estructura(c,plantilla);
  if(activa){
    ok(bruto.modeloEvidencias===VERSION&&archivos.instalado&&esquema.presentes.length===3,'Versión, tablas o código de lectura incompletos');
    ok(sha(bruto)===firmaDoc,'Cambió el contenido editorial de M2.2c. Se conserva.');
  }else{
    for(const t of esquema.presentes){
      const [r]=await c.query('SELECT COUNT(*) AS total FROM '+t);
      ok(Number(r.total)===0,'Hay datos sin activar en '+t+'. Se conservan.');
    }
  }
  ok(await sentidos.activa(c),'Falta M2.1');
  const modelo=await sentidos.leerTablas(c);
  modelo.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
  ok(sha(modelo)===firmaSentidos,'Cambió M2.1');
  let bundle;
  const s=await sql.snapshotEnConexion(c,async conn=>bundle=await contenido.buildBundle(conn));
  const revision=sha(s);
  ok(revision===POST,'Se esperaba M2.2b íntegra. Revisión encontrada '+revision);
  const {documento,filas}=activa?{documento:bruto,filas:await leerTablas(c)}:separar(s.m1);
  ok(sha(filas)===firmaFilas&&sha(documento)===firmaDoc,'Cambió la identidad, el orden o el contenido de las evidencias');
  ok(fila.contenido===json(activa?documento:s.m1),'Formato del documento inesperado');
  const copia={...s,m1:proyectar(documento,filas,s.tags.unidades)};
  ok(sha(copia)===POST&&json(copia.m1)===json(s.m1),'La reconstrucción alteró el catálogo');
  const g=await simularApp(config.publicDir,copia,bundle,servicio,edicion);
  return {activa,archivos,esquema,documento,filas,clave:sql.M1_KEY,original:json(s.m1),g};
}
async function comprobar(c,app){
  await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
  await c.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
  try{return await inspeccionar(c,app)}finally{await c.rollback()}
}
function mostrar(p){
  console.log('Revisión lógica M2.2b',POST);
  console.log('M2.1 íntegra · 160 sentidos y 160 vínculos');
  console.log(p.activa?'Lectura desde tablas':'Proyección en memoria','· 16 núcleos · 49 evidencias · 49 vínculos');
  console.log('49/49 evidencias localizadas · 32 subunidades · 15 párrafos');
  console.log('56 manifestaciones · 51 explícitas y 5 implícitas · 34 asignaciones de sentido');
  console.log('175/175 subunidades bilingües · 0 avisos · texto intacto');
  console.log('Playground y Árboles ·',p.g.nodos,'nodos ·',p.g.aristas,'aristas');
  if(!p.activa&&p.esquema.presentes.length)console.log('Tablas vacías compatibles ·',p.esquema.presentes.join(', '));
  if(!p.activa&&!p.archivos.original)console.log('Código de transición presente. La base sigue en M2.2b.');
}
async function migrar(c,app,rev){
  const pre=await comprobar(c,app);
  mostrar(pre);
  if(pre.activa&&!rev){console.log('M2.2c YA APLICADA · sin cambios');return}
  if(!pre.activa&&rev&&pre.archivos.original){console.log('M2.2b activa · sin cambios');return}
  const b=respaldo(root,app.config,pre.archivos,pre.original,!rev);
  if(!pre.activa&&rev){
    pre.archivos.restaurar(b.snapshot);
    console.log('M2.2b activa · código restaurado');return;
  }
  // CREATE TABLE puede confirmar implícitamente. Separar DDL del cambio de fuente.
  if(!rev)for(const [i,t] of tablas.entries()){
    if(!pre.esquema.presentes.includes(t))await c.query(pre.esquema.sentencias[i]);
  }
  await c.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');
  await c.query('START TRANSACTION READ WRITE');
  let intento=false,confirmado=false,instalando=false;
  try{
    const p=await inspeccionar(c,app,true);
    ok(p.activa===rev&&p.original===b.documento&&p.esquema.presentes.length===3,'Cambio concurrente o tablas incompletas');
    ok(p.archivos.s===pre.archivos.s&&p.archivos.r===pre.archivos.r,'Cambió el código durante la operación');
    if(rev){
      await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[b.documento,p.clave]);
      await retirar(c,p.filas);
    }else{
      await insertar(c,p.filas);
      instalando=true;
      p.archivos.instalar();
      await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[json(p.documento),p.clave]);
    }
    const posterior=await inspeccionar(c,app,true);
    ok(posterior.activa===!rev&&posterior.original===b.documento,'No se confirmó el cambio de fuente');
    intento=true;
    await c.commit();confirmado=true;
    if(rev)posterior.archivos.restaurar(b.snapshot);
    console.log(rev?'M2.2c REVERTIDA · M2.2b activa · tres tablas vacías':'M2.2c APLICADA · 16 núcleos · 49 evidencias · 49 vínculos');
  }catch(e){
    if(!confirmado)await c.rollback();
    if(instalando&&!intento&&pre.archivos.original)codigo(root).restaurar(b.snapshot);
    if(intento&&!confirmado)console.error('Confirmación incierta. Mantené Ágora detenida y ejecutá --check.');
    if(confirmado)console.error('M2.2b activa. Revisá los archivos y repetí --revertir para terminar.');
    throw e;
  }
}
export async function ejecutar(modo,requiereActiva=false){
  ok(['--check','--aplicar','--revertir'].includes(modo),'Usá --check, --aplicar o --revertir');
  ok(Number(process.versions.node.split('.')[0])>=22,'Se necesita Node 22 o posterior');
  codigo(root);
  const {config}=await src('config.js'),db=await src('utils/db.js');
  const app={config,paso:0,servicio:await src('labo/corpus-service.js'),edicion:await src('labo/edicion-m1.js'),
    contenido:await src('services/contenido.service.js'),sentidos:await src('repositories/sentidos.repository.mjs')};
  const lock='agora-m22c-'+sha(config.db.database).slice(0,20);
  let c,tomado=false;
  try{
    c=await db.getPool().getConnection();
    if(modo==='--check'){
      const p=await comprobar(c,app);
      ok(!requiereActiva||p.activa,'MariaDB sigue en M2.2b. Todavía no se activaron las tablas.');
      if(!requiereActiva){
        mostrar(p);
        console.log(p.activa?'M2.2c YA APLICADA · reconstrucción correcta':'M2.2c COMPATIBLE · simulación correcta');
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
  console.error('M2.2c DETENIDA',e.code||'',e.sql||e.sqlState||e.errno?'Revisá la conexión, permisos y estructura en MariaDB.':String(e.message).split('\n')[0].slice(0,260));
  process.exitCode=1;
}
