import {resolve,join} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {una} from '../m22c/esquema.mjs';
import {leerTablas as evidencias} from '../m22c/evidencias.repository.mjs';
import {estructura} from '../m23b/esquema.mjs';
import {revisar} from '../m23b/laboratorio.mjs';
import {leerTablas} from '../m23b/manifestaciones.repository.mjs';
import {codigo,respaldo,lf} from './archivos.mjs';
import {PRE,SUB,sub,proyectar} from './plan.mjs';
import {POST,BRUTO,FILAS} from './firmas.mjs';
import {simularApp} from './grafo.mjs';

const root=resolve(existsSync('src/labo/snapshot.js')?'.':'back');
const src=f=>import(pathToFileURL(join(root,'src',f)).href);
const claves=['texto.EN_libro1_v8','tags.parrafos','tags.decisiones','labo.edicion.EN.I.7.27.v1'];
const original='1233b673e639f729403e94cc996f3776802fbf7b9ab69115a34d52dad028c36d';
const usos='20e2166548cd68341f4e59ce34ef8caac2d5d1b1be8cbd10cee57e6adeed6d30';

function valores(x,raw){
  const u=sub(x);
  return {docs:[x.textRaw,x.tags.parrafos,x.tags.decisiones,raw].map(v=>JSON.stringify(v)),
    ancla:JSON.stringify(u.es_ancla),intro:u.intro,
    sentido:x.m1.catalogo.nucleos.find(n=>n.id==='n04').manifestaciones.find(m=>m.id==='actividad').sentido};
}

