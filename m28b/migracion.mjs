// M2.8b. El único cambio persistente es la instalación de archivos.
import {readFileSync,writeFileSync,existsSync,mkdirSync,renameSync,unlinkSync,lstatSync} from 'node:fs'
import {homedir} from 'node:os'
import {resolve,dirname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash,randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {pruebas,peticion} from './pruebas.mjs'
import * as reader from './archivos/public/js/reader/text.js'

const root=resolve('.'),dir=dirname(fileURLToPath(import.meta.url))
const src=p=>import(pathToFileURL(resolve(root,p)).href)
const sha=v=>createHash('sha256').update(v).digest('hex')
const lf=v=>v.replace(/\r\n/g,'\n')
const digest=v=>v===null?null:sha(lf(v))
const ok=(t,m)=>{if(!t)throw Error(m)}
const respaldo=resolve(homedir(),'.agora','respaldos','m28b-'+sha(root).slice(0,20))
const firmaI='b098735249a883c431a17dd357a0bc1d57450397a56d08d50013d32c4acd89d7'
const revisionI='eab88185217e75bb40670f654e3fd3a1396dec5968561a2b743172ad3aedbeba'
function leer(p){
  if(!existsSync(p))return null
  ok(lstatSync(p).isFile(),'No es archivo regular '+p)
  return readFileSync(p,'utf8')
}
function archivos(){
  const pares=Object.entries(JSON.parse(leer(resolve(dir,'archivos.json'))))
  ok(pares.length===11,'Falta parte del paquete')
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
  console.log(revertir?'M2.8b REVERTIDA':'M2.8b APLICADA',cambios.length,'archivos')
}

async function diagnostico(){
  const pool=await src('src/utils/db.js')
  const {snapshotEnConexion,TEXTO_KEY}=await src('src/labo/snapshot.js')
  let db,abierta=false
  try{
    db=await pool.getPool().getConnection()
    await db.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ')
    await db.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY')
    abierta=true
    const x=await snapshotEnConexion(db)
    const revision=sha(JSON.stringify(x))
    ok(revision===revisionI&&sha(x.textRaw)===firmaI,'Cambió la revisión del I respecto de M2.8a. Revisar antes de instalar.')
    ok(x.m1?.baseEditada===sha(JSON.stringify({...x,m1:undefined})),'Base M1 incompatible')
    const get=peticion(db,TEXTO_KEY)
    const req=url=>url==='/api/texto/EN_libro1_v8.txt'?get('/api/biblioteca/EN/1'):get(url)
    const subs=x.tags.unidades.flatMap(u=>u.subunidades)
    const S={repo:{libroTagueado:()=>x.tags.mapa?.libro_tagueado||'I'},SUB:Object.fromEntries(subs.map(s=>[s.id,s]))}
    const lib=await reader.loadLibrary(S,req)
    comprobar(lib)
    console.log('OK · revisión I',revision,'· M1 intacta')
    return {S,indice:lib.indice}
  }finally{
    try{if(abierta)await db.rollback()}finally{try{db?.release()}finally{await pool.closePool()}}
  }
}
function comprobar(lib){
  const I=lib.books[0],p=Object.values(lib.passages)
  ok(I.revision===firmaI&&I.chapters.length===13&&I.chapters.flatMap(c=>c.paragraphs).length===52,'Cobertura I')
  ok(!lib.avisoII,lib.avisoII)
  ok(p.length===175&&!lib.issues.length&&p.every(s=>s.book==='I'&&['es','gr'].every(l=>reader.passageText(I,s,l).trim())),'Revisar anclas bilingües')
  for(let i=1;i<=52;i++){
    const r=lib.mapa.get('EN:1:p'+i)
    ok(r&&r===lib.mapa.get('parrafo:'+i)&&r===lib.mapa.get('#/parrafo/'+i),'Alias del §'+i)
  }
  const dos=lib.indice.find(b=>b.libro===2)
  ok(dos&&(['indice','parcial'].includes(dos.estado)),'Índice del II')
  ok(!!reader.resolveCitation(lib,'EN:2:p1')===(dos.estado==='parcial'),'Identidad del II')
  console.log('OK · Libro I · 13 capítulos · 52 párrafos · 175 recortes · 0 avisos · II',dos.estado)
}
async function verificarApp(config,lista,datos){
  const get=async ruta=>{
    const r=await fetch('http://127.0.0.1:'+config.port+ruta,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(60000)})
    ok(r.ok,'HTTP '+r.status+' en '+ruta)
    return r
  }
  for(const f of lista)if(f.nombre.startsWith('public/')){
    const r=await get(f.nombre.slice(6))
    ok(digest(await r.text())===f.despues,'Otra versión servida de '+f.nombre)
  }
  const real=await src('public/js/reader/text.js')
  const lib=await real.loadLibrary(datos.S,get)
  comprobar(lib)
  ok(JSON.stringify(datos.indice)===JSON.stringify(lib.indice),'El índice servido difiere de MariaDB')
  const raw=Buffer.from(await (await get('/api/biblioteca/EN/1?revision='+firmaI)).arrayBuffer())
  ok(sha(raw)===firmaI,'El texto de la nueva ruta difiere')
  const lectura=await (await get('/api/labo/lectura')).json()
  ok(lectura.revision===revisionI&&lectura.sha256_texto===firmaI,'El servidor no refleja M2.8a')
  const notas=await (await get('/api/labo/notas-laterales')).json()
  ok(notas.estudio51?.preguntas.length===14&&notas.usos.filter(u=>u.destino==='parrafo:51').length===4,'Notas §51')
  const {renderChapter}=await src('public/js/reader/render.js')
  const p=real.resolveCitation(lib,'parrafo:51')
  const html=renderChapter(lib.books[0].chapters.find(c=>c.number===p.chapter),p)
  ok((html.match(/<mark /g)||[]).length===2,'Resaltado del §51')
  console.log('OK · HTTP, lector, alias, resaltado y notas del §51. M2.8b VERIFICADA')
}
async function main(){
  const modo=process.argv[2]
  ok(process.argv.length===3&&['--pruebas','--check','--aplicar','--revertir','--app'].includes(modo),'Usá --pruebas, --check, --aplicar, --revertir o --app')
  ok(resolve('m28b')===dir,'Ejecutá desde la raíz de aristopen')
  const lista=archivos()
  const activos=lista.filter(f=>f.activo).length
  console.log('M2.8b ·',activos,'de',lista.length,'archivos instalados')
  if(modo==='--revertir')return instalar(lista,true)
  await pruebas()
  if(modo==='--pruebas')return
  const {config}=await src('src/config.js')
  ok(resolve(config.publicDir)===resolve('public'),'PUBLIC_DIR apunta a otra instalación')
  ok(activos===0||activos===lista.length||modo==='--aplicar','Instalación incompleta. Con el servidor detenido repetí --aplicar o --revertir.')
  if(modo==='--app')ok(activos===lista.length,'Aplicá primero M2.8b')
  const datos=await diagnostico()
  if(modo==='--check')console.log(activos?'M2.8b activa · solo lectura':'M2.8b lista para instalar · solo lectura')
  if(modo==='--aplicar')instalar(lista,false)
  if(modo==='--app')await verificarApp(config,lista,datos)
}
main().catch(e=>{
  console.error('M2.8b DETENIDA ·',e.sql||e.sqlState||e.errno?'MariaDB · '+(e.code||'revisar conexión'):String(e.message).slice(0,320))
  process.exitCode=1
})
