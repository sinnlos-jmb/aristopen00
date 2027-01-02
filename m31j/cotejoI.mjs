import {claveCierre,huellaCierre,consultasCierre} from './archivos/public/js/lab/cierreII.js'
import {claveFichas,huellaFichas,consultasFichas} from './archivos/public/js/lab/fichasII.js'
import {claveConexiones,huellaConexiones,consultasConexiones,tramoI} from './archivos/public/js/lab/conexionesII.js'
import {claveManifestaciones,huellaManifestaciones,validarManifestaciones,consultasManifestaciones} from './archivos/public/js/lab/manifestacionesII.js'
import {readFile} from 'node:fs/promises'
import {resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {exigir,ed,libro,estructura,sha} from '../m31c/lectura.mjs'
import * as lector from '../public/js/reader/text.js'
import {leerConsulta} from '../src/services/consultaEN.js'
import {validarRemisiones} from '../public/js/lab/entreLibros.js'
import {validarDestinos} from './archivos/public/js/lab/lecturasII.js'
import {proyectar,ejemplosEN} from './archivos/public/js/lab/entreLibros.js'
import {runGraphQuery} from '../public/js/lab/graphQuery.js'
import {edicion,cierre,cotejoJ,fichas,cotejoI2,conexiones,cotejoH,manifestaciones,lex,arg,lecturas,verificarI,cotejoG,cotejoF,cotejoLex} from './pruebas.mjs'
import {inventario} from '../m31c/inventario.mjs'
import {capitulo} from '../m31c/lectura.mjs'
const mod=p=>import(pathToFileURL(resolve(p)).href)
const revisionI='eab88185217e75bb40670f654e3fd3a1396dec5968561a2b743172ad3aedbeba'
const revision='c9a727609adc103c07fa9a864a6e7fc2774504c1a567e1720e3419735543690f'
export function guardia(conn){
 const permitidas=['SET TRANSACTION ISOLATION LEVEL REPEATABLE READ','START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY']
 return {query(sql,...args){
  exigir(permitidas.includes(sql)||/^\s*SELECT\b/i.test(sql),'Operación ajena al diagnóstico')
  return conn.query(sql,...args)
 },rollback:()=>conn.rollback(),release:()=>conn.release()}
}
async function tomar(){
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
  const {cierreII,...baseE}=d.revisiones
  exigir(d.revisiones.I===revisionI&&sha(baseE)===revision&&sha(d.estructuraII)===sha(estructura)&&d.revisiones.II===sha(libro),'Se requiere la edición verificada en M3.1i.2')
  exigir(filas.evidencias.length===86&&filas.vinculos.length===87&&usos.manifestaciones.length===77&&usos.relaciones_contextuales.length===42,'Cambió el inventario SQL de M1')
  return {d,x,bundle,n,p,usos}
 }finally{await db.closePool()}
}
export async function cargar(real){
 const {config}=await mod('src/config.js')
 const {d,x,bundle,n,p,usos}=await tomar()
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
  exigir(g.revision===revisionI&&g.nodes.size===3198&&g.edges.size===9191&&!g.issues.length,'Grafo I distinto de M3.1i.2')
  return {S,g,cat:x.m1.catalogo,r:d.revisiones,d,texto:x.textRaw}
 }finally{globalThis.fetch=orig;if(marca===undefined)delete globalThis.__verificarNotas51;else globalThis.__verificarNotas51=marca}
}

try{
 const {S,g,cat,r,d,texto}=await cargar(false)
 verificarI(g)
 exigir(cat.familias_relacion&&Object.keys(cat.familias_relacion).length===28,'Revisá los tipos de M1')
 validarManifestaciones(manifestaciones,arg,lex,lecturas,{...r,manifestacionesII:huellaManifestaciones},cat.familias_relacion)
 console.log('OK · tipos y familias de II.1 cotejados con M1')
 const v=inventario(S,g,cat,capitulo())
 exigir(!v.avisos.length&&v.firma==='fa1f4b83d78c98d608551b979d81f6f079e0fa75b50dfd70a28bb7444b4a7cbe','Inventario distinto de M3.1c')
 validarDestinos(lecturas,g.nodes,g.edges)
 const books=[{...lector.parseBook(texto),revision:r.textoI},{...libro,revision:r.II}]
 const lib={books,mapa:lector.mapaLectura(books)}
 const revisiones={...r,cierreII:huellaCierre}
 const sim=proyectar(g,lib,{...d,revisiones,revision:sha(revisiones),notasII:edicion.notas,cierreII:cierre})
 cotejoJ(sim);cotejoI2(sim);cotejoH(sim);cotejoG(sim);cotejoF(sim)
 exigir(cotejoLex(sim)===65&&sim.nodes.size===3638&&sim.edges.size===11262,'Inventario de la proyección conjunta')
 const filas=ejemplosEN.map(q=>runGraphQuery(q.query,sim).total)
 exigir(filas.join('/')==='2/4/183/4/6/109/0/0','Revisá los ejemplos conjuntos · '+filas.join('/'))
 console.log('OK · simulación de solo lectura sobre la base local · 3638 nodos · 11262 aristas · evidencias 87 + 22')
 console.log('OK · destinos verificados en I · 34 conceptos estáticos, 14 sentidos utilizados, contrastes y 21 entradas funcionales')
}catch(e){console.error('M3.1j · cotejo de I ·',e.sql||e.sqlState||e.errno?'revisar MariaDB':String(e.message).slice(0,320));process.exitCode=1}
