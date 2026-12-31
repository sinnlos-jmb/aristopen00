// Ágora · inspección independiente de M3.1b. Sin DML, DDL, escrituras locales ni IA.
import {resolve,dirname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {construirModeloArquitectura} from '../public/js/lab/architectureModel.js'
import {addBookContext} from '../public/js/lab/bookContext.js'
import {bookInventory} from '../public/js/lab/firstQueries.js'
import {runGraphQuery} from '../public/js/lab/graphQuery.js'
const src=p=>import(pathToFileURL(resolve(p)).href)
const ok=(b,m)=>{if(!b)throw Error(m)}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const fila=(...args)=>console.log(...args)
const nombre='n1u1-propuestas-libro-i.json',arbol='arboles-lectura.json'
const prefijo={Macrounidad:'macro:',Unidad:'unidad:',Momento:'momento:',Subunidad:'subunidad:'}
const q="MATCH (s:Superunidad)-[:INCLUYE_LIBRO]->(l:Libro)-[:CONTIENE_MACROUNIDAD]->(m:Macrounidad)-[:CONTIENE_UNIDAD]->(u:Unidad)-[:CONTIENE_MOMENTO]->(a:Momento)-[:CONTIENE_SUBUNIDAD]->(b:Subunidad) WHERE l.id = 'EN.I' RETURN DISTINCT b.id"
const clases=Object.keys(prefijo)
const codigos=['I','II','III','IV','V','VI','VII','VIII','IX','X']
function gruposArbol(D){
 return Object.entries(D).filter(([,v])=>v.kind==='Superunidad').map(([k,v])=>({
  id:k.slice(6),titulo:v.title,libros:[...v.desc.matchAll(/^Libro ([IVX]+) ·/gm)].map(m=>m[1])
 }))
}
function proyectados(m){
 const g={revision:m.revision,nodes:new Map(),edges:new Map()}
 addBookContext(g,m,[])
 return g
}
function validar(m,D,grupos){
 const g=proyectados(m)
 const hijos=new Map()
 for(const a of g.edges.values()){
  const k=a.from==='libro:EN.I'?'super:S1':a.from
  if(!hijos.has(k))hijos.set(k,[])
  hijos.get(k).push(a.to)
 }
 for(const [k,lista] of hijos){
  const reales=D[k]?.links.filter(x=>D[x]?.kind===D[lista[0]]?.kind)
  ok(eq(lista,reales),'Árboles difiere en pertenencia u orden · '+k)
 }
 for(const tipo of clases){
  const a=[...g.nodes.values()].filter(n=>n.label===tipo).map(n=>n.key).sort()
  const b=Object.keys(D).filter(k=>D[k].kind===tipo).sort()
  ok(eq(a,b),'Árboles difiere en '+tipo)
 }
 const ss=gruposArbol(D)
 ok(ss.length===grupos.length,'Número de superunidades diferente')
 for(const x of ss){
  const rec=grupos.find(s=>s.id===x.id)
  ok(rec&&eq(rec.libros,x.libros),'Revisar libros en '+x.id)
  if(rec.titulo!==x.titulo)fila('AVISO · título distinto en',x.id)
 }
 ok(eq(grupos.flatMap(x=>x.libros).sort(),[...codigos].sort()),'Faltan o se repiten libros')
 for(const [k,n] of g.nodes)if(n.label==='Momento')ok(n.props.origen===D[k]?.tag,'Procedencia distinta · '+k)
 return g
}
function resumen(m,grupos){
 fila('Revisión',m.revision)
 for(const x of grupos)fila(x.id,x.libros.join('/'),'·',x.titulo)
 for(const a of m.macros){
  fila(a.id,a.titulo)
  for(const u of a.unidades){
   const ms=m.momentosPorUnidad.get(u.id)
   fila('  ',u.id,'·',ms.length,ms[0]?.origen==='registrado'?'registrados':'propuestos','·',u.subunidades.length,'recortes')
  }
 }
 const ms=[...m.momentosPorUnidad.values()].flat()
 for(const o of ['registrado','propuesto']){
  const a=ms.filter(v=>v.origen===o)
  fila(o,'·',a.length,'momentos ·',a.flatMap(v=>v.subIds).length,'recortes')
 }
 fila('Totales ·',m.macros.length,'macros ·',m.unidades.size,'unidades ·',ms.length,'momentos ·',m.subs.size,'subunidades')
}
function pruebas(){
 const get=n=>JSON.parse(readFileSync(resolve('public/lab',n),'utf8'))
 const t=get(arbol),D=t.data.D,p=get(nombre)
 const grupos=gruposArbol(D)
 const unidades=p.resumen_inventario.map(u=>{
  const ms=D['unidad:'+u.id].links.map(k=>({k,...D[k]}))
  const momentos=ms.filter(m=>m.tag==='registrado').map(m=>({id:m.k.split(':').at(-1),titulo:m.title,subs:m.links.map(k=>k.slice(10))}))
  const subunidades=ms.flatMap(m=>m.links.map(k=>({id:k.slice(10),titulo:D[k].title})))
  ok(momentos.length===u.n_momentos_registrados&&subunidades.length===u.n_subunidades,'Inventario · '+u.id)
  return {...u,articulacion:{momentos},subunidades}
 })
 const lectura={revision:t.revision,tags:{unidades}}
 const m=construirModeloArquitectura(lectura,p)
 const g=validar(m,D,grupos)
 for(const s of grupos){
  const from='super:'+s.id
  g.nodes.set(from,{label:'Superunidad',key:from,props:{id:s.id,titulo:s.titulo}})
  for(const n of s.libros){
   const to='libro:EN.'+n,key=from+'-'+to
   if(!g.nodes.has(to))g.nodes.set(to,{key:to,label:'Libro',props:{id:'EN.'+n}})
   g.edges.set(key,{key,from,to,type:'INCLUYE_LIBRO',props:{}})
  }
 }
 g.schema={labels:[...new Set([...g.nodes.values()].map(x=>x.label))],relations:[...new Set([...g.edges.values()].map(x=>x.type))]}
 ok(bookInventory(g).complete&&runGraphQuery(q,g).total===175,'Revisar recorrido Cypher desde el índice')
 const mala=structuredClone(p)
 mala.macrounidades_propuestas[0].unit_ids.push('ergon')
 let rechazo=false
 try{construirModeloArquitectura(lectura,mala)}catch{rechazo=true}
 ok(rechazo,'Duplicación no detectada')
 resumen(m,grupos)
 fila('OK · inventario histórico, pertenencia, orden y control de duplicados. Sin MariaDB.')
}
async function leer(){
 const pool=await src('src/utils/db.js')
 const {snapshotEnConexion}=await src('src/labo/snapshot.js')
 let c,abierta=false
 try{
  c=await pool.getPool().getConnection()
  await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ')
  await c.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY')
  abierta=true
  const solo={query(q,...args){ok(/^\s*SELECT\b/i.test(q),'Solo SELECT');return c.query(q,...args)}}
  const x=await snapshotEnConexion(solo)
  const unidades=await solo.query('SELECT id, orden FROM unidades ORDER BY orden')
  const subs=await solo.query('SELECT id, unidad_id, orden FROM subunidades ORDER BY unidad_id, orden')
  const docs=await solo.query("SELECT clave, contenido FROM documentos WHERE clave IN ('tags.mapa','biblioteca.EN.2.v1')")
  const mapa=JSON.parse(docs.find(d=>d.clave==='tags.mapa')?.contenido||'null')
  ok(mapa?.super_unidades&&eq(mapa.super_unidades,x.tags.mapa?.super_unidades),'Revisá tags.mapa')
  ok(eq(unidades.map(u=>u.id),x.tags.unidades.map(u=>u.id))&&subs.length===x.tags.unidades.flatMap(u=>u.subunidades).length,'Cobertura SQL')
  for(const u of x.tags.unidades){
   const rows=subs.filter(s=>s.unidad_id===u.id)
   ok(eq(rows.map(s=>s.id),u.subunidades.map(s=>s.id)),'Orden SQL · '+u.id)
   if(new Set(rows.map(s=>s.orden)).size!==rows.length)fila('AVISO · orden repetido en',u.id)
  }
  const ii=JSON.parse(docs.find(d=>d.clave==='biblioteca.EN.2.v1')?.contenido||'null')
  fila('SQL · Libro II',ii?.estado??'solo índice','· párrafos',ii?.parrafos?.length??0)
  return x
 }finally{try{if(abierta)await c.rollback()}finally{try{c?.release()}finally{await pool.closePool()}}}
}
async function app(config,bundle,m,esperado,grupos){
 const js=p=>src('public/js/'+p+'.js')
 const base='http://127.0.0.1:'+config.port
 const f=globalThis.fetch,previo=globalThis.__verificarNotas51
 const signal=AbortSignal.timeout(120000)
 const get=(ruta,opts={})=>{
  const u=new URL(ruta,base)
  ok(u.origin===base&&(!opts.method||opts.method==='GET'),'Solo GET local')
  return f(u,{...opts,signal:opts.signal||signal,cache:'no-store',redirect:'error'})
 }
 try{
  globalThis.fetch=get;globalThis.__verificarNotas51=true
  const {buildStore}=await js('store'),{loadFreeGraph}=await js('views/labFreePlaygroundView')
  const {prepareTreeData}=await js('lab/argumentTreeData'),{cargarConjunta}=await js('lab/consultaConjunta')
  const r=await get('/api/contenido');ok(r.ok,'HTTP '+r.status)
  const b=await r.json(),S=buildStore(b.tags,b)
  ok(eq(b.tags.unidades.map(x=>x.id),bundle.unidades.map(x=>x.id))&&eq(b.tags.mapa.super_unidades,bundle.mapa.super_unidades),'API y SQL difieren. Revisá la instalación o repetí tras recargar.')
  const g=await loadFreeGraph(S,signal)
  ok(g.revision===m.revision,'Servidor en otra revisión')
  const {graph:j,lib,verificar}=await cargarConjunta(g,S,signal,get)
  const T=prepareTreeData(g,await (await get('/lab/'+arbol)).json())
  validar(m,T.data.D,grupos)
  for(const [modo,G] of [['I',g],['I–II',j]]){
   const inv=bookInventory(G)
   ok(inv.complete&&grupos.every(s=>inv.groups.some(t=>s.id===t.id&&eq(s.libros,t.books))),'Superunidades del grafo '+modo)
   const tripla=a=>JSON.stringify([a.from,a.type,a.to])
   const aristas=new Set([...G.edges.values()].map(tripla))
   for(const a of esperado.edges.values())ok(aristas.has(tripla(a)),'Falta en '+modo+' · '+a.from+' → '+a.to)
   for(const [k,n] of esperado.nodes)ok(G.nodes.get(k)?.label===n.label,'Tipo incorrecto · '+k)
   const tramos=[...G.edges.values()].filter(e=>e.type==='EN_PARRAFO'&&G.nodes.get(e.from)?.label==='Subunidad')
   ok([...m.subs.keys()].every(k=>tramos.some(e=>e.from==='subunidad:'+k&&G.nodes.get(e.to)?.label==='Parrafo')),'Recorte sin párrafo')
   
   const total=runGraphQuery(q,G).total
   ok(total===m.subs.size,'Cobertura Cypher · '+total)
   fila('Grafo',modo,'·',G.nodes.size,'nodos ·',G.edges.size,'aristas ·',total,'subunidades alcanzables ·',tramos.length,'enlaces al texto')
  }
  const ii=lib.books.find(x=>x.id==='II')
  fila('Consulta II ·',ii?.chapters.flatMap(c=>c.paragraphs).length||0,'párrafos ·',[...j.edges.values()].filter(e=>e.type==='CONTIENE_MACROUNIDAD'&&e.from==='libro:EN.II').length,'macros')
  await verificar()
  fila('OK · API, Árboles, grafo histórico y consulta conjunta')
 }finally{globalThis.fetch=f;globalThis.__verificarNotas51=previo}
}
async function main(){
 ok(resolve('revision-unidades')===dirname(fileURLToPath(import.meta.url)),'Ejecutá desde la raíz')
 const modo=process.argv[2]
 ok(process.argv.length===3&&['--pruebas','--check','--app'].includes(modo),'Usá --pruebas, --check o --app')
 if(modo==='--pruebas')return pruebas()
 const {config}=await src('src/config.js')
 const {crearServicioCorpus}=await src('src/labo/corpus-service.js')
 const {recursoM1}=await src('src/labo/edicion-m1.js')
 const {buildStore}=await src('public/js/store.js')
 const x=await leer(),hash=createHash('sha256').update(JSON.stringify(x)).digest('hex')
 const d=await crearServicioCorpus({leer:async()=>x}).obtener()
 ok(hash===d.sourceHash,'Revisión de lectura distinta')
 const p=await recursoM1(nombre,d,config.publicDir),t=await recursoM1(arbol,d,config.publicDir)
 const m=construirModeloArquitectura({...d.lectura,revision:hash},p)
 const grupos=x.tags.mapa.super_unidades.map(s=>({id:s.id,titulo:s.titulo,libros:s.libros.map(l=>l.n)}))
 const g=validar(m,t.data.D,grupos)
 resumen(m,grupos)
 const S=buildStore(x.tags),sin=[...m.subs.keys()].filter(k=>!S.MOM[k])
 fila('S.MOM ·',Object.keys(S.MOM).length,'recortes con momento registrado ·',sin.length,'sin entrada en el índice básico')
 const mapa=[...m.subs.values()].flatMap(s=>Array.isArray(s.mapa)?s.mapa:[])
 fila('Mapa ·',mapa.length,'remisiones ·',mapa.filter(v=>String(v.a).startsWith('super:')).length,'a superunidades')
 fila('OK · SQL, arquitectura y árbol M1 · sin escrituras')
 if(modo==='--app')await app(config,x.tags,m,g,grupos)
}
main().catch(e=>{console.error('REVISIÓN DETENIDA ·',e.sql||e.sqlState||e.errno?'MariaDB · '+(e.code||'revisar conexión'):String(e.message).slice(0,280));process.exitCode=1})
