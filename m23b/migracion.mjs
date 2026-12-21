import {resolve,join} from 'node:path';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {sha} from '../m22b/evidencias.mjs';
import {una} from '../m22c/esquema.mjs';
import {leerTablas as evidencias,proyectar as armarCatalogo} from '../m22c/evidencias.repository.mjs';
import {POST} from '../m23a/cambios.mjs';
import {simularApp} from '../m23a/grafo.mjs';
import {ok,leerTablas,proyectar} from './manifestaciones.repository.mjs';
import {separar} from './separar.mjs';
import {estructura,tablas,sentencias,insertar,retirar} from './esquema.mjs';
import {codigo,respaldo} from './archivos.mjs';
import {revisar} from './laboratorio.mjs';

const root=resolve(existsSync('src/labo/snapshot.js')?'.':'back');
const src=(f,q='')=>import(pathToFileURL(join(root,'src',f)).href+q);
const original23='d793cfbc918be822dd159ae0d57330660bc84e0c1af1ded3ee81f60afbfdea53';
const separado23='1233b673e639f729403e94cc996f3776802fbf7b9ab69115a34d52dad028c36d';
const filas23='20e2166548cd68341f4e59ce34ef8caac2d5d1b1be8cbd10cee57e6adeed6d30';

async function inspeccionar(c,app,bloquear=false){
  const {config,servicio,edicion,contenido,sentidos}=app,dir=config.publicDir;
  const archivos=codigo(root,dir);
  const sql=await src('labo/snapshot.js','?m23b='+app.paso++);
  const [fila]=await c.query('SELECT contenido FROM documentos WHERE clave=?'+(bloquear?' FOR UPDATE':''),[sql.M1_KEY]);
  ok(typeof fila?.contenido==='string','Falta el documento M1');
  const bruto=JSON.parse(fila.contenido),activa=Object.hasOwn(bruto,'modeloManifestaciones');
  ok(sha(fila.contenido)===(activa?separado23:original23),'Cambió el documento editorial. Se conserva.');
  const presentes=await estructura(c);
  if(activa){
    ok(archivos.instalado&&presentes.length===4,'Código o tablas de M2.3b incompletos');
  }else{
    for(const t of presentes){
      const [x]=await c.query('SELECT COUNT(*) AS total FROM '+t);
      ok(Number(x.total)===0,'Hay datos sin activar en '+t+'. Se conservan.');
    }
  }
  ok(await sentidos.activa(c),'Falta M2.1');
  const modelo=await sentidos.leerTablas(c);
  modelo.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
  ok(sha(modelo)==='2af96586450fd5d48f47a361781db100101976b9a7a69cf2e2861eeef35f4d2f','Cambió M2.1');
  const ev=await evidencias(c);
  ok(sha(ev)==='51aeb88b9d18858302fe9f79701b6a0ed4f37bc67e35dc0103fca7382b1627a7','Cambió el registro de evidencias');
  const {documento,filas}=activa?{documento:bruto,filas:await leerTablas(c)}:separar(bruto);
  ok(sha(documento)===separado23&&sha(filas)===filas23,'Cambió la identidad, el orden o el contenido de M2.3b');
  const recuperado=proyectar(documento,filas);
  ok(sha(recuperado)===original23,'No se reprodujo el documento de M2.3a');
  let bundle;
  const s=await sql.snapshotEnConexion(c,async conn=>bundle=await contenido.buildBundle(conn));
  const copia={...s,m1:armarCatalogo(recuperado,ev,s.tags.unidades)};
  ok(sha(s)===POST&&sha(copia)===POST,'Revisión lógica distinta de M2.3a');
  await revisar(dir,archivos.despues.revision,copia.m1.catalogo,{...s,txt:s.textRaw,revision:POST});
  const g=await simularApp(dir,copia,bundle,servicio,edicion);
  return {activa,archivos,presentes,documento,filas,clave:sql.M1_KEY,original:JSON.stringify(recuperado),g};
}
async function comprobar(c,app){
  await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
  await c.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
  try{return await inspeccionar(c,app)}finally{await c.rollback()}
}
function mostrar(p){
  console.log('Revisión lógica M2.3a',POST);
  console.log('16 núcleos · 49/49 evidencias · 56/56 manifestaciones ancladas');
  console.log(p.activa?'Lectura desde tablas':'Proyección en memoria','· 37 relaciones · 24 tipos · 7 familias');
  console.log('34 asignaciones de sentido · 22 usos abiertos · 1 candidato conservado');
  console.log('Laboratorio · 17/17 referencias · n15 y n16 verificadas');
  console.log('175/175 subunidades bilingües · 0 avisos · texto intacto');
  console.log('Playground y Árboles ·',p.g.nodos,'nodos ·',p.g.aristas,'aristas');
  if(!p.activa&&p.presentes.length)console.log('Tablas vacías compatibles ·',p.presentes.length);
  if(!p.activa&&!p.archivos.original)console.log('Código de transición presente. La base sigue en M2.3a.');
}
async function migrar(c,app,rev){
  const pre=await comprobar(c,app);
  mostrar(pre);
  if(pre.activa&&!rev){console.log('M2.3b YA APLICADA · sin cambios');return}
  if(!pre.activa&&rev&&pre.archivos.original){console.log('M2.3a activa · sin cambios');return}
  const b=respaldo(root,app.config,pre,!rev);
  // CREATE TABLE confirma implícitamente. Las tablas quedan vacías hasta la transacción.
  if(!rev)for(const [i,t] of tablas.entries()){
    if(!pre.presentes.includes(t))await c.query(sentencias[i]);
  }
  await c.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');
  await c.query('START TRANSACTION READ WRITE');
  let instalando=false,intento=false,confirmado=false;
  try{
    const p=await inspeccionar(c,app,true);
    ok(p.activa===pre.activa&&p.original===b.documento&&sha(p.archivos.actual)===sha(pre.archivos.actual),'Cambio concurrente en la base o en el código');
    if(!p.activa&&rev){
      await c.rollback();
      p.archivos.restaurar(b.codigo);
      console.log('M2.3a activa · código restaurado');return;
    }
    ok(p.presentes.length===4,'Tablas incompletas');
    if(rev){
      await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[b.documento,p.clave]);
      await retirar(c,p.filas);
    }else{
      await insertar(c,p.filas);
      instalando=true;
      p.archivos.instalar();
      await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[JSON.stringify(p.documento),p.clave]);
    }
    const leido=await inspeccionar(c,app,true);
    ok(leido.activa===!rev&&leido.original===b.documento,'No se pudo confirmar la fuente de lectura');
    intento=true;
    await c.commit();confirmado=true;
    if(rev)leido.archivos.restaurar(b.codigo);
    console.log(rev?'M2.3b REVERTIDA · M2.3a restaurada · cuatro tablas vacías':'M2.3b APLICADA · 56 manifestaciones · 37 relaciones · 24 tipos · 7 familias');
  }catch(e){
    if(!confirmado)await c.rollback();
    if(instalando&&!intento&&pre.archivos.original)codigo(root,app.config.publicDir).restaurar(b.codigo);
    if(intento&&!confirmado)console.error('Confirmación incierta. Mantené Ágora detenida y ejecutá --check.');
    if(confirmado)console.error('M2.3a activa. Revisá el código y repetí --revertir para terminar.');
    throw e;
  }
}
export async function ejecutar(modo,requiereActiva=false){
  ok(['--check','--aplicar','--revertir'].includes(modo),'Usá --check, --aplicar o --revertir');
  ok(Number(process.versions.node.split('.')[0])>=22,'Se necesita Node 22 o posterior');

  const {config}=await src('config.js'),db=await src('utils/db.js');
  const app={config,paso:0,servicio:await src('labo/corpus-service.js'),edicion:await src('labo/edicion-m1.js'),
    contenido:await src('services/contenido.service.js'),sentidos:await src('repositories/sentidos.repository.mjs')};
  const lock='agora-m22c-'+sha(config.db.database).slice(0,20);
  let c,tomado=false;
  try{
    c=await db.getPool().getConnection();
    if(modo==='--check'){
      const p=await comprobar(c,app);
      ok(!requiereActiva||p.activa,'MariaDB sigue en M2.3a. Todavía no se activaron las tablas.');
      if(!requiereActiva){
        mostrar(p);
        console.log(p.activa?'M2.3b YA APLICADA · reconstrucción correcta':'M2.3b COMPATIBLE · simulación correcta');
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
  console.error('M2.3b DETENIDA',e.code||'',e.sql||e.sqlState||e.errno?'Revisá la conexión, permisos y estructura en MariaDB.':String(e.message).split('\n')[0].slice(0,260));
  process.exitCode=1;
}
