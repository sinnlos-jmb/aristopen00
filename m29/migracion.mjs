// M2.9. El único cambio persistente es la instalación de archivos.
import {readFileSync,writeFileSync,existsSync,mkdirSync,renameSync,unlinkSync,lstatSync} from 'node:fs'
import {homedir} from 'node:os'
import {resolve,dirname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash,randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {pruebas} from './pruebas.mjs'
import * as lector from '../public/js/reader/text.js'
import {preparar,numeros} from './archivos/public/js/lab/puenteLibros.js'
const root=resolve('.'),dir=dirname(fileURLToPath(import.meta.url))
const src=p=>import(pathToFileURL(resolve(root,p)).href)
const sha=v=>createHash('sha256').update(v).digest('hex')
const lf=v=>v.replace(/\r\n/g,'\n')
const digest=v=>v===null?null:sha(lf(v))
const ok=(t,m)=>{if(!t)throw Error(m)}
const respaldo=resolve(homedir(),'.agora','respaldos','m29-'+sha(root).slice(0,20))
const firmaI='b098735249a883c431a17dd357a0bc1d57450397a56d08d50013d32c4acd89d7'
const revisionI='eab88185217e75bb40670f654e3fd3a1396dec5968561a2b743172ad3aedbeba'
function leer(p){
  if(!existsSync(p))return null
  ok(lstatSync(p).isFile(),'No es archivo regular '+p)
  return readFileSync(p,'utf8')
}
function archivos(){
  const pares=Object.entries(JSON.parse(leer(resolve(dir,'archivos.json'))))
  ok(pares.length===5,'Falta parte del paquete')
  return pares.map(([nombre,[antes,despues]])=>{
    ok(/^(public|src)\/[\w.\/-]+$/.test(nombre)&&!nombre.includes('..'),'Ruta inválida')
    const ruta=resolve(root,nombre),original=leer(ruta),final=leer(resolve(dir,'archivos',nombre))
    ok(digest(final)===despues,'Paquete incompleto '+nombre)
    const firma=digest(original)
    ok(firma===antes||firma===despues,'Cambios locales o versión incompatible en '+nombre)
    if(nombre.endsWith('.js')){
      const t=spawnSync(process.execPath,['--check','--input-type=module'],{input:final,encoding:'utf8'})
      ok(t.status===0,'Sintaxis de '+nombre+' '+t.stderr)
    }
    return {nombre,ruta,original,final,antes,despues,activo:firma===despues,copia:resolve(respaldo,nombre)}
  })
}
function cambiar(ruta,previo,nuevo){
  ok(leer(ruta)===previo,'Cambió mientras se verificaba '+ruta)
  if(nuevo===null){unlinkSync(ruta);return}
  if(previo===null)mkdirSync(dirname(ruta),{recursive:true})
  const aux=ruta+'.'+randomUUID()+'.tmp'
  try{
    writeFileSync(aux,nuevo,{flag:'wx',flush:true})
    ok(leer(aux)===nuevo,'Fallo al preparar '+ruta)
    renameSync(aux,ruta)
  }finally{if(existsSync(aux))unlinkSync(aux)}
}
function instalar(lista,revertir){
  const cambios=lista.filter(f=>f.activo===revertir)
  if(!cambios.length){console.log('Sin cambios. Estado ya alcanzado.');return}
  for(const f of cambios){
    if(!revertir&&f.antes!==null){
      mkdirSync(dirname(f.copia),{recursive:true,mode:0o700})
      if(!existsSync(f.copia))writeFileSync(f.copia,f.original,{mode:0o600,flag:'wx',flush:true})
      ok(leer(f.copia)===f.original,'Copia privada distinta '+f.nombre)
    }
    f.nuevo=revertir?(f.antes===null?null:leer(f.copia)):
      (f.original?.includes('\r\n')?lf(f.final).replaceAll('\n','\r\n'):f.final)
    ok(digest(f.nuevo)===(revertir?f.antes:f.despues),'Falta respaldo válido '+f.nombre)
  }
  const hechos=[]
  try{
    for(const f of cambios){
      cambiar(f.ruta,f.original,f.nuevo)
      hechos.push(f)
      ok(leer(f.ruta)===f.nuevo,'Error al verificar '+f.nombre)
    }
  }catch(e){
    for(const f of hechos.reverse())try{cambiar(f.ruta,f.nuevo,f.original)}catch{console.error('Revisar respaldo de '+f.nombre)}
    throw e
  }
  console.log('Respaldo privado',respaldo)
  console.log(revertir?'M2.9 REVERTIDA':'M2.9 APLICADA',cambios.length,'archivos')
}

function cotejar(lib){
 const filas=preparar(lib,lector.normalizeWithOffsets)
 for(const f of filas.values()){
  const pasaje=lector.resolveCitation(lib,{obra:'EN',libro:1,ref:f.ref,revision:f.revision})
  ok(pasaje?.book==='I'&&pasaje.chapter===f.cap&&['es','gr'].every(l=>pasaje[l]?.[0]?.paragraph===f.n),'Destino incorrecto '+f.ref)
 }
 return sha(JSON.stringify([...filas.values()].map(f=>[f.ref,f.cap,f.p.es,f.p.gr,f.fragmento])))
}

async function diagnostico(){
 const pool=await src('src/utils/db.js')
 const {snapshotEnConexion}=await src('src/labo/snapshot.js')
 const {leer:leerNotas}=await src('src/labo/notas-m27b.mjs')
 let db,activa=false
 try{
  db=await pool.getPool().getConnection()
  await db.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ')
  await db.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY')
  activa=true
  const solo={query(q,...args){
   ok(/^\s*SELECT\b/i.test(q),'Se esperaba SELECT')
   return db.query(q,...args)
  }}
  const x=await snapshotEnConexion(solo)
  ok(sha(JSON.stringify(x))===revisionI&&sha(x.textRaw)===firmaI,'Cambió la edición del I respecto de M2.8c')
  ok(x.m1?.baseEditada===sha(JSON.stringify({...x,m1:undefined}))&&x.m1.texto===firmaI,'Revisá la base M1')
  const notas=await leerNotas(solo)
  const preguntas=x.m1.catalogo.estudio_51?.preguntas
  ok(notas?.revision&&preguntas?.length===14&&new Set(preguntas.map(q=>q.id)).size===14,'Revisá el estudio del §51')
  const books=[{...lector.parseBook(x.textRaw),revision:firmaI}]
  ok(books[0].chapters.length===13&&books[0].chapters.flatMap(c=>c.paragraphs).length===52,'Cobertura del I')
  const huella=cotejar({books,mapa:lector.mapaLectura(books)})
  console.log('OK · edición del I y M1 intactas · diez anclas griegas y diez párrafos bilingües · 14 preguntas del §51')
  console.log('Huella de los pasajes',huella)
  return {huella,notas:notas.revision,ids:preguntas.map(q=>q.id)}
 }finally{
  try{if(activa)await db.rollback()}finally{try{db?.release()}finally{await pool.closePool()}}
 }
}
async function servidor(config,lista,datos){
 const base='http://127.0.0.1:'+config.port
 const original=globalThis.fetch,marca=globalThis.__verificarNotas51
 const signal=AbortSignal.timeout(120000)
 const get=async(path,opts={})=>{
  const url=new URL(path,base)
  ok(url.origin===base&&(!opts.method||opts.method==='GET'),'Solo GET local')
  return original(url,{cache:'no-store',redirect:'error',signal:opts.signal||signal})
 }
 const json=async path=>{
  const r=await get(path);ok(r.ok,'HTTP '+r.status+' en '+path);return r.json()
 }
 try{
  globalThis.fetch=get
  globalThis.__verificarNotas51=true
  for(const f of lista){
   const r=await get(f.nombre.slice(6))
   ok(r.ok&&digest(await r.text())===f.despues,'Versión servida distinta · '+f.nombre)
  }
  const {buildStore}=await src('public/js/store.js')
  const {loadFreeGraph}=await src('public/js/views/labFreePlaygroundView.js')
  const {cargarConjunta,referencias}=await src('public/js/lab/consultaConjunta.js')
  const {createLabPuenteView}=await src('public/js/views/labPuenteView.js')
  ok(typeof createLabPuenteView==='function','Falta la vista')
  const b=await json('/api/contenido'),S=buildStore(b.tags,b)
  const historico=await loadFreeGraph(S,signal)
  const {graph,lib,verificar}=await cargarConjunta(historico,S,signal,get)
  ok(historico.revision===revisionI&&historico.nodes.size===3198&&historico.edges.size===9191&&!historico.issues.length,'Revisá el grafo histórico')
  ok(cotejar(lib)===datos.huella,'La lectura HTTP difiere de MariaDB')
  const notas=await json('/api/labo/notas-laterales')
  ok(graph.revisiones.notas===datos.notas&&notas.revision===datos.notas&&JSON.stringify(notas.estudio51?.preguntas.map(q=>q.id))===JSON.stringify(datos.ids),'Cambió el estudio del §51')
  const {runGraphQuery}=await src('public/js/lab/graphQuery.js')
  const {consultar}=await src('public/js/lab/puenteLibros.js')
  for(const n of [27,51])consultar(graph,n,runGraphQuery)
  console.log('OK · p04 en A y B · dos apoyos de prop.deseo.09')
  const cuenta=[]
  for(const n of numeros){
   const k='parrafo:'+n,ref='EN:1:p'+n
   ok(graph.nodes.get(k)?.props.ref===ref&&lib.mapa.get(k)?.ref===ref,'Grafo y lector difieren en '+ref)
   cuenta.push(n+'→'+referencias(graph,k).length)
  }
  await verificar()
  console.log('Referencias por párrafo ·',cuenta.join(' · '))
  console.log('OK · HTTP, lector, estudio del §51 y referencias de M2.8c · M2.9 VERIFICADA')
 }finally{
  globalThis.fetch=original
  if(marca===undefined)delete globalThis.__verificarNotas51
  else globalThis.__verificarNotas51=marca
 }
}
async function main(){
  const modo=process.argv[2]
  ok(process.argv.length===3&&['--pruebas','--check','--aplicar','--revertir','--app'].includes(modo),'Usá --pruebas, --check, --aplicar, --revertir o --app')
  ok(resolve('m29')===dir,'Ejecutá desde la raíz de aristopen')
  const lista=archivos()
  const activos=lista.filter(f=>f.activo).length
  console.log('M2.9 ·',activos,'de',lista.length,'archivos instalados')
  if(modo==='--revertir')return instalar(lista,true)
  pruebas()
  for(const ruta of ['public/js/lab/consultaConjunta.js','public/js/lab/entreLibros.js','src/services/consultaEN.js'])ok(existsSync(resolve(root,ruta)),'Requiere M2.8c · '+ruta)
  if(modo==='--pruebas')return
  const {config}=await src('src/config.js')
  ok(resolve(config.publicDir)===resolve('public'),'PUBLIC_DIR apunta a otra instalación')
  ok(activos===0||activos===lista.length||modo==='--aplicar','Instalación incompleta. Con el servidor detenido repetí --aplicar o --revertir.')
  if(modo==='--app')ok(activos===lista.length,'Aplicá primero M2.9')
  const datos=await diagnostico()
  if(modo==='--app')await servidor(config,lista,datos)
  if(modo==='--check')console.log(activos?'M2.9 activa · solo lectura':'M2.9 lista para instalar · solo lectura')
  if(modo==='--aplicar')instalar(lista,false)

}
main().catch(e=>{
  console.error('M2.9 DETENIDA ·',e.sql||e.sqlState||e.code?.startsWith('ER_')?'MariaDB · '+(e.code||'revisar conexión'):String(e.message).slice(0,320))
  process.exitCode=1
})
