// M2.8c. El único cambio persistente es la instalación de archivos.
import {readFileSync,writeFileSync,existsSync,mkdirSync,renameSync,unlinkSync,lstatSync} from 'node:fs'
import {homedir} from 'node:os'
import {resolve,dirname,sep} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash,randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {pruebas} from './pruebas.mjs'
import * as lector from '../public/js/reader/text.js'
import {runGraphQuery} from '../public/js/lab/graphQuery.js'
import {proyectar,validarRemisiones,ejemplosEN} from './archivos/public/js/lab/entreLibros.js'
import {leerConsulta} from './archivos/src/services/consultaEN.js'

const root=resolve('.'),dir=dirname(fileURLToPath(import.meta.url))
const src=p=>import(pathToFileURL(resolve(root,p)).href)
const sha=v=>createHash('sha256').update(v).digest('hex')
const lf=v=>v.replace(/\r\n/g,'\n')
const digest=v=>v===null?null:sha(lf(v))
const ok=(t,m)=>{if(!t)throw Error(m)}
const respaldo=resolve(homedir(),'.agora','respaldos','m28c-'+sha(root).slice(0,20))
const firmaI='b098735249a883c431a17dd357a0bc1d57450397a56d08d50013d32c4acd89d7'
const revisionI='eab88185217e75bb40670f654e3fd3a1396dec5968561a2b743172ad3aedbeba'
function leer(p){
  if(!existsSync(p))return null
  ok(lstatSync(p).isFile(),'No es archivo regular '+p)
  return readFileSync(p,'utf8')
}
function archivos(){
  const pares=Object.entries(JSON.parse(leer(resolve(dir,'archivos.json'))))
  ok(pares.length===9,'Falta parte del paquete')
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
  console.log(revertir?'M2.8c REVERTIDA':'M2.8c APLICADA',cambios.length,'archivos')
}

async function diagnostico(){
 const pool=await src('src/utils/db.js')
 const {snapshotEnConexion}=await src('src/labo/snapshot.js')
 const {buildBundle}=await src('src/services/contenido.service.js')
 const {leerTablas}=await src('src/repositories/evidencias.repository.mjs')
 const notas=await src('src/labo/notas-m27b.mjs'),paseos=await src('src/labo/paseos-m27.mjs')
 const {claveII}=await src('src/services/biblioteca.js')
 const {EDUCATION_PILOT}=await src('public/js/bot/educationPilotData.js')
 let x,bundle,n,p,libros
 try{
  const datos=await leerConsulta(pool.getPool(),{
   async snapshotEnConexion(db){
    x=await snapshotEnConexion(db,async c=>bundle=await buildBundle(c))
    const I={...lector.parseBook(x.textRaw),revision:sha(x.textRaw)}
    libros=[I]
    const [row]=await db.query('SELECT contenido FROM documentos WHERE clave=?',[claveII])
    if(row){
     const doc=JSON.parse(row.contenido)
     if(doc.estado==='publicado'){
      const II=lector.edicionII(doc)
      libros.push({...II,revision:sha(JSON.stringify(II))})
     }
    }
    return x
   },
   leerTablas,lector,validarRemisiones,claveII,
   async notas(db){
    p=await paseos.leer(db)
    n=notas.documento(await notas.leer(db),await notas.contexto(db,EDUCATION_PILOT,async()=>p))
    return n
   },
   paseos:async()=>p
  })
  const r=datos.revisiones
  ok(r.I===revisionI&&r.textoI===firmaI,'La edición del I cambió. Revisar antes de instalar.')
  ok(r.mapa==='ad0030f1a21ff1fa111668d760f77f03fca1a48bb2b4649380b54200c40944a7','Cambió el mapa SQL de M2.8a')
  ok(datos.usos.length===87&&new Set(datos.usos.map(u=>u.id)).size===86,'Cambió la cobertura de evidencias')
  ok(n.estudio51?.preguntas.length===14&&n.notas.length===15&&n.usos.length===48,'Revisá las notas y §51')
  console.log('OK · revisión I',r.I,'· 86 evidencias · 87 usos · M1 intacta')
  console.log('II',r.II||'solo índice','· vínculos',r.vinculos,'\nConsulta conjunta',datos.revision)
  return {datos,x,bundle,n,p,libros}
 }finally{await pool.closePool()}
}

