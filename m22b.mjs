// Ágora · M2.2b · Evidencias de núcleos. Sin DDL ni cambios al texto.
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {homedir} from 'node:os';
import {resolve,join,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {sha,exige,PRE,POST,plan} from './m22b/evidencias.mjs';
import {revisar,simularFuente,sustituir} from './m22b/proyeccion.mjs';
import {simularApp} from './m22b/grafo.mjs';

const modo=process.argv[2]??'--check';
const lectura=modo==='--check',revertir=modo==='--revertir';
const root=resolve(existsSync('src/labo/snapshot.js')?'.':'back');
const src=rel=>import(pathToFileURL(join(root,'src',rel)).href);
const json=JSON.stringify;
const FIRMA_SENTIDOS='2af96586450fd5d48f47a361781db100101976b9a7a69cf2e2861eeef35f4d2f';
let db,sql,sentidos,config,svc,reader,contenido,archivo,fuente,edicion;

async function iniciar(){
  exige(process.argv.length<=3&&['--check','--aplicar','--revertir'].includes(modo),'Usá --check, --aplicar o --revertir');
  exige(Number(process.versions.node.split('.')[0])>=22,'Se requiere Node 22 o posterior');
  exige(existsSync(join(root,'src/repositories/sentidos.repository.mjs')),'Ejecutá desde aristopen con M2.1 y M2.2a instaladas.');
  fuente=revisar(join(root,'src/labo/edicion-m1.js'));
  edicion=await simularFuente(fuente.despues);
  ({config}=await src('config.js'));
  db=await src('utils/db.js');
  sql=await src('labo/snapshot.js');
  sentidos=await src('repositories/sentidos.repository.mjs');
  svc=await src('labo/corpus-service.js');
  contenido=await src('services/contenido.service.js');
  reader=await import(pathToFileURL(join(config.publicDir,'js/reader/text.js')).href);
  const {host,port,database}=config.db;
  archivo=join(homedir(),'.agora','respaldos','M22b-'+sha([root,host,port,database]).slice(0,20)+'.json');
}

async function inspeccionar(c){
  const motores=await c.query('SELECT TABLE_NAME AS nombre, ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=?',['documentos']);
  exige(motores.length===1&&motores[0].motor==='InnoDB','Se requiere documentos en InnoDB');
  const triggers=await c.query('SELECT EVENT_OBJECT_TABLE AS nombre FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE=?',['documentos']);
  exige(!triggers.length,'Hay disparadores por revisar sobre documentos');
  exige(await sentidos.activa(c),'No está activa M2.1');
  const modelo=await sentidos.leerTablas(c);
  modelo.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
  exige(sha(modelo)===FIRMA_SENTIDOS,'Cambió el inventario de sentidos o sus vínculos');
  let bundle;
  const s=await sql.snapshotEnConexion(c,async conn=>bundle=await contenido.buildBundle(conn));
  return {...plan(s,reader),bundle};
}

async function leer(c){
  const rs=await c.query('SELECT contenido FROM documentos WHERE clave=?'+(lectura?'':' FOR UPDATE'),[sql.M1_KEY]);
  exige(rs.length===1&&typeof rs[0].contenido==='string','Documento editorial ausente o ambiguo');
  return rs[0].contenido;
}

function respaldo(par,original){
  if(original&&!existsSync(archivo)){
    const b={pre:PRE,post:POST,documento:original,servidor:fuente.antes};
    mkdirSync(dirname(archivo),{recursive:true,mode:0o700});
    writeFileSync(archivo,json({b,huella:sha(b)}),{mode:0o600,flag:'wx',flush:true});
  }
  exige(existsSync(archivo),'Falta el respaldo privado de M2.2b');
  const {b,huella}=JSON.parse(readFileSync(archivo,'utf8'));
  exige(sha(b)===huella&&b.pre===PRE&&b.post===POST&&b.servidor===fuente.antes
    &&b.documento===json(par.antes.m1),'Respaldo incompatible. Se conserva.');
  console.log('Respaldo privado',archivo);
  return b;
}

async function procesar(c){
  await c.query('SET TRANSACTION ISOLATION LEVEL '+(lectura?'REPEATABLE READ':'SERIALIZABLE'));
  await c.query(lectura?'START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY':'START TRANSACTION READ WRITE');
  let confirmado=false,intento=false,instaladoAhora=false;
  try{
    const original=await leer(c),par=await inspeccionar(c);
    const actual=par.activa?par.despues:par.antes;
    exige(original===json(actual.m1),'El formato del documento no coincide con M1. Se conserva.');
    console.log('Revisión actual',sha(actual));
    const g=await simularApp(config.publicDir,par.despues,par.bundle,svc,edicion);
    console.log('M2.1 íntegra · 160 sentidos y 160 vínculos');
    console.log('M2.2a íntegra · 175/175 subunidades bilingües · 0 avisos · texto intacto');
    console.log('n03 · 1098a7-8 · n15 · 1094b7-10 · n16 · 1102b33-1103a1 (2)');
    console.log('n16 · primera cita ampliada hasta καὶ πειθαρχικόν');
    console.log('Proyección M2.2b · 45/49 → 49/49 evidencias · 56 manifestaciones conservadas');
    console.log('Playground y Árboles ·',g.nodos,'nodos ·',g.aristas,'aristas');
    exige(revisar(fuente.path).actual===fuente.actual,'Cambió el servidor durante la comprobación');
    if(lectura){
      if(par.activa&&!fuente.instalada)throw Error('MariaDB ya está en M2.2b. Falta sincronizar el servidor con --aplicar.');
      if(fuente.instalada&&!par.activa)console.log('La proyección de Árboles ya está disponible. Base todavía en M2.2a.');
      console.log(par.activa?'M2.2b YA APLICADA · comprobación correcta':'M2.2b COMPATIBLE · simulación correcta');
      console.log('Solo lectura. Sin modificaciones.');
      return;
    }
    if(par.activa===!revertir&&fuente.instalada===!revertir){
      console.log(revertir?'M2.2a activa · sin cambios':'M2.2b YA APLICADA · sin cambios');
      return;
    }
    const copia=respaldo(par,par.activa?null:original);
    const blanco=revertir?copia.documento:json(par.despues.m1);
    if(par.activa===revertir){
      const r=await c.query('UPDATE documentos SET contenido=? WHERE clave=?',[blanco,sql.M1_KEY]);
      exige(r.affectedRows===1&&!r.warningStatus,'Resultado inesperado al actualizar documentos');
    }
    const final=await inspeccionar(c);
    exige(final.activa===!revertir&&await leer(c)===blanco,'La relectura SQL difiere del plan');
    // El servidor actualizado es compatible con M2.2a incluso si se interrumpe el commit.
    if(!revertir&&!fuente.instalada){
      sustituir(fuente.path,fuente.antes,fuente.despues);
      instaladoAhora=true;
    }
    if(!revertir){
      exige(revisar(fuente.path).instalada,'Falta la proyección de Árboles');
      await simularApp(config.publicDir,final.despues,final.bundle,svc,await src('labo/edicion-m1.js'));
    }
    intento=true;
    await c.commit();
    confirmado=true;
    if(revertir&&fuente.instalada)sustituir(fuente.path,fuente.despues,copia.servidor);
    console.log(revertir?'M2.2b REVERTIDA':'M2.2b APLICADA',revertir?PRE:POST);
  }catch(e){
    if(intento&&!confirmado)console.error('Confirmación incierta. Comprobá con --check antes de continuar.');
    if(confirmado)console.error('MariaDB ya volvió a M2.2a. Revisá el archivo del servidor y repetí --revertir.');
    throw e;
  }finally{
    if(!confirmado){
      await c.rollback();
      if(instaladoAhora&&!intento)sustituir(fuente.path,fuente.despues,fuente.antes);
    }
  }
}
try{
  console.log('Ágora · M2.2b · evidencias ·',modo);
  await iniciar();
  const c=await db.getPool().getConnection();
  try{await procesar(c)}finally{c.release()}
}catch(e){
  process.exitCode=1;
  console.error('M2.2b DETENIDA',e.code||'',e.sql||e.sqlState||e.errno?'Revisá la conexión, permisos y tablas de MariaDB.':String(e.message).split('\n')[0].slice(0,235));
}finally{await db?.closePool()}
