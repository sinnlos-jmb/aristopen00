import {readFile} from 'node:fs/promises'
import {resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {exigir,ed,libro,estructura,sha} from '../m31c/lectura.mjs'
import * as lector from '../public/js/reader/text.js'
import {leerConsulta} from '../src/services/consultaEN.js'
import {validarRemisiones,proyectar} from '../public/js/lab/entreLibros.js'
import {cargarConjunta} from '../public/js/lab/consultaConjunta.js'
const mod=p=>import(pathToFileURL(resolve(p)).href)
const revisionI='eab88185217e75bb40670f654e3fd3a1396dec5968561a2b743172ad3aedbeba'
const revision='73d5a38abc729151ded590b92a1837c0b1bb2e094ca271f01971ba2aa2032649'
export function guardia(conn){
 const permitidas=['SET TRANSACTION ISOLATION LEVEL REPEATABLE READ','START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY']
 return {query(sql,...args){
  exigir(permitidas.includes(sql)||/^\s*SELECT\b/i.test(sql),'Operación ajena al diagnóstico')
  return conn.query(sql,...args)
 },rollback:()=>conn.rollback(),release:()=>conn.release()}
}
export async function tomar(){
 const db=await mod('src/utils/db.js')
 const {snapshotEnConexion}=await mod('src/labo/snapshot.js')
 const {buildBundle}=await mod('src/services/contenido.service.js')
 const ev=await mod('src/repositories/evidencias.repository.mjs')
 const ma=await mod('src/repositories/manifestaciones.repository.mjs')
 const notas=await mod('src/labo/notas-m27b.mjs'),paseos=await mod('src/labo/paseos-m27.mjs')
 const {EDUCATION_PILOT}=await mod('public/js/bot/educationPilotData.js')
 const {claveII}=await mod('src/services/biblioteca.js')
 let x,bundle,n,p,usos,filas
 try{
  const d=await leerConsulta({getConnection:async()=>guardia(await db.getPool().getConnection())},{
   lector,claveII,validarRemisiones,
   async leerTablas(c){filas=await ev.leerTablas(c);return filas},
   async snapshotEnConexion(c){
    x=await snapshotEnConexion(c,async conn=>bundle=await buildBundle(conn))
    usos=await ma.leerTablas(c)
    const [doc]=await c.query('SELECT contenido FROM documentos WHERE clave=?',[claveII])
    exigir(doc?.contenido===JSON.stringify(ed),'M3.1a difiere, incluidas las notas')
    return x
   },
   async notas(c){
    p=await paseos.leer(c)
    n=notas.documento(await notas.leer(c),await notas.contexto(c,EDUCATION_PILOT,async()=>p))
    return n
   },paseos:async()=>p
  })
  const baseE=d.revisiones
  exigir(d.revisiones.I===revisionI&&d.revision===revision&&sha(baseE)===revision&&sha(d.estructuraII)===sha(estructura)&&d.revisiones.II===sha(libro),'Se requiere la edición verificada en M3.1h')
  exigir(filas.evidencias.length===86&&filas.vinculos.length===87&&usos.manifestaciones.length===77&&usos.relaciones_contextuales.length===42,'Cambió el inventario SQL de M1')
  return {d,x,bundle,n,p,usos}
 }finally{await db.closePool()}
}
export async function cargar(real,datos){
 const {config}=await mod('src/config.js')
 const {d,x,bundle,n,p}=datos
 const dir=resolve(config.publicDir),base='http://127.0.0.1:'+config.port
 exigir(dir===resolve('public'),'PUBLIC_DIR apunta a otro proyecto')
 const cache=new Map([['/api/contenido',bundle],['/api/labo/notas-laterales',n],['/api/labo/paseos',p]])
 if(!real){
  const {crearServicioCorpus}=await mod('src/labo/corpus-service.js')
  const {recursos,recursoM1}=await mod('src/labo/edicion-m1.js')
  const c=await crearServicioCorpus({leer:async()=>x}).obtener()
  exigir(c.sourceHash===revisionI,'Discrepancia de M1')
  cache.set('/api/labo/lectura',{revision:revisionI,...c.lectura,sha256_texto:d.revisiones.textoI})
  for(const k of recursos)cache.set('/lab/'+k,await recursoM1(k,c,dir))
 }
 const signal=AbortSignal.timeout(120000),orig=globalThis.fetch,marca=globalThis.__verificarNotas51
 const get=async(ruta,opts={})=>{
  const u=new URL(ruta,base)
  exigir(u.origin===base&&(!opts.method||opts.method==='GET'),'Solo GET local')
  if(real)return orig(u,{method:'GET',cache:'no-store',redirect:'error',signal:opts.signal||signal})
  if(cache.has(u.pathname))return Response.json(cache.get(u.pathname))
  if(u.pathname==='/api/texto/EN_libro1_v8.txt')return new Response(x.textRaw)
  const f=resolve(dir,'.'+decodeURIComponent(u.pathname))
  exigir(f.startsWith(dir+sep)&&!u.pathname.startsWith('/api/'),'Recurso fuera del inventario')
  return new Response(await readFile(f))
 }
 try{
  globalThis.fetch=get;globalThis.__verificarNotas51=true
  const {buildStore}=await mod('public/js/store.js')
  const {loadFreeGraph}=await mod('public/js/views/labFreePlaygroundView.js')
  const S=buildStore(bundle.tags,bundle)
  const g=await loadFreeGraph(S,signal)
  exigir(g.revision===revisionI&&g.nodes.size===3198&&g.edges.size===9191&&!g.issues.length,'Grafo I distinto de M3.1h')
  let j
  if(real){
   const api=await get('/api/consulta/EN')
   exigir(api.ok&&sha(await api.json())===sha(d),'Consulta HTTP distinta de MariaDB. Revisá la versión del servidor.')
   const b=await (await get('/api/contenido')).json()
   for(const k of ['funcional','estatico','tags'])exigir(sha(b[k])===sha(bundle[k]),'Diferencia en '+k)
   const {graph,verificar}=await cargarConjunta(g,S,signal,get)
   j=graph
   exigir((await get('/api/consulta/EN?revision=obsoleta')).status===409,'Falta el rechazo 409')
   await verificar()
  }else{
   const books=[{...lector.parseBook(x.textRaw),revision:d.revisiones.textoI},{...libro,revision:d.revisiones.II}]
   j=proyectar(g,{books,mapa:lector.mapaLectura(books)},d)
  }
  exigir(j.revision===revision&&j.nodes.size===3622&&j.edges.size===11085&&!j.issues?.length,'Revisar el grafo conjunto de M3.1h')
  return {g,j}
 }finally{globalThis.fetch=orig;if(marca===undefined)delete globalThis.__verificarNotas51;else globalThis.__verificarNotas51=marca}
}