// Igual que en M2.8a, el verificador usa el cargador de producción. Antes de
// instalar, resuelve las peticiones a partir de la misma instantánea de MariaDB.
async function verificar(config,lista,{datos,x,bundle,n,p,libros},real){
 const {crearServicioCorpus}=await src('src/labo/corpus-service.js')
 const {recursos,recursoM1}=await src('src/labo/edicion-m1.js')
 const d=await crearServicioCorpus({leer:async()=>x}).obtener()
 ok(d.sourceHash===revisionI&&d.baseM1===x.m1.baseEditada,'Revisión del servicio')
 const dir=resolve(config.publicDir),base='http://127.0.0.1:'+config.port
 const cache=new Map([
  ['/api/contenido',bundle],['/api/labo/lectura',{revision:revisionI,...d.lectura,sha256_texto:firmaI}],
  ['/api/labo/notas-laterales',n],['/api/labo/paseos',p]
 ])
 for(const nombre of recursos)cache.set('/lab/'+nombre,await recursoM1(nombre,d,dir))
 const original=globalThis.fetch,marca=globalThis.__verificarNotas51
 const signal=AbortSignal.timeout(120000)
 const get=async(ruta,opts={})=>{
  const u=new URL(ruta,base)
  ok(u.origin===base&&(!opts.method||opts.method==='GET'),'Solo lectura local')
  if(real)return original(u,{redirect:'error',cache:'no-store',signal:opts.signal||signal})
  if(cache.has(u.pathname))return Response.json(cache.get(u.pathname))
  if(u.pathname==='/api/texto/EN_libro1_v8.txt')return new Response(x.textRaw)
  const f=resolve(dir,'.'+u.pathname)
  ok(f.startsWith(dir+sep)&&!u.pathname.startsWith('/api/'),'Ruta inesperada '+u.pathname)
  return new Response(readFileSync(f))
 }
 const js=file=>src('public/js/'+file)
 try{
  globalThis.fetch=get
  globalThis.__verificarNotas51=true
  if(real){
   for(const f of lista)if(f.nombre.startsWith('public/')){
    const r=await get(f.nombre.slice(6))
    ok(r.ok&&digest(await r.text())===f.despues,'Otra versión servida de '+f.nombre)
   }
   const api=await get('/api/consulta/EN')
   ok(api.ok&&api.headers.get('cache-control')?.includes('no-store'),'Reiniciá el servidor. HTTP '+api.status+' en /api/consulta/EN')
   ok(JSON.stringify(await api.json())===JSON.stringify(datos),'Servidor y MariaDB difieren')
   ok((await get('/api/consulta/EN?revision=obsoleta')).status===409,'Falta 409 de revisión')
  }
  const {buildStore}=await js('store.js')
  const {loadFreeGraph}=await js('views/labFreePlaygroundView.js')
  const b=await (await get('/api/contenido')).json(),store=buildStore(b.tags,b)
  const g=await loadFreeGraph(store,signal)
  ok(g.revision===revisionI&&g.textHash===firmaI&&g.nodes.size===3198&&g.edges.size===9191&&!g.issues.length,'Cambió el grafo histórico de M2.8a')
  let graph,lib
  if(real){
   const {cargarConjunta}=await js('lab/consultaConjunta.js')
   ;({graph,lib}=await cargarConjunta(g,store,signal))
  }else{
   lib=lector.buildLibrary(libros,store)
   lib.mapa=lector.mapaLectura(libros)
   graph=proyectar(g,lib,datos)
  }
  ok(graph.revision===datos.revision&&!lib.issues.length&&Object.keys(lib.passages).length===175,'Revisá la edición conjunta y los recortes')
  for(let i=1;i<=52;i++){
   const k='parrafo:'+i,ref='EN:1:p'+i
   ok(graph.nodes.get(k)?.props.ref===ref&&lib.mapa.get('#/parrafo/'+i)?.ref===ref,'Alias del §'+i)
  }
  const resultados=ejemplosEN.map(e=>runGraphQuery(e.query,graph))
  const filas=resultados.map(r=>r.total)
  ok(filas[0]===libros.length&&filas[1]===lib.mapa.refs.size-52&&filas[3]===datos.rutas.reduce((a,p)=>a+p.paradas.length,0),'Cobertura de libros o paseos')
  ok(graph.counts.get('Parrafo')===lib.mapa.refs.size&&graph.counts.get('FAQ')>=31,'Revisá párrafos y FAQ')
  if(!datos.revisiones.II)ok(!filas[6],'Contraste sin texto del II')
  const html=leer(resolve(dir,'Manual-editorial-Agora.html'))
  const queries=[...html.matchAll(/<div class="query" data-rows="(\d+)">[\s\S]*?<pre><code>([\s\S]+?)<\/code><\/pre>/g)]
  ok(queries.map(q=>q[1]).join(',')==='2,5,3,3,14,4,4','Manual incompatible')
  const originales=queries.map(([,num,q],i)=>{
   const antes=runGraphQuery(q,g),despues=runGraphQuery(q,graph)
   ok(antes.total===Number(num)&&despues.total===antes.total&&JSON.stringify(antes.rows)===JSON.stringify(despues.rows),'Cambió la consulta '+(i+1))
   return antes.rows
  })
  ok(sha(JSON.stringify(originales))==='b2bf12084516986517f779a2fd76d3ecd3e72d9e2097354b89cc6625e807aad0','Huella del manual distinta de M2.8a')
  const ab=runGraphQuery("MATCH (a:Articulacion)-[:CONTIENE_PROPOSICION]->(p:Proposicion) WHERE p.id = 'prop.ergon.p04' RETURN a.id",graph)
  for(const k of ['a','b'])ok(ab.rows.some(f=>f['a.id']==='art.ergon.lectura_'+k),'p04 · '+k)
  const {prepareTreeData}=await js('lab/argumentTreeData.js')
  const tree=prepareTreeData(g,await (await get('/lab/arboles-lectura.json')).json())
  for(const h of n.estudio51.preguntas)ok(tree.data.D['horizonte:'+h.id]?.kind==='Interrogante','Falta la pregunta '+h.id)
  console.log('OK · I histórico 3198 / 9191 · §51 · p04 A y B · manual 2/5/3/3/14/4/4 en ambos ámbitos')
  console.log('Conjunta ·',graph.nodes.size,'nodos ·',graph.edges.size,'aristas · filas de ocho ejemplos',filas.join('/'))
  if(real){
   const {prepareFreeQuestion}=await js('lab/freeDialogue.js')
   const q=resultados[0],view={...q,baseNodes:new Set(q.nodes.map(n=>n.key)),baseEdges:new Set()}
   const {context}=prepareFreeQuestion(graph,view,'Comprobación local',[])
   for(const node of q.nodes)ok(context.includes(node.props.ref),'Falta referencia en el contexto')
   ok((await get('/api/consulta/EN?revision='+datos.revision)).ok,'La edición cambió durante la verificación')
   console.log('OK · HTTP, 409, lector y contexto sin llamar a la IA. M2.8c VERIFICADA')
  }
 }finally{
  globalThis.fetch=original
  if(marca===undefined)delete globalThis.__verificarNotas51
  else globalThis.__verificarNotas51=marca
 }
}
async function main(){
  const modo=process.argv[2]
  ok(process.argv.length===3&&['--pruebas','--check','--aplicar','--revertir','--app'].includes(modo),'Usá --pruebas, --check, --aplicar, --revertir o --app')
  ok(resolve('m28c')===dir,'Ejecutá desde la raíz de aristopen')
  const lista=archivos()
  const activos=lista.filter(f=>f.activo).length
  console.log('M2.8c ·',activos,'de',lista.length,'archivos instalados')
  if(modo==='--revertir')return instalar(lista,true)
  await pruebas(activos===lista.length)
  if(modo==='--pruebas')return
  const {config}=await src('src/config.js')
  ok(resolve(config.publicDir)===resolve('public'),'PUBLIC_DIR apunta a otra instalación')
  ok(activos===0||activos===lista.length||modo==='--aplicar','Instalación incompleta. Con el servidor detenido repetí --aplicar o --revertir.')
  if(modo==='--app')ok(activos===lista.length,'Aplicá primero M2.8c')
  const datos=await diagnostico()
  await verificar(config,lista,datos,modo==='--app')
  if(modo==='--check')console.log(activos?'M2.8c activa · solo lectura':'M2.8c lista para instalar · solo lectura')
  if(modo==='--aplicar')instalar(lista,false)

}
main().catch(e=>{
  console.error('M2.8c DETENIDA ·',e.sql||e.sqlState||e.errno?'MariaDB · '+(e.code||'revisar conexión'):String(e.message).slice(0,320))
  process.exitCode=1
})
