// Ágora · M2.2a · Corrección acotada de anclas ES/GR, sin DDL.
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {homedir} from 'node:os';
import {resolve,join,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {casos,sha,exige,ediciones,comparar,POST,PRE} from './m22a/anclas.mjs';
import {simularApp} from './m22a/grafo.mjs';
const modo=process.argv[2]??'--check';
const root=resolve(existsSync('src/labo/snapshot.js')?'.':'back');
const src=rel=>import(pathToFileURL(join(root,'src',rel)).href);
const json=JSON.stringify;
const ids=casos.map(x=>x.id);
const FIRMA_SENTIDOS='2af96586450fd5d48f47a361781db100101976b9a7a69cf2e2861eeef35f4d2f';
let db,sql,sentidos,config,svc,edicion,contenido,reader,tag,archivo;

async function iniciar(){
  exige(process.argv.length<=3&&['--check','--aplicar','--revertir'].includes(modo),'Usá --check, --aplicar o --revertir');
  exige(Number(process.versions.node.split('.')[0])>=22,'Se requiere Node 22 o posterior');
  exige(existsSync(join(root,'src/repositories/sentidos.repository.mjs')),'Ejecutá desde aristopen con M2.1 instalada.');
  ({config}=await src('config.js'));
  db=await src('utils/db.js');
  sql=await src('labo/snapshot.js');
  sentidos=await src('repositories/sentidos.repository.mjs');
  svc=await src('labo/corpus-service.js');
  edicion=await src('labo/edicion-m1.js');
  contenido=await src('services/contenido.service.js');
  reader=await import(pathToFileURL(join(config.publicDir,'js/reader/text.js')).href);
  tag=await import(pathToFileURL(join(config.publicDir,'tagueo/js/store.js')).href);
  const {host,port,database}=config.db;
  archivo=join(homedir(),'.agora','respaldos','M22a-'+sha([root,host,port,database]).slice(0,20)+'.json');
}
async function inspeccionar(c){
  const tablas=['subunidades','documentos'];
  const engines=await c.query('SELECT TABLE_NAME AS nombre, ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?)',tablas);
  exige(tablas.every(t=>engines.some(r=>r.nombre===t&&r.motor==='InnoDB')),'Se requieren subunidades y documentos en InnoDB');
  const triggers=await c.query('SELECT EVENT_OBJECT_TABLE AS nombre FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE IN (?,?)',tablas);
  exige(!triggers.length,'Hay disparadores por revisar antes de modificar las anclas');
  exige(await sentidos.activa(c),'No está activa M2.1');
  const modelo=await sentidos.leerTablas(c);
  modelo.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
  exige(sha(modelo)===FIRMA_SENTIDOS,'Cambió el inventario de sentidos o sus vínculos');
  let bundle;
  const s=await sql.snapshotEnConexion(c,async conexion=>{bundle=await contenido.buildBundle(conexion);return bundle});
  const par=ediciones(s);
  comparar(par.antes,par.despues,reader,tag);
  return {...par,bundle};
}
async function leerFilas(c,bloquear){
  const lock=bloquear?' FOR UPDATE':'';
  const rs=await c.query('SELECT id, es_ancla, gr_ancla FROM subunidades WHERE id IN (?,?,?) ORDER BY id'+lock,ids);
  const docs=await c.query('SELECT contenido FROM documentos WHERE clave=?'+lock,[sql.M1_KEY]);
  exige(rs.length===3&&docs.length===1,'Número de filas inesperado');
  return {filas:ids.map(id=>{
    const r=rs.find(t=>t.id===id);
    exige(r,'Falta '+id);
    return {id,es_ancla:r.es_ancla,gr_ancla:r.gr_ancla};
  }),documento:docs[0].contenido};
}
function verificarRaw(datos,s){
  const sub=s.tags.unidades.flatMap(u=>u.subunidades);
  exige(datos.filas.length===3&&sha(JSON.parse(datos.documento))===sha(s.m1),'Documento M1 o copia incompatible');
  for(const [i,id] of ids.entries()){
    const row=datos.filas[i],ref=sub.find(x=>x.id===id);
    exige(row.id===id&&['es_ancla','gr_ancla'].every(k=>sha(JSON.parse(row[k]))===sha(ref[k])),'Ancla o copia distinta en '+id);
  }
}
function nuevasFilas(datos,par){
  verificarRaw(datos,par.antes);
  const nuevo=structuredClone(datos);
  for(const [i,x] of casos.entries()){
    const r=nuevo.filas[i];
    r.es_ancla=json({...JSON.parse(r.es_ancla),inicio:x.es});
    if(x.gr!==x.anterior)r.gr_ancla=json({...JSON.parse(r.gr_ancla),inicio:x.gr});
  }
  // Solo cambia la huella de la base editorial que usan los doce recursos.
  const anterior=par.antes.m1.baseEditada;
  exige(datos.documento.split(anterior).length===2,'Huella editorial ausente o ambigua');
  nuevo.documento=datos.documento.replace(anterior,par.despues.m1.baseEditada);
  verificarRaw(nuevo,par.despues);
  return nuevo;
}
function copia(par,original){
  if(original&&!existsSync(archivo)){
    const b={pre:PRE,post:POST,original};
    mkdirSync(dirname(archivo),{recursive:true,mode:0o700});
    writeFileSync(archivo,json({b,huella:sha(b)}),{mode:0o600,flag:'wx',flush:true});
  }
  exige(existsSync(archivo),'Falta el respaldo privado de M2.2a');
  const {b,huella}=JSON.parse(readFileSync(archivo,'utf8'));
  exige(sha(b)===huella&&b.pre===PRE&&b.post===POST,'Respaldo incompatible');
  verificarRaw(b.original,par.antes);
  if(original)exige(sha(original)===sha(b.original),'Ya existe un respaldo diferente. Se conserva.');
  return b.original;
}
async function escribir(c,datos){
  async function uno(q,params){
    const r=await c.query(q,params);
    exige(r.affectedRows===1&&!r.warningStatus,'La escritura produjo un resultado inesperado');
  }
  for(const [i,x] of casos.entries()){
    const r=datos.filas[i];
    if(x.gr!==x.anterior)await uno('UPDATE subunidades SET es_ancla=?, gr_ancla=? WHERE id=?',[r.es_ancla,r.gr_ancla,x.id]);
    else await uno('UPDATE subunidades SET es_ancla=? WHERE id=?',[r.es_ancla,x.id]);
  }
  await uno('UPDATE documentos SET contenido=? WHERE clave=?',[datos.documento,sql.M1_KEY]);
}
async function procesar(c){
  const lectura=modo==='--check',revertir=modo==='--revertir';
  await c.query('SET TRANSACTION ISOLATION LEVEL '+(lectura?'REPEATABLE READ':'SERIALIZABLE'));
  await c.query(lectura?'START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY':'START TRANSACTION READ WRITE');
  let confirmado=false,intento=false;
  try{
    const raw=await leerFilas(c,!lectura);
    const par=await inspeccionar(c);
    const actual=par.activa?par.despues:par.antes;
    verificarRaw(raw,actual);
    if(!par.activa)nuevasFilas(raw,par);
    console.log('Revisión actual',sha(actual));
    const g=await simularApp(config.publicDir,par.despues,par.bundle,svc,edicion);
    console.log('M2.1 íntegra · 160 sentidos y 160 vínculos · texto bilingüe sin cambios');
    for(const x of casos)console.log(x.id,'· I.'+x.cap,'§'+x.p,'· ES y GR verificados');
    console.log('Antes · 172/175 bilingües · 3 avisos');
    console.log('M2.2a · 175/175 bilingües · 0 avisos · 172 pasajes conservados');
    console.log('Proyección M2.2a ·',g.nodos,'nodos ·',g.aristas,'aristas');
    if(lectura){
      console.log(par.activa?'M2.2a YA APLICADA · comprobación correcta':'M2.2a COMPATIBLE · simulación correcta');
      console.log('Solo lectura. Sin modificaciones.');
      return;
    }
    if(par.activa!==revertir){
      console.log(par.activa?'M2.2a YA APLICADA · sin cambios':'M2.1 activa · sin cambios');
      return;
    }
    const b=copia(par,revertir?null:raw);
    const nuevos=nuevasFilas(b,par);
    exige(sha(raw)===sha(revertir?nuevos:b),'Las filas difieren de la copia prevista. Se conservan.');
    console.log('Respaldo privado',archivo);
    const objetivo=revertir?b:nuevos;
    await escribir(c,objetivo);
    const final=await inspeccionar(c);
    exige(final.activa===!revertir&&sha(await leerFilas(c,true))===sha(objetivo),'La relectura SQL difiere del plan');
    intento=true;
    await c.commit();confirmado=true;
    console.log(revertir?'M2.2a REVERTIDA':'M2.2a APLICADA',revertir?PRE:POST);
  }catch(e){
    if(intento)console.error('Confirmación incierta. Comprobá con --check antes de continuar.');
    throw e;
  }finally{if(!confirmado)await c.rollback()}
}
try{
  console.log('Ágora · M2.2a · anclajes ·',modo);
  await iniciar();
  const c=await db.getPool().getConnection();
  try{await procesar(c)}finally{c.release()}
}catch(e){
  process.exitCode=1;
  console.error('M2.2a DETENIDA',e.code||'',e.sql||e.sqlState||e.errno?'Revisá la conexión, permisos y tablas de MariaDB.':String(e.message).split('\n')[0].slice(0,235));
}finally{await db?.closePool()}
