// Ágora M3.1a · Primera edición parcial. Ningún UPDATE ni cambio de esquema.
import assert from 'node:assert/strict'
import {resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {homedir} from 'node:os'
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import * as lector from '../public/js/reader/text.js'
import {validarRemisiones} from '../public/js/lab/entreLibros.js'
import {claveII} from '../src/services/biblioteca.js'
import {claveRemisiones} from '../src/services/consultaEN.js'
const dir=dirname(fileURLToPath(import.meta.url))
const sha=s=>createHash('sha256').update(s).digest('hex')
const ok=(v,msg)=>{if(!v)throw Error(msg)}
const firmaI='b098735249a883c431a17dd357a0bc1d57450397a56d08d50013d32c4acd89d7'
const revI='eab88185217e75bb40670f654e3fd3a1396dec5968561a2b743172ad3aedbeba'
const keyI='texto.EN_libro1_v8'
function leer(nombre,hash){
 const raw=readFileSync(resolve(dir,nombre+'.json'),'utf8').replaceAll('\r\n','\n')
 ok(sha(raw)===hash,'Paquete cambiado · '+nombre)
 return JSON.parse(raw)
}
const doc=leer('edicion','7fc7513524fe275abc2c6f4ae1b294a4d19bc4d9aeda779012ebe279fe685808')
const tag=leer('tagueo','6a75f35918711bbc876228e15816dc74b46c4f7e850ebdd1cdc0ace4aa6b3379')
const payload=JSON.stringify(doc),II=lector.edicionII(doc),revII=sha(JSON.stringify(II))
function estado(filas){
 ok(!filas.some(f=>f.clave===claveRemisiones),'Hay remisiones preexistentes. Revisá sus revisiones antes de modificar la biblioteca.')
 const filasII=filas.filter(x=>x.clave===claveII)
 if(!filasII.length)return false
 ok(filasII.length===1&&filasII[0].contenido===payload,'Ya existe un borrador, otra edición o una modificación del II. Se conserva sin cambios.')
 return true
}
function comprobarI(raw){
 const I=lector.parseBook(raw),mapa=lector.mapaLectura([I,II])
 ok(mapa.refs.size===56&&mapa.get('parrafo:1').book===I,'Alias del I')
 const norm=s=>lector.normalizeWithOffsets(s).value
 for(const v of tag.contrastes){
  const d=mapa.get(v.origen.ref)
  ok(d?.book===I&&mapa.get(v.desde)===d&&d.p.chapter===v.origen.capitulo&&norm(d.p.gr).split(norm(v.origen.gr)).length===2,'Revisar ancla en '+v.origen.ref)
 }
 validarRemisiones(tag.contrastes,mapa)
}
function pruebas(){
 assert.equal(claveII,'biblioteca.EN.2.v1')
 assert.equal(claveRemisiones,'biblioteca.EN.vinculos.v1')
 assert.equal(lector.indiceLibro(II,revII,'parcial').parrafos,4)
 const mapa=lector.mapaLectura([II]),ids=new Set(tag.recortes.map(r=>r.id))
 assert.equal(ids.size,25)
 const vistos=new Set()
 for(const p of doc.parrafos){
  const ref='EN:2:p'+p.numero
  const rs=tag.recortes.filter(r=>r.ref===ref)
  for(const lang of ['es','gr'])assert.equal(rs.map(r=>r[lang]).join(' '),mapa.get(ref).p[lang])
  for(const r of rs)for(const m of r.manifestaciones)for(const i of m.ocurrencias)assert(r.gr.startsWith(m.forma,i))
 }
 for(const n of tag.nucleos){
  for(const k of n.miembros){assert(ids.has(k));vistos.add(k)}
  for(const ne of n.nexos)assert(ne.entradas.length&&ne.limite&&[...ne.entradas,ne.salida].every(k=>n.miembros.includes(k)))
 }
 assert.equal(vistos.size,25)
 for(const q of tag.interrogantes)assert(q.recortes.every(k=>ids.has(k)))
 for(const n of doc.notas)assert.equal(mapa.get(n.ref).p.gr.split(n.ancla).length,2)
 assert.equal(validarRemisiones(tag.contrastes,mapa).length,16)
 assert.equal(estado([]),false)
 assert.equal(estado([{clave:claveII,contenido:payload}]),true)
 for(const contenido of ['{}','{"estado":"borrador"}',payload+' '])assert.throws(()=>estado([{clave:claveII,contenido}]))
 assert.throws(()=>estado([{clave:claveRemisiones}]))
 assert.throws(()=>lector.edicionII({...doc,parrafos:doc.parrafos.slice(1)}))
 console.log('OK · 4 párrafos, 2 notas, 25 recortes, 6 núcleos, 16 contrastes en borrador y protección ante conflictos')
}
function respaldo(config){
 const {host,port,database}=config.db
 const ruta=resolve(homedir(),'.agora','respaldos','m31a-'+sha(JSON.stringify([host,port,database])).slice(0,20))
 const f=resolve(ruta,'alta-'+sha(payload).slice(0,16)+'.json')
 const s=JSON.stringify({clave:claveII,antes:null,despues:doc,revisionI:revI,revisionII:revII})
 mkdirSync(ruta,{recursive:true,mode:0o700})
 if(!existsSync(f))writeFileSync(f,s,{mode:0o600,flag:'wx',flush:true})
 ok(readFileSync(f,'utf8')===s,'Respaldo diferente')
 console.log('Respaldo privado del alta',f)
}
export async function transaccion(db,modo,config){
 const escribe=['--aplicar','--revertir'].includes(modo)
 const consulta='SELECT clave, contenido FROM documentos WHERE clave IN (?, ?, ?)'+(escribe?' FOR UPDATE':'')
 const filas=()=>db.query(consulta,[keyI,claveII,claveRemisiones])
 await db.query('SET TRANSACTION ISOLATION LEVEL '+(escribe?'SERIALIZABLE':'REPEATABLE READ'))
 await db.query(escribe?'START TRANSACTION READ WRITE':'START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY')
 try{
  const [t]=await db.query("SELECT ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='documentos'")
  ok(t?.motor==='InnoDB','Verificá el motor de documentos')
  const datos=await filas()
  ok(datos.every(r=>[keyI,claveII,claveRemisiones].includes(r.clave)),'Colisión de claves')
  const raw=JSON.parse(datos.find(x=>x.clave===keyI)?.contenido??'null')
  ok(typeof raw==='string'&&sha(raw)===firmaI,'Cambió el texto del I')
  comprobarI(raw)
  const activa=estado(datos)
  console.log('OK · Libro I intacto · 16 conexiones contrastadas en 15 párrafos del I')
  if(!escribe||activa===(modo==='--aplicar')){
   await db.rollback()
   return activa
  }
  respaldo(config)
  const op=activa?await db.query('DELETE FROM documentos WHERE clave=? AND BINARY contenido=BINARY ?',[claveII,payload]):
   await db.query('INSERT INTO documentos (clave, contenido) VALUES (?, ?)',[claveII,payload])
  ok(op.affectedRows===1,'No se modificó exactamente una fila')
  const fin=await filas()
  ok(estado(fin)===!activa&&fin.find(x=>x.clave===keyI)?.contenido===datos.find(x=>x.clave===keyI).contenido,'Error al releer la edición')
  await db.commit()
  return !activa
 }catch(e){await db.rollback();throw e}
}
async function http(config){
 const get=(ruta)=>fetch('http://127.0.0.1:'+config.port+ruta,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(90000)})
 const idx=await (await get('/api/biblioteca')).json()
 const l=idx.libros.find(v=>v.id==='II')
 ok(l?.estado==='parcial'&&l.revision===revII&&l.capitulos===1&&l.parrafos===4,'Índice HTTP distinto')
 const uri='/api/biblioteca/EN/2?revision='
 const r=await get(uri+revII)
 ok(r.ok&&r.headers.get('X-Texto-SHA256')===revII&&sha(await r.text())===revII,'El texto servido difiere de la edición')
 ok((await get(uri+'obsoleta')).status===409,'Falta el 409 del II')
 const v=await (await get('/api/consulta/EN')).json()
 ok(v.revisiones?.I===revI&&v.revisiones.II===revII&&v.vinculos.length===0,'Revisiones del grafo incompatibles')
 console.log('OK · edición parcial II.1, revisión independiente, 409 y consulta conjunta · M3.1a VERIFICADA')
}
async function main(){
 const modo=process.argv[2]
 ok(resolve('m31a')===dir&&process.argv.length===3&&['--pruebas','--check','--aplicar','--app','--revertir'].includes(modo),'Desde la raíz usá --pruebas, --check, --aplicar, --app o --revertir')
 pruebas()
 if(modo==='--pruebas')return
 const {config}=await import('../src/config.js')
 function previo(mod,flag){
  const r=spawnSync(process.execPath,[mod+'/migracion.mjs',flag],{stdio:'inherit'})
  ok(r.status===0,'Falló '+mod+' '+flag+'. Revisá la salida anterior.')
 }
 if(modo!=='--revertir')previo('m30',modo==='--check'?'--check':'--app')
 const {getPool,closePool}=await import('../src/utils/db.js')
 let conn,activa
 try{
  conn=await getPool().getConnection()
  activa=await transaccion(conn,modo,config)
 }finally{try{conn?.release()}finally{await closePool()}}
 console.log('M3.1a ·',activa?'II parcial · 1 capítulo · 4 párrafos · 2 notas en el documento · '+revII:'II solo índice',modo)
 if(modo==='--app'){
  ok(activa,'Aplicá primero M3.1a')
  await http(config)
  previo('m28c','--app')
  console.log('M3.1a VERIFICADA · M2.8c, M2.9 y M3.0 compatibles')
 }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{
 console.error('M3.1a DETENIDA ·',e.sql||e.errno||e.sqlState?'MariaDB · '+(e.code||'revisar conexión'):String(e.message).slice(0,290))
 process.exitCode=1
})
