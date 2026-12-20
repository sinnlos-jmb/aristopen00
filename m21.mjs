// Ágora M2.1. Por defecto sólo comprueba. Ejecutar desde la raíz del proyecto.
import {readFileSync,writeFileSync,existsSync,lstatSync,mkdirSync,renameSync,unlinkSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {homedir} from 'node:os';
import {createHash,randomUUID} from 'node:crypto';
import {CLAVE,MARCA,activa,separar,proyectar,leerTablas,verificar as ok} from './m21/sentidos.mjs';

const M1='3b3e9d8acb97ae6f14996f19b2e252cac6797231629663885d1c8f264a059c86';
const FIRMA='2af96586450fd5d48f47a361781db100101976b9a7a69cf2e2861eeef35f4d2f';
const pkg=fileURLToPath(new URL('m21/',import.meta.url));
const root=existsSync('src/labo/snapshot.js')?resolve('.'):resolve('back');
const load=(f,suffix='')=>import(pathToFileURL(join(root,'src',f)).href+suffix);
const read=f=>readFileSync(f,'utf8');
const sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const digest=x=>x===null?null:sha(x.replace(/\r\n/g,'\n'));
const modo=process.argv[2]||'--check', tablas=['sentidos','concepto_sentido'];
const ops=['--check','--aplicar','--revertir'];
const repo=join(root,'src/repositories');
const rutas=[join(repo,'sentidos.repository.mjs'),join(repo,'conceptos.repository.js')];
const anterior=[null,'a9e864d296af816761bed875e2554984eea368dc7283cda5a71e1de2c7ba8395'];
const ficheros=['sentidos.mjs','conceptos.repository.js','esquema.sql'];
const material=ficheros.map(f=>read(join(pkg,f)));
const firmas=JSON.parse(read(join(pkg,'integridad.json')));
const mismo=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
let backup,config,db,sql,svc,contenido,edicion;
function estadoCodigo(){
  const previos=rutas.map((f,i)=>{
    if(!existsSync(f)){ok(i===0,'Falta '+f);return null}
    ok(lstatSync(f).isFile(),'Archivo no ordinario '+f);
    const t=read(f);
    ok([anterior[i],firmas[i]].includes(digest(t)),'Versión distinta o edición local en '+f+'. Se conserva.');
    return t;
  });
  const hashes=previos.map(digest);
  return {previos,listo:mismo(hashes,firmas.slice(0,2)),original:mismo(hashes,anterior)};
}
function sustituir(destino){
  const {previos}=estadoCodigo();
  const orden=destino[0]===null?[1,0]:[0,1];
  for(const i of orden){
    const p=rutas[i],dato=destino[i];
    if(previos[i]===dato)continue;
    ok((existsSync(p)?read(p):null)===previos[i],'Cambio concurrente en '+p);
    if(dato===null){unlinkSync(p);continue}
    const tmp=p+'.'+randomUUID();
    writeFileSync(tmp,dato,{flag:'wx',flush:true});
    renameSync(tmp,p);
  }
}
function recuperar(){
  ok(existsSync(backup),'Falta la copia privada en '+backup);
  const {datos,huella}=JSON.parse(read(backup));
  ok(sha(datos)===huella && datos.version===MARCA && mismo(datos.codigo.map(digest),anterior)
    && datos.filas.length===56 && sha(separar(datos.filas))===FIRMA,'La copia no corresponde a M2.1');
  return datos;
}
function respaldar(filas,codigo){
  const listas=filas.filter(r=>r.sentidos!=null).map(({id,sentidos})=>({id,sentidos}));
  if(!existsSync(backup)){
    ok(codigo.original,'Falta la copia original del código. Se conserva la instalación.');
    const datos={version:MARCA,codigo:codigo.previos,filas:listas};
    mkdirSync(dirname(backup),{recursive:true,mode:0o700});
    writeFileSync(backup,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
  }
  ok(mismo(recuperar().filas,listas),'Existe un respaldo de otra edición. Se conserva.');
  console.log('Respaldo privado',backup);
}
async function estructura(c){
  const rows=await c.query('SELECT TABLE_NAME AS nombre, ENGINE AS motor, TABLE_COMMENT AS comentario FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?,?,?)',['conceptos','documentos',...tablas]);
  const presentes=new Set();
  for(const t of rows){
    ok(t.motor==='InnoDB','Se requiere InnoDB en '+t.nombre);
    if(tablas.includes(t.nombre))ok(t.comentario==='agora.m21.v1.'+t.nombre,'Ya existe otra tabla '+t.nombre);
    presentes.add(t.nombre);
  }
  ok(presentes.has('conceptos')&&presentes.has('documentos'),'Faltan tablas de M1');
  const [id]=await c.query("SELECT COLUMN_TYPE AS tipo, COLLATION_NAME AS cotejo FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='conceptos' AND COLUMN_NAME='id'");
  ok(id?.tipo==='varchar(96)'&&id.cotejo==='utf8mb4_unicode_ci','El tipo o cotejo de conceptos.id requiere adaptar la clave foránea');
  const triggers=await c.query('SELECT EVENT_OBJECT_TABLE AS nombre FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE IN (?,?,?,?)',['conceptos','documentos',...tablas]);
  ok(!triggers.length,'Hay disparadores para revisar.');
  if(presentes.has(tablas[1])){
    const refs=await c.query("SELECT COLUMN_NAME AS origen, REFERENCED_TABLE_NAME AS destino FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='concepto_sentido' AND REFERENCED_COLUMN_NAME='id' AND REFERENCED_TABLE_SCHEMA=DATABASE()");
    ok([['concepto_id','conceptos'],['sentido_id','sentidos']].every(([a,b])=>refs.some(f=>f.origen===a&&f.destino===b)),'Faltan las claves foráneas de M2.1');
  }
  return presentes;
}
async function validarEdicion(c,recargar=false){
  let cargar;
  if(recargar){
    // La conexión de escritura relee la proyección con el módulo recién instalado.
    const nuevo=await load('repositories/conceptos.repository.js','?m21');
    cargar=async conn=>({...await contenido.buildBundle(conn),estatico:await nuevo.getEstatico(conn)});
  }
  const s=await sql.snapshotEnConexion(c,cargar);
  ok(sha(s)===M1,'El corpus difiere de M1. Revisión encontrada '+sha(s));
  const datos=await svc.crearServicioCorpus({leer:async()=>s}).obtener();
  ok(datos.sourceHash===M1,'Revisión distinta en el servidor');
  for(const nombre of edicion.recursos){
    const r=await edicion.recursoM1(nombre,datos,config.publicDir);
    if(nombre==='arboles-lectura.json'){
      const X=r.terms.X;
      const items=Object.values(X).filter(x=>x.base==='concepto:estatico:psuche');
      ok(items.filter(x=>x.kind==='Sentido'&&x.draft).length===4&&items.filter(x=>x.kind==='Manifestación').length===9,'Revisá las propuestas de ψυχή.');
    }
  }
  return s;
}
function validarDatos(datos,filas,s){
  const ordenados={sentidos:datos.sentidos.map(x=>({...x})),vinculos:datos.vinculos.map(x=>({...x})).sort((a,b)=>(a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden))};
  ok(sha(ordenados)===FIRMA,'Las filas de sentidos difieren de la edición de referencia.');
  const claves=new Set(datos.vinculos.map(v=>v.concepto_id+'#'+v.clave_local));
  const exp=s.m1.catalogo.nucleos.flatMap(n=>n.manifestaciones).filter(m=>m.sentido!=null);
  ok(exp.length===34&&exp.every(m=>claves.has(m.concepto.slice('estatico:'.length)+'#'+m.sentido)),'Una manifestación perdió su sentido');
  const indice=new Map(proyectar(filas,datos).map(r=>[r.id,r.sentidos]));
  function recorrer(lista){
    for(const x of lista){
      ok(indice.has(x.id)&&JSON.stringify(x.sentidos??null)===(indice.get(x.id)??'null'),'No se conserva el concepto '+x.id);
      recorrer(x.hijos||[]);
    }
  }
  recorrer(s.estatico.raices);
}
async function inspeccionar(c,recargar=false){
  const existen=await estructura(c),on=await activa(c);
  const codigo=estadoCodigo();
  if(on)ok(codigo.listo&&tablas.every(t=>existen.has(t)),'Instalación incompleta. Revisá archivos y tablas.');
  else for(const t of tablas)if(existen.has(t)){
    const [r]=await c.query('SELECT COUNT(*) AS total FROM '+t);
    ok(Number(r.total)===0,'Hay filas sin activar en '+t+'. Se conservan.');
  }
  const filas=await c.query('SELECT id, sentidos FROM conceptos ORDER BY id');
  ok(filas.length===221&&filas.filter(r=>r.sentidos!==null).length===(on?0:56),'Inventario de conceptos inesperado');
  const datos=on?await leerTablas(c):separar(filas);
  const s=await validarEdicion(c,recargar);
  validarDatos(datos,filas,s);
  return {on,codigo,existen,datos,filas};
}
async function comprobar(c){
  await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
  await c.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
  try{return await inspeccionar(c)}finally{await c.rollback()}
}
async function dml(c,sql,params,n=1){
  const r=await c.query(sql,params);
  ok(Number(r.affectedRows)===n&&!r.warningStatus,'Cantidad inesperada de filas o advertencia de escritura');
}
async function normalizar(c,{filas,datos}){
  for(const t of datos.sentidos)await dml(c,'INSERT INTO sentidos (id,etiqueta,definicion) VALUES (?,?,?)',[t.id,t.etiqueta,t.definicion]);
  for(const t of datos.vinculos)await dml(c,'INSERT INTO concepto_sentido (concepto_id,clave_local,sentido_id,orden,referencia,voz,ancla,ver_destino,en_destino) VALUES (?,?,?,?,?,?,?,?,?)',
    [t.concepto_id,t.clave_local,t.sentido_id,t.orden,t.referencia,t.voz,t.ancla,t.ver_destino,t.en_destino]);
  const vuelta=proyectar(filas,await leerTablas(c));
  ok(vuelta.every((r,i)=>mismo(JSON.parse(filas[i].sentidos),JSON.parse(r.sentidos))),'La reconstrucción SQL difiere del original');
  for(const f of filas)if(f.sentidos!=null)await dml(c,'UPDATE conceptos SET sentidos=NULL WHERE id=? AND sentidos IS NOT NULL',[f.id]);
  await dml(c,'INSERT INTO documentos (clave,contenido) VALUES (?,?)',[CLAVE,JSON.stringify({version:MARCA})]);
}
async function restaurar(c,datos){
  for(const f of datos.filas)await dml(c,'UPDATE conceptos SET sentidos=? WHERE id=? AND sentidos IS NULL',[f.sentidos,f.id]);
  await dml(c,'DELETE FROM documentos WHERE clave=?',[CLAVE]);
  // La firma completa de ambas tablas se comprobó dentro de la misma transacción.
  await dml(c,'DELETE FROM concepto_sentido',[],160);
  await dml(c,'DELETE FROM sentidos',[],160);
}
async function cambio(c){
  const rev=modo==='--revertir';
  const pre=await comprobar(c);
  if(pre.on&&!rev){console.log('M2.1 YA APLICADA · sin cambios');return}
  if(!pre.on&&rev){
    if(!pre.codigo.original)sustituir(recuperar().codigo);
    console.log('M1 activa · sin cambios de datos');return;
  }
  if(!rev){
    respaldar(pre.filas,pre.codigo);
    // El DDL queda fuera de la transacción. Una interrupción puede dejar tablas vacías.
    const ddl=material[2].split(';').map(s=>s.trim()).filter(Boolean);
    for(const [i,t] of tablas.entries())if(!pre.existen.has(t))await c.query(ddl[i]);
  }
  const b=recuperar();
  let intento=false,archivos=false;
  await c.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');
  await c.query('START TRANSACTION READ WRITE');
  try{
    const antes=await inspeccionar(c);
    ok(antes.on===rev&&mismo(antes.filas,pre.filas),'Cambios concurrentes. Repetí el diagnóstico.');
    if(rev)await restaurar(c,b);
    else{
      archivos=true;
      sustituir(material.slice(0,2));
      await normalizar(c,antes);
    }
    const despues=await inspeccionar(c,true);
    ok(despues.on!==rev,'No se confirmó el cambio de origen');
    intento=true;
    await c.commit();
    if(rev)sustituir(b.codigo);
    console.log(rev?'M2.1 REVERTIDA · M1 activa · quedan las tablas vacías':'M2.1 APLICADA · 160 sentidos y 160 vínculos');
  }catch(e){
    await c.rollback().catch(()=>{});
    if(archivos&&!intento)sustituir(pre.codigo.previos);
    if(intento)console.error('Confirmación o restauración de archivos incierta. Mantené la app detenida y ejecutá --check.');
    throw e;
  }
}
async function main(){
  ok(ops.includes(modo)&&process.argv.length<=3,'Opciones admitidas: --check, --aplicar, --revertir');
  ok(Number(process.versions.node.split('.')[0])>=22,'Se necesita Node 22 o posterior');
  ok(mismo(material.map(digest),firmas),'Archivos del paquete modificados');
  ok(existsSync(join(root,'src/labo/edicion-m1.js')),'Ejecutá desde la raíz de aristopen con M1 instalada');
  estadoCodigo();
  ({config}=await load('config.js'));
  db=await load('utils/db.js');
  sql=await load('labo/snapshot.js');
  svc=await load('labo/corpus-service.js');
  contenido=await load('services/contenido.service.js');
  edicion=await load('labo/edicion-m1.js');
  const {host,port,database}=config.db;
  backup=join(homedir(),'.agora','respaldos','M21-'+sha([root,host,port,database]).slice(0,20)+'.json');
  console.log('Ágora · M2.1 · sentidos ·',modo);
  const c=await db.getPool().getConnection();
  const nombre='agora-m21-'+sha(database).slice(0,22);
  let lock=false;
  try{
    if(modo==='--check'){
      const d=await comprobar(c);
      console.log('M1 íntegra · 12 recursos · revisión',M1);
      console.log('221 nodos estáticos · 56 con sentidos · 160 sentidos · 160 vínculos');
      console.log('34 asignaciones y 49 remisiones conservadas · ψυχή: 4 propuestas y 9 manifestaciones en Árboles');
      if(!d.on&&!d.codigo.original)console.log('Código de transición presente. Comprobá el respaldo antes de continuar.');
      console.log(d.on?'M2.1 YA APLICADA · reconstrucción correcta':'M2.1 COMPATIBLE · simulación correcta');
      console.log('Solo lectura. Sin modificaciones.');
      return;
    }
    const [r]=await c.query('SELECT GET_LOCK(?, 5) AS obtenido',[nombre]);
    lock=Number(r.obtenido)===1;ok(lock,'Hay otra operación en curso');
    await cambio(c);
  }finally{
    if(lock)await c.query('SELECT RELEASE_LOCK(?) AS liberado',[nombre]).catch(()=>{});
    c.release();
  }
}
try{await main()}catch(e){
  process.exitCode=1;
  console.error('M2.1 DETENIDA',e.code||'',e.sqlState||e.sql||e.errno?'Revisá la conexión, los permisos y el esquema de MariaDB.':String(e.message).split('\n')[0].slice(0,230));
}finally{if(db)await db.closePool()}
