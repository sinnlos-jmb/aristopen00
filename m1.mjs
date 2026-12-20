// Ágora · M1 · EN I.7 §27 · Node 22+ · ejecutar con la raíz de la app como cwd.
import {readFileSync,writeFileSync,existsSync,renameSync,lstatSync,mkdirSync,unlinkSync} from 'node:fs';
import {homedir} from 'node:os';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {ed,sha,clave,exigir,simular,capturar,valores,verificarClaves,ejecutar} from './m1/plan.mjs';
import {recursos,recursoM1} from './m1/app/src/labo/edicion-m1.js';

const modo=process.argv[2]??'--check';
const leer=p=>readFileSync(p,'utf8');
const lf=s=>s.replace(/\r\n/g,'\n');
const paquete=fileURLToPath(new URL('m1/',import.meta.url));
const manifest=JSON.parse(leer(join(paquete,'archivos.json')));
const raiz=process.cwd(), back=existsSync('src/labo/snapshot.js')?raiz:resolve('back');
const modulo=(file,suffix='')=>import(pathToFileURL(join(back,file)).href+suffix);
const fileList=Object.keys(manifest.archivos);
let cerrar,config,copia;
function ruta(file){return file.startsWith('public/')?join(config.publicDir,file.slice(7)):join(back,file)}
function contenido(path){
  if(!existsSync(path))return null;
  exigir(lstatSync(path).isFile(),'Se esperaba un archivo ordinario en '+path);
  return leer(path);
}
function huella(s){return s===null?null:sha(lf(s))}
function revisarCodigo(){
  const actual={};
  for(const f of fileList){
    const {antes,despues}=manifest.archivos[f];
    const src=contenido(join(paquete,'app',f));
    exigir(huella(src)===despues,'Paquete alterado en '+f);
    const raw=contenido(ruta(f)), h=huella(raw);
    exigir(h===antes||h===despues,'Cambio local o versión distinta en '+f+'. Se conserva.');
    actual[f]=raw;
  }
  return actual;
}
const coincide=(actual,lado)=>fileList.every(f=>huella(actual[f])===manifest.archivos[f][lado]);
function cambiarCodigo(previos,origen){
  // Los archivos se reemplazan uno a uno de forma atómica. La app debe estar detenida.
  for(const f of fileList){
    const p=ruta(f),raw=contenido(p);
    exigir(raw===previos[f],'El archivo cambió durante la operación. '+f);
    const nuevo=origen?origen[f]:leer(join(paquete,'app',f));
    if(nuevo===raw)continue;
    if(nuevo===null){unlinkSync(p);continue}
    const temp=p+'.m1-'+randomUUID();
    writeFileSync(temp,nuevo,{flag:'wx',flush:true});
    renameSync(temp,p);
  }
}
function conservar(filas,codigo){
  const datos={version:1,revision:ed.revision,filas,codigo};
  const envelope=JSON.stringify({sha256:sha(datos),datos});
  if(existsSync(copia)){
    const b=recuperar();
    exigir(sha(b.filas)===sha(filas),'La copia existente pertenece a otro estado. Se conserva.');
    return;
  }
  exigir(coincide(codigo,'antes'),'Hace falta recuperar la copia original de los archivos.');
  mkdirSync(dirname(copia),{recursive:true,mode:0o700});
  writeFileSync(copia,envelope,{flag:'wx',flush:true,mode:0o600});
  exigir(leer(copia)===envelope,'Error de escritura de la copia');
}
function recuperar(){
  exigir(existsSync(copia),'No se encontró la copia local '+copia);
  const {sha256,datos}=JSON.parse(leer(copia));
  exigir(sha(datos)===sha256&&datos.revision===ed.revision&&coincide(datos.codigo,'antes'),'Copia inválida');
  return datos;
}
const tablas=['documentos','subunidades','faqs','conceptos','subunidad_conceptos'];
async function motores(c){
  const rows=await c.query('SELECT TABLE_NAME AS tabla, ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN (?,?,?,?,?)',tablas);
  exigir(tablas.every(t=>rows.some(r=>r.tabla===t&&r.motor==='InnoDB')),'Faltan tablas o el motor no es InnoDB');
  const triggers=await c.query('SELECT EVENT_OBJECT_TABLE AS tabla FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA = DATABASE() AND EVENT_OBJECT_TABLE IN (?,?,?,?,?)',tablas);
  exigir(!triggers.length,'Hay disparadores que requieren revisión antes de aplicar M1');
}
async function leerEnConexion(c) {
  const sn=await modulo('src/labo/snapshot.js');
  if(sn.snapshotEnConexion)return sn.snapshotEnConexion(c);
  // Primera ejecución antes de instalar los módulos. Usar el mismo contrato del servidor.
  const {buildBundle}=await modulo('src/services/contenido.service.js');
  const {tags,estatico,funcional}=await buildBundle(c);
  const rows=await c.query('SELECT clave, contenido FROM documentos WHERE clave IN (?, ?, ?, ?)',[sn.TEXTO_KEY,sn.GRAFOS_KEY,sn.EDITORIAL_KEY,clave]);
  const docs=Object.fromEntries(rows.map(r=>[r.clave,JSON.parse(r.contenido)]));
  const {refsIndex,graphIndex,graphs}=docs[sn.GRAFOS_KEY]||{};
  const s={tags,estatico,funcional,textRaw:docs[sn.TEXTO_KEY],refsIndex,graphIndex,graphs,editorial:docs[sn.EDITORIAL_KEY]};
  if(Object.hasOwn(docs,clave))s.m1=docs[clave];
  sn.validarFuentes(s);
  return s;
}
async function probar(s,instalada){
  const {crearServicioCorpus}=await modulo('src/labo/corpus-service.js',instalada?'?m1':'');
  const d=await crearServicioCorpus({leer:async()=>s}).obtener();
  exigir(d.sourceHash===ed.revisionNueva&&sha(d.lectura.txt)===ed.m1.texto,'Revisión o texto inesperados');
  const pasaje=d.corpus.fragments.find(f=>f.id==='texto:p27:es');
  exigir(pasaje?.text.includes(ed.despues)&&!pasaje.text.includes(ed.antes),'El índice textual del Laboratorio no refleja la edición');
  if(!instalada){
    d.m1=s.m1;
    d.baseM1=sha({...s,m1:undefined});
    d.lectura.edicion_lectura={id:s.m1.id,origen:'MariaDB'};
    d.lectura.red_editorial=s.m1.red;
  }
  exigir(d.m1?.id===ed.m1.id&&d.lectura.red_editorial.aristas.length===29,'Falta la red del §27');
  for(const nombre of recursos)await recursoM1(nombre,d,config.publicDir);
  console.log('Proyección validada · 12 recursos · 16 núcleos · 56 manifestaciones · 49 evidencias');
}
async function procesar(c) {
  const rev=modo==='--revertir', escribe=rev||modo==='--aplicar';
  const codigo=revisarCodigo(), listo=coincide(codigo,'despues');
  await c.query('SET TRANSACTION ISOLATION LEVEL '+(escribe?'SERIALIZABLE':'REPEATABLE READ'));
  await c.query(escribe?'START TRANSACTION READ WRITE':'START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
  let pendiente=true,instalando=false,commitIniciado=false;
  try{
    const s=await leerEnConexion(c),h=sha(s);
    console.log('Revisión actual',h,'\nSHA-256 del texto',sha(s.textRaw));
    const activa=h===ed.revisionNueva;
    exigir(activa||h===ed.revision,'La revisión difiere de las dos ediciones verificadas. No se aplicará M1.');
    await motores(c);
    await verificarClaves(c,activa);
    if(!activa){
      const catalogo=JSON.parse(leer(join(config.publicDir,'lab',recursos[0])));
      exigir(sha(catalogo)===manifest.catalogo,'El catálogo local de núcleos cambió. Se conserva.');
    }
    if(!rev){
      await probar(activa?s:simular(s),activa&&listo);
    }
    if(!escribe){
      exigir(!activa||listo,'La base contiene M1 pero faltan módulos de la aplicación.');
      console.log(activa?'M1 YA APLICADA · comprobación correcta':'M1 COMPATIBLE · simulación correcta');
      console.log('Solo lectura. Sin modificaciones.');
      return;
    }
    if(activa&&!rev&&listo){ console.log('M1 YA APLICADA · sin cambios');return }
    if(!activa&&rev){
      if(!coincide(codigo,'antes'))cambiarCodigo(codigo,recuperar().codigo);
      console.log('Base y código en la edición anterior.');return;
    }
    const filas=await capturar(c);
    let b;
    if(rev){
      b=recuperar();
      exigir(sha(filas)===sha(valores(s,b.filas)),'Las filas cambiaron después de M1. No se sobrescriben.');
      await ejecutar(c,b.filas,true);
    }else{
      if(!activa)conservar(filas,codigo);
      else recuperar();
      console.log('Respaldo local privado',copia);
      instalando=true;
      cambiarCodigo(codigo);
      exigir(coincide(revisarCodigo(),'despues'),'Instalación incompleta');
      if(!activa)await ejecutar(c,valores(simular(s),filas),false);
    }
    const {snapshotEnConexion}=await modulo('src/labo/snapshot.js','?m1');
    const final=await snapshotEnConexion(c);
    exigir(sha(final)===(rev?ed.revision:ed.revisionNueva),'El resultado de la relectura SQL no coincide');
    await verificarClaves(c,!rev);
    if(!rev)await probar(final,true);
    commitIniciado=true;
    await c.commit();
    pendiente=false;
    if(rev)cambiarCodigo(codigo,b.codigo);
    console.log(rev?'M1 REVERTIDA':'M1 APLICADA',sha(final));
    console.log('Reiniciá la app y recargá el navegador sin caché.');
  }catch(e){
    if(instalando&&!commitIniciado){
      const actuales=revisarCodigo();
      cambiarCodigo(actuales,codigo);
    }
    if(commitIniciado)console.error('Verificá el estado con --check antes de continuar. La confirmación o la restauración de archivos pudo quedar incompleta.');
    throw e;
  }finally{if(pendiente)await c.rollback().catch(()=>{})}
}
async function main(){
  exigir(process.argv.length<=3&&['--check','--aplicar','--revertir'].includes(modo),'Usá --check, --aplicar o --revertir');
  exigir(Number(process.versions.node.split('.')[0])>=22,'Se necesita Node 22 o posterior.');
  exigir(existsSync(join(back,'src/labo/snapshot.js')),'Ejecutá el comando desde la raíz de aristopen.');
  exigir(sha(lf(leer(join(paquete,'edicion.json'))))===manifest.edicion,'El archivo de edición cambió');
  ({config}=await modulo('src/config.js'));
  const db=await modulo('src/utils/db.js');
  cerrar=db.closePool;
  const {host,port,database}=config.db;
  copia=join(homedir(),'.agora','respaldos','M1-'+sha([back,host,port,database]).slice(0,20)+'.json');
  console.log('Ágora · M1 · §27 ·',modo);
  revisarCodigo();
  const c=await db.getPool().getConnection();
  try{await procesar(c)}finally{c.release()}
}
try{await main()}catch(e){
  process.exitCode=1;
  const detalle=e.sql||e.sqlState||e.errno?'Consulta o conexión MariaDB. Revisá la configuración local, tablas y permisos.':e.message;
  console.error('M1 DETENIDA',e.code||'',String(detalle).split('\n')[0].slice(0,240));
}finally{if(cerrar)await cerrar()}