async function inspeccionar(c,app,bloquear=false){
  const {config,sql,servicio,contenido,sentidos}=app,dir=config.publicDir;
  const archivos=codigo(root);
  ok((await estructura(c)).length===4,'Faltan tablas de M2.3b');
  const inno=await c.query('SELECT TABLE_NAME AS tabla, ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN (?,?)',['subunidades','documentos']);
  ok(inno.length===2&&inno.every(t=>t.motor==='InnoDB'),'Se requieren documentos y subunidades transaccionales');
  const suf=bloquear?' FOR UPDATE':'';
  const docs=[];
  for(const clave of claves){
    const filas=await c.query('SELECT contenido FROM documentos WHERE clave=?'+suf,[clave]);
    ok(filas.length===1&&typeof filas[0].contenido==='string','Revisá '+clave);
    docs.push(filas[0].contenido);
  }
  const [u]=await c.query('SELECT es_ancla,intro FROM subunidades WHERE id=?'+suf,[SUB]);
  const [m]=await c.query('SELECT sentido_clave FROM manifestaciones WHERE id=?'+suf,['ma0010']);
  ok(u&&m,'Falta la subunidad o el uso de n04');
  const datos={docs,ancla:u.es_ancla,intro:u.intro,sentido:m.sentido_clave};
  const bruto=JSON.parse(docs[3]);
  const activa=sha(docs[3])===BRUTO;
  ok(activa||sha(docs[3])===original,'Se esperaba M2.3b o M2.3c.1. Se conserva la edición actual.');
  ok(!activa||archivos.instalado,'La base ya cambió y falta la proyección de Árboles de M2.3c.1.');
  ok(await sentidos.activa(c),'Falta M2.1');
  const modelo=await sentidos.leerTablas(c);
  modelo.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
  ok(sha(modelo)==='2af96586450fd5d48f47a361781db100101976b9a7a69cf2e2861eeef35f4d2f','Cambió M2.1');
  ok(sha(await evidencias(c))==='51aeb88b9d18858302fe9f79701b6a0ed4f37bc67e35dc0103fca7382b1627a7','Cambió M2.2c');
  const filas=await leerTablas(c);
  ok(sha(filas)===(activa?FILAS:usos),'Cambió el inventario de manifestaciones o relaciones');
  let bundle;
  const s=await sql.snapshotEnConexion(c,async conn=>bundle=await contenido.buildBundle(conn));
  const revision=sha(s);
  ok(revision===(activa?POST:PRE),'Revisión lógica inesperada '+revision);
  const vista=valores(s,bruto);
  // Comparar el JSON sin depender de su sangría. En el respaldo quedan las cadenas originales.
  const normalizar=t=>JSON.stringify(JSON.parse(t));
  ok(sha({...datos,docs:datos.docs.map(normalizar),ancla:normalizar(datos.ancla)})===sha(vista),'Los documentos o la subunidad difieren de la lectura. Se conservan.');
  const {x,raw,tablas}=activa?{x:s,raw:bruto,tablas:filas}:proyectar(s,bruto,filas);
  ok(sha(x)===POST&&sha(raw)===BRUTO&&sha(tablas)===FILAS,'Proyección distinta de M2.3c.1');
  const fuente=readFileSync(join(dir,'js/lab/semanticReview.js'),'utf8');
  ok(sha(lf(fuente))==='7980f4cfe555e5b6f12fe8d3ba0f57870bea2f471d4cada1c00be733c6e443d8','Cambió la revisión del laboratorio');
  await revisar(dir,fuente,x.m1.catalogo,{...x,txt:x.textRaw,revision:POST});
  const g=await simularApp(dir,x,bundle,servicio,await archivos.simular());
  return {activa,revision,archivos,g,datos,destino:valores(x,raw)};
}
async function comprobar(c,app){
  await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
  await c.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
  try{return await inspeccionar(c,app)}finally{await c.rollback()}
}
function mostrar(p){
  console.log('Revisión actual',p.revision);
  console.log(p.activa?'Lectura desde MariaDB':'Simulación','· I.7 §27 · γίνεται → resulta ser · griego intacto');
  console.log('n04 · ψυχῆς ἐνέργεια · sentido abierto · n01 sin cambios · D52');
  console.log('160 sentidos · 33 asignaciones · 23 usos abiertos · 1 candidato conservado');
  console.log('49/49 evidencias · 56/56 manifestaciones · 37 relaciones contextuales');
  console.log('175/175 subunidades bilingües · 0 avisos · 17/17 referencias del laboratorio');
  console.log('Playground y Árboles ·',p.g.nodos,'nodos ·',p.g.aristas,'aristas');
  if(!p.activa&&p.archivos.instalado)console.log('Proyección instalada con la base aún en M2.3b.');
}
async function escribir(c,d){
  await una(c,'UPDATE manifestaciones SET sentido_clave=? WHERE id=? AND nucleo_id=? AND clave_local=?',[d.sentido,'ma0010','n04','actividad']);
  await una(c,'UPDATE subunidades SET es_ancla=?,intro=? WHERE id=?',[d.ancla,d.intro,SUB]);
  for(const [i,clave] of claves.entries())await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[d.docs[i],clave]);
}
async function migrar(c,app,rev){
  const pre=await comprobar(c,app);
  mostrar(pre);
  if(pre.activa&&!rev){console.log('M2.3c.1 YA APLICADA · sin cambios');return}
  if(!pre.activa&&rev&&!pre.archivos.instalado){console.log('M2.3b activa · sin cambios');return}
  const b=respaldo(root,app.config,pre,!rev);
  await c.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');
  await c.query('START TRANSACTION READ WRITE');
  let instalado=false,intento=false,confirmado=false;
  try{
    const p=await inspeccionar(c,app,true);
    ok(sha(p.datos)===sha(pre.datos)&&p.revision===pre.revision&&p.archivos.actual===pre.archivos.actual,'Cambio concurrente en la base o el servidor');
    if(rev&&!p.activa){
      await c.rollback();
      p.archivos.restaurar(b.lector);
      console.log('M2.3b activa · lector restaurado');return;
    }
    if(!rev&&!p.archivos.instalado){
      p.archivos.instalar();instalado=true;
    }
    const destino=rev?b.original:p.destino;
    await escribir(c,destino);
    const leido=await inspeccionar(c,app,true);
    ok(leido.activa===!rev&&sha(leido.datos)===sha(destino),'No se confirmó el cambio de revisión');
    intento=true;
    await c.commit();confirmado=true;
    if(rev)leido.archivos.restaurar(b.lector);
    console.log(rev?'M2.3c.1 REVERTIDA · M2.3b restaurada':'M2.3c.1 APLICADA · n04 · '+POST);
  }catch(e){
    if(!confirmado)await c.rollback().catch(()=>console.error("Revisá la conexión y ejecutá --check antes de continuar."));
    if(instalado&&!intento)codigo(root).restaurar(b.lector);
    if(intento&&!confirmado)console.error('Confirmación incierta. Mantené Ágora detenida y ejecutá --check.');
    if(confirmado)console.error('M2.3b activa. Revisá edicion-m1.js y repetí --revertir para terminar.');
    throw e;
  }
}
export async function ejecutar(modo,requiereActiva=false){
  ok(['--check','--aplicar','--revertir'].includes(modo),'Usá --check, --aplicar o --revertir');
  ok(Number(process.versions.node.split('.')[0])>=22,'Se necesita Node 22 o posterior');
  codigo(root);
  const {config}=await src('config.js'),db=await src('utils/db.js');
  const app={config,sql:await src('labo/snapshot.js'),servicio:await src('labo/corpus-service.js'),
    contenido:await src('services/contenido.service.js'),sentidos:await src('repositories/sentidos.repository.mjs')};
  // Compartir el bloqueo de M2.3b porque se modifican las mismas tablas.
  const lock='agora-m22c-'+sha(config.db.database).slice(0,20);
  let c,tomado=false;
  try{
    c=await db.getPool().getConnection();
    if(modo==='--check'){
      const p=await comprobar(c,app);
      ok(!requiereActiva||p.activa,'MariaDB sigue en M2.3b.');
      if(!requiereActiva){
        mostrar(p);
        console.log(p.activa?'M2.3c.1 YA APLICADA · comprobación correcta':'M2.3c.1 COMPATIBLE · simulación correcta');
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
  console.error('M2.3c.1 DETENIDA',e.code||'',e.sql||e.sqlState||e.errno?'Revisá la conexión, permisos y estructura en MariaDB.':String(e.message).split('\n')[0].slice(0,260));
  process.exitCode=1;
}
