import {claveCierre,huellaCierre,consultasCierre} from './archivos/public/js/lab/cierreII.js'
import {claveFichas,huellaFichas,consultasFichas} from './archivos/public/js/lab/fichasII.js'
import {claveConexiones,huellaConexiones,consultasConexiones,tramoI} from './archivos/public/js/lab/conexionesII.js'
import {claveManifestaciones,huellaManifestaciones,validarManifestaciones,consultasManifestaciones} from './archivos/public/js/lab/manifestacionesII.js'
import {claveLecturas,huellaLecturas} from './archivos/public/js/lab/lecturasII.js'
import {claveLexico,huellaLexico} from './archivos/public/js/lab/lexicoII.js'
import {claveArgumentos,huellaArgumentos} from './archivos/public/js/lab/argumentosII.js'
// M3.1j. Cierre de II.1 sobre M3.1i.2.
import {readFileSync,writeFileSync,existsSync,mkdirSync,renameSync,unlinkSync,lstatSync} from 'node:fs'
import {homedir} from 'node:os'
import {resolve,dirname,sep} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash,randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {a,fichas,cotejoJ,edicion,pruebas,payload,conexiones,cotejoI2,cotejo,verificarI,cotejoLex,cotejoF,cotejoG,cotejoH,manifestaciones,lex,arg,lecturas} from './pruebas.mjs'
import {arbolConLibros,claveEstructura,ejemplosII} from './archivos/public/js/lab/estructuraII.js'
import * as lector from '../public/js/reader/text.js'
import {runGraphQuery} from '../public/js/lab/graphQuery.js'
import {validarRemisiones,ejemplosEN} from './archivos/public/js/lab/entreLibros.js'
import {leerConsulta} from './archivos/src/services/consultaEN.js'

const root=resolve('.'),dir=dirname(fileURLToPath(import.meta.url))
const src=p=>import(pathToFileURL(resolve(root,p)).href)
const sha=v=>createHash('sha256').update(v).digest('hex')
const lf=v=>v.replace(/\r\n/g,'\n')
const digest=v=>v===null?null:sha(lf(v))
const ok=(t,m)=>{if(!t)throw Error(m)}
const respaldo=resolve(homedir(),'.agora','respaldos','m31j-'+sha(root).slice(0,20))
const firmaI='b098735249a883c431a17dd357a0bc1d57450397a56d08d50013d32c4acd89d7'
const revisionI='eab88185217e75bb40670f654e3fd3a1396dec5968561a2b743172ad3aedbeba'
function leer(p){
  if(!existsSync(p))return null
  ok(lstatSync(p).isFile(),'No es archivo regular '+p)
  return readFileSync(p,'utf8')
}
export function archivos(){
  for(const path of ['public/js/lab/estructuraII.js','public/js/lab/consultaConjunta.js']){
    const esperada=JSON.parse(leer(resolve(root,'m31b/archivos.json')))[path][1]
    ok(digest(leer(resolve(root,path)))===esperada,'Falta M3.1b o hay cambios en '+path)
  }
  ok(digest(leer(resolve(dir,'archivos/public/js/lab/estructuraII.js')))==='4ffa55ca49686885492d5dd337cef33ff2f9f8ede67eda4eed500a45d616a710','Copia de estructura incompatible')
  const d=JSON.parse(leer(resolve('m31d/archivos.json')))
  for(const k of ['public/js/lab/argumentosII.js'])
    ok(digest(leer(resolve(k)))===d[k][1],'Revisá M3.1d · '+k)
  ok(digest(leer(resolve(dir,'archivos/public/js/lab/argumentosII.js')))===d['public/js/lab/argumentosII.js'][1],'Argumentos incompatibles')
  for(const ruta of ['public/js/lab/lexicoII.js','m31j/archivos/public/js/lab/lexicoII.js'])
    ok(digest(leer(resolve(ruta)))==='633b17ae45007667a551a876b3ecfe21be475917e29ca7aef64bf1886f733338','Módulo léxico incompatible')
  for(const path of ['public/js/lab/lecturasII.js','public/js/lab/manifestacionesII.js']){
   const hash=JSON.parse(leer(resolve(root,'m31g/archivos.json')))[path][1]
   for(const src of [root,resolve(dir,'archivos')])ok(digest(leer(resolve(src,path)))===hash,'Falta M3.1i.2 o cambió '+path)
 }
 for(const k of ['public/js/lab/conexionesII.js','m31j/archivos/public/js/lab/conexionesII.js'])ok(digest(leer(resolve(k)))==='610e532ffdfd5da16da13433f964862187b30131c2192b18d443c589f6e5692a','Falta M3.1i.2 o cambió '+k)
 for(const k of ['public/js/lab/fichasII.js','m31j/archivos/public/js/lab/fichasII.js'])ok(digest(leer(resolve(k)))==='92f046359b2f15d475fbfd24afe5cb88f22ff0d1c99c060503f69448652fa304','Revisá M3.1i.2 · '+k)
 const pares=Object.entries(JSON.parse(leer(resolve(dir,'archivos.json'))))
  ok(digest(leer(resolve(dir,'archivos.json')))==='c3006d7793feeb5077c87bd26993f5709d95fba8548895ea330704a26b52f5c5'&&pares.length===12,'Falta parte del paquete')
  const paresNuevos=k=>/\/(cierreII|notasII)\.js$/.test(k)
  pares.sort(([x],[y])=>Number(paresNuevos(y))-Number(paresNuevos(x)))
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
  if(revertir)cambios.reverse()
  if(!cambios.length){console.log('Sin cambios. Estado ya alcanzado.');return []}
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
  return hechos
}

const claveII='biblioteca.EN.2.v1'
const claveRemisiones='biblioteca.EN.vinculos.v1'
const filaII=JSON.stringify(edicion)
function comprobar(filas){
 const base=filas.filter(x=>x.clave===claveII),est=filas.filter(x=>x.clave===claveEstructura)
 ok(base.length===1&&base[0].contenido===filaII,'M3.1a ausente o modificada. Se conserva tu edición.')
 ok(est.length===1&&est[0].contenido===JSON.stringify(a),'Se requiere la estructura de M3.1b intacta.')
 const args=filas.filter(x=>x.clave===claveArgumentos)
 ok(args.length===1&&args[0].contenido===JSON.stringify(arg),'Se requieren los argumentos de M3.1d intactos')
 const ll=filas.filter(x=>x.clave===claveLexico)
 ok(ll.length===1&&ll[0].contenido===JSON.stringify(lex),'Se requiere el léxico de M3.1e.2 intacto')
 const lec=filas.filter(x=>x.clave===claveLecturas)
 ok(lec.length===1&&lec[0].contenido===JSON.stringify(lecturas),'Se requiere M3.1f intacta')
 const man=filas.filter(x=>x.clave===claveManifestaciones)
 ok(man.length===1&&man[0].contenido===JSON.stringify(manifestaciones),'Se requiere M3.1i.2 intacta')
 const ant=filas.filter(x=>x.clave===claveConexiones)
 ok(ant.length===1&&ant[0].contenido===JSON.stringify(conexiones),'Falta M3.1i.2 o cambiaron las conexiones')
 const fi=filas.filter(x=>x.clave===claveFichas)
 ok(fi.length===1&&fi[0].contenido===JSON.stringify(fichas),'Falta M3.1i.2 o cambiaron las fichas')
 const sem=filas.filter(x=>x.clave===claveCierre)
 ok(sem.length<=1&&(!sem.length||sem[0].contenido===payload),'Ya hay otro documento de cierre o un borrador. Se conservan.')
 ok(filas.length===8+sem.length,'Remisiones preexistentes o colisión de claves.')
 return !!sem.length
}
function respaldarSQL(config){
 const {host,port,database}=config.db
 const ruta=resolve(respaldo,'alta-'+sha(JSON.stringify([host,port,database])).slice(0,20)+'.json')
 const str=JSON.stringify({clave:claveCierre,antes:null,despues:JSON.parse(payload),revisionII:a.revisionTexto})
 mkdirSync(respaldo,{recursive:true,mode:0o700})
 if(!existsSync(ruta))writeFileSync(ruta,str,{mode:0o600,flag:'wx',flush:true})
 ok(leer(ruta)===str,'El registro del alta difiere del esperado')
}
export async function transaccion(db,modo,config,lista){
 ok(['--check','--aplicar','--revertir'].includes(modo),'Modo SQL desconocido')
 const borrar=modo==='--revertir',escribe=borrar||modo==='--aplicar'
 const consulta='SELECT clave, contenido FROM documentos WHERE clave IN (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'+(escribe?' FOR UPDATE':'')
 const estado=async()=>comprobar(await db.query(consulta,[claveII,claveEstructura,claveRemisiones,claveArgumentos,claveLexico,claveLecturas,claveManifestaciones,claveConexiones,claveFichas,claveCierre]))
 await db.query('SET TRANSACTION ISOLATION LEVEL '+(escribe?'SERIALIZABLE':'REPEATABLE READ'))
 await db.query(escribe?'START TRANSACTION READ WRITE':'START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY')
 let hechos=[]
 try{
  const [t]=await db.query("SELECT ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='documentos'")
  ok(t?.motor==='InnoDB','Se requiere InnoDB para documentos')
  const activa=await estado()
  if(!escribe){await db.rollback();return activa}
  if(activa===borrar){
   respaldarSQL(config)
   const op=borrar?await db.query('DELETE FROM documentos WHERE clave=? AND BINARY contenido=BINARY ?',[claveCierre,payload]):
    await db.query('INSERT INTO documentos (clave, contenido) VALUES (?, ?)',[claveCierre,payload])
   ok(op.affectedRows===1&&await estado()===!borrar,'No se pudo releer el cambio en MariaDB')
  }
  hechos=instalar(lista,borrar)
  ok(archivos().every(f=>f.activo===!borrar),'Verificación final de archivos')
  await db.commit()
  return !borrar
 }catch(e){
  try{await db.rollback()}catch{console.error('Comprobá el estado de la transacción antes de reintentar.')}
  for(const f of hechos.reverse())try{cambiar(f.ruta,f.nuevo,f.original)}catch{console.error('Revisar respaldo de '+f.nombre)}
  throw e
 }
}
async function estadoSQL(config,modo,lista){
 const pool=await src('src/utils/db.js')
 let db
 try{
  db=await pool.getPool().getConnection()
  return await transaccion(db,modo,config,lista)
 }finally{try{db?.release()}finally{await pool.closePool()}}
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
  const {cierreII,...anterior}=r
  ok(sha(JSON.stringify(anterior))==='c9a727609adc103c07fa9a864a6e7fc2774504c1a567e1720e3419735543690f','La consulta base ya no coincide con M3.1i.2')
  ok(r.argumentosII===huellaArgumentos&&JSON.stringify(datos.argumentosII)===JSON.stringify(arg),'Cambió el documento de argumentos')
  ok(r.lexicoII===huellaLexico&&JSON.stringify(datos.lexicoII)===JSON.stringify(lex),'Cambió el léxico')
  ok(r.lecturasII===huellaLecturas&&JSON.stringify(datos.lecturasII)===JSON.stringify(lecturas),'Cambiaron las lecturas')
  ok(r.manifestacionesII===huellaManifestaciones&&JSON.stringify(datos.manifestacionesII)===JSON.stringify(manifestaciones),'Cambiaron las manifestaciones')
  ok(r.conexionesII===huellaConexiones&&JSON.stringify(datos.conexionesII)===JSON.stringify(conexiones),'Cambiaron las conexiones')
  ok(r.fichasII===huellaFichas&&JSON.stringify(datos.fichasII)===JSON.stringify(fichas),'Cambiaron las fichas')
  if(cierreII)ok(cierreII===huellaCierre&&JSON.stringify(datos.cierreII)===payload&&JSON.stringify(datos.notasII)===JSON.stringify(edicion.notas),'Cambió el cierre editorial')
  ok(r.I===revisionI&&r.textoI===firmaI,'La edición del I cambió. Revisar antes de instalar.')
  ok(r.mapa==='ad0030f1a21ff1fa111668d760f77f03fca1a48bb2b4649380b54200c40944a7','Cambió el mapa SQL de M2.8a')
  ok(datos.usos.length===87&&new Set(datos.usos.map(u=>u.id)).size===86,'Cambió la cobertura de evidencias')
  ok(n.estudio51?.preguntas.length===14&&n.notas.length===15&&n.usos.length===48,'Revisá las notas y §51')
  console.log('OK · revisión I',r.I,'· 86 evidencias · 87 usos · M1 intacta')
  console.log('II',r.II||'solo índice','· vínculos',r.vinculos,'\nConsulta conjunta',datos.revision)
  console.log('Árbol funcional ·',x.funcional.categorias.length,'raíces ·',x.funcional.aristas.length,'aristas de la fuente')
  return {datos,x,bundle,n,p,libros}
 }finally{await pool.closePool()}
}

async function verificar(config,lista,{datos,x,bundle,n,p,libros}){
 const base='http://127.0.0.1:'+config.port
 const original=globalThis.fetch,marca=globalThis.__verificarNotas51
 const signal=AbortSignal.timeout(120000)
 const get=async(ruta,opts={})=>{
  const u=new URL(ruta,base)
  ok(u.origin===base&&(!opts.method||opts.method==='GET'),'Solo lectura local')
  return original(u,{...opts,redirect:'error',cache:'no-store',signal:opts.signal||signal})
 }
 const js=file=>src('public/js/'+file)
 try{
  globalThis.fetch=get
  globalThis.__verificarNotas51=true
  {
   for(const f of lista)if(f.nombre.startsWith('public/')){
    const r=await get(f.nombre.slice(6))
    ok(r.ok&&digest(await r.text())===f.despues,'Otra versión servida de '+f.nombre)
   }
   const api=await get('/api/consulta/EN')
   ok(api.ok&&api.headers.get('cache-control')?.includes('no-store'),'Reiniciá el servidor. HTTP '+api.status+' en /api/consulta/EN')
   ok(JSON.stringify(await api.json())===JSON.stringify(datos),'Servidor y MariaDB difieren. Reiniciá node server.js y repetí --app.')
   const {indiceNotasII}=await js('lab/notasII.js')
   const {filtrar}=await js('lab/notasLaterales.js')
   const indice=await indiceNotasII(n,libros.find(x=>x.id==='II'),get)
   ok(indice.notas.length===17&&n.notas.length===15&&indice.usos.length===50&&n.usos.length===48,'Índice de notas')
   for(const [i,palabra] of ['βουλημα','εξις'].entries())ok(filtrar(indice,'',palabra).some(z=>z.id===edicion.notas[i].id),'Búsqueda de '+palabra)
   console.log('OK · índice de lectura · 15 notas de I y 2 de II · búsqueda sin diacríticos')
   ok((await get('/api/consulta/EN?revision=obsoleta')).status===409,'Falta 409 de revisión')
  }
  ok((await get('/api/consulta/EN?revision=c9a727609adc103c07fa9a864a6e7fc2774504c1a567e1720e3419735543690f')).status===409,'La API debe rechazar la revisión anterior')
  const {buildStore}=await js('store.js')
  const {loadFreeGraph}=await js('views/labFreePlaygroundView.js')
  const b=await (await get('/api/contenido')).json(),store=buildStore(b.tags,b)
  const g=await loadFreeGraph(store,signal)
  ok(g.revision===revisionI&&g.textHash===firmaI&&g.nodes.size===3198&&g.edges.size===9191&&!g.issues.length,'Cambió el grafo histórico de M2.8a')
  let graph,lib
  {
   const {cargarConjunta}=await js('lab/consultaConjunta.js')
   ;({graph,lib}=await cargarConjunta(g,store,signal))
  }
  ok(graph.revision===datos.revision&&!lib.issues.length&&Object.keys(lib.passages).length===200,'Revisá la edición conjunta y los recortes')
  for(let i=1;i<=52;i++){
   const k='parrafo:'+i,ref='EN:1:p'+i
   ok(graph.nodes.get(k)?.props.ref===ref&&lib.mapa.get('#/parrafo/'+i)?.ref===ref,'Alias del §'+i)
  }
  const resultados=ejemplosEN.map(e=>runGraphQuery(e.query,graph))
  const filas=resultados.map(r=>r.total)
  ok(filas[0]===libros.length&&filas[1]===lib.mapa.refs.size-52&&filas[3]===datos.rutas.reduce((a,p)=>a+p.paradas.length,0),'Cobertura de libros o paseos')
  ok(graph.counts.get('Parrafo')===lib.mapa.refs.size&&graph.counts.get('FAQ')>=31,'Revisá párrafos y FAQ')
  if(!datos.revisiones.II)ok(!filas[6],'Contraste sin texto del II')
  const html=leer(resolve('public','Manual-editorial-Agora.html'))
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
  cotejo(graph,lib)
  verificarI(g)
  const nuevos=cotejoLex(graph)
  console.log('Léxico II.1 ·',74-nuevos,'lemas compartidos con I ·',nuevos,'altas · 138 ocurrencias · 10 sintagmas')
  ok(graph.counts.get('Ocurrencia')===525&&graph.counts.get('Sintagma')===181,'Inventario léxico')
  cotejoF(graph);cotejoG(graph);cotejoH(graph);cotejoI2(graph);cotejoJ(graph)
  ok(graph.nodes.size===3638&&nuevos===65&&graph.edges.size===11262,'Conteos inesperados en el grafo conjunto')
  ok(graph.counts.get('Subunidad')===200&&graph.counts.get('Momento')===72&&graph.counts.get('Unidad')===14&&graph.counts.get('Macrounidad')===5,'Cobertura de la arquitectura')
  ok(filas.join('/')==='2/4/183/4/6/109/0/0','Revisá los ocho ejemplos conjuntos (87 + 22 evidencias)')
  if(existsSync(resolve('m31c/inventario.mjs'))){
   const {inventario}=await src('m31c/inventario.mjs'),{capitulo}=await src('m31c/lectura.mjs')
   const v=inventario(store,g,x.m1.catalogo,capitulo())
   ok(v.avisos.length===0&&v.firma==='fa1f4b83d78c98d608551b979d81f6f079e0fa75b50dfd70a28bb7444b4a7cbe','Cambió el inventario de M3.1c')
   console.log('OK · inventario histórico de M3.1c',v.firma)
  }
  const t=arbolConLibros(tree,graph).data
  ok(graph.cierreII.ejes.every(e=>Array.isArray(t.sections[e.titulo])),'Revisá los ejes transversales del I')
  ok(t.sections.Fichas.length===18&&graph.fichasII.fichas.filter(f=>f.uso!=='nueva').every(f=>t.sections.Fichas.includes(f.key)),'Revisá el índice histórico de fichas')
  ok(t.moments.length===72&&t.D['super:S2'].links.join('/')==='libro:EN.II/libro:EN.III/libro:EN.IV/libro:EN.V'&&t.D['libro:EN.I'].links.length===4,'Árboles')
  ok(t.P[1].es===g.nodes.get('parrafo:1').props.es&&t.P['EN:2:p1'].es===edicion.parrafos[0].es,'Colisión del §1')
  const identidad=[...g.edges.values()].filter(e=>e.type==='COMPARTE_ID')
  ok(store.FE?.length&&Object.keys(store.FN||{}).length&&identidad.length&&identidad.every(e=>graph.edges.has(e.key)),'Árbol funcional o enlace con estático ausente')
  console.log('Árboles ·',Object.keys(store.N).length,'entradas estáticas ·',Object.keys(store.FN).length,'funcionales ·',identidad.length,'COMPARTE_ID ·',Object.keys(store.NODE_UNIT||{}).length,'anclas de navegación calculadas')
  console.log('OK · S2 → II → II.1–4 → II.1 → 6 momentos → 25 recortes · 200 recortes conjuntos')
  for(const h of n.estudio51.preguntas)ok(tree.data.D['horizonte:'+h.id]?.kind==='Interrogante','Falta la pregunta '+h.id)
  console.log('OK · I histórico 3198 / 9191 · §51 · p04 A y B · manual 2/5/3/3/14/4/4 en ambos ámbitos')
  console.log('Conjunta ·',graph.nodes.size,'nodos ·',graph.edges.size,'aristas · filas de ocho ejemplos',filas.join('/'))
  {
   const {prepareFreeQuestion}=await js('lab/freeDialogue.js')
   const q2=runGraphQuery(ejemplosII[3].query,graph)
   const pedido=prepareFreeQuestion(graph,{...q2,baseNodes:new Set(q2.nodes.map(t=>t.key)),baseEdges:new Set()},'Disposiciones',['etica'])
   ok(pedido.context.includes('EN:2:p4')&&!pedido.prompt.includes('EN I · EN.2.'),'Atribución de los recortes en el diálogo')
   const q=resultados[0],view={...q,baseNodes:new Set(q.nodes.map(n=>n.key)),baseEdges:new Set()}
   const {context}=prepareFreeQuestion(graph,view,'Comprobación local',[])
   for(const node of q.nodes)ok(context.includes(node.props.ref),'Falta referencia en el contexto')
   ok((await get('/api/consulta/EN?revision='+datos.revision)).ok,'La edición cambió durante la verificación')
   const uri='/api/biblioteca/EN/2?revision='
   const r=await get(uri+a.revisionTexto)
   ok(r.ok&&r.headers.get('X-Texto-SHA256')===a.revisionTexto&&sha(await r.text())===a.revisionTexto&&(await get(uri+'obsoleta')).status===409,'Revisión HTTP de II.1')
   console.log('OK · HTTP, 409, lector y contexto sin llamar a la IA')
  }
 }finally{
  globalThis.fetch=original
  if(marca===undefined)delete globalThis.__verificarNotas51
  else globalThis.__verificarNotas51=marca
 }
}
function previo(modo,mod){
 const p=spawnSync(process.execPath,[mod+'/migracion.mjs',modo],{stdio:'inherit'})
 ok(p.status===0,'Revisá '+mod+' '+modo)
}
async function main(){
 const modo=process.argv[2]
 ok(process.argv.length===3&&['--pruebas','--check','--aplicar','--revertir','--app'].includes(modo)&&resolve('m31j')===dir,'Desde la raíz usá --pruebas, --check, --aplicar, --app o --revertir')
 const lista=archivos(),n=lista.filter(f=>f.activo).length
 console.log('M3.1j ·',n,'de',lista.length,'archivos instalados')
 const log=console.log
 const filasPrueba=new Set()
 try{
  console.log=(...args)=>filasPrueba.add(args.join(' '))
  await pruebas(n===lista.length)
 }finally{console.log=log}
 if(modo==='--pruebas'){
  console.log('Pruebas de II.1 · datos de ensayo para I, servidor y MariaDB')
  for(const t of filasPrueba)console.log(t)
 }else console.log('OK · simulación de notas, preguntas, ejes, fichas, colisiones y 409')
 if(modo==='--pruebas')return
 const {config}=await src('src/config.js')
 ok(resolve(config.publicDir)===resolve('public'),'PUBLIC_DIR apunta a otra instalación')
 if(modo==='--revertir'){
  await estadoSQL(config,modo,lista)
  console.log('M3.1j REVERTIDA · II.1 conserva las fichas de M3.1i.2. Reiniciá el servidor.')
  return
 }
 previo('--check','m31a')
 const activa=await estadoSQL(config,'--check',lista)
 if(n>0&&n<lista.length)throw Error('Instalación parcial. Con el servidor detenido usá --revertir antes de reintentar.')
 console.log('SQL · II.1 · 4 párrafos ·',activa?'cierre registrado':'cierre pendiente')
 if(modo!=='--aplicar')ok(n===(activa?lista.length:0),'Cambio incompleto. Con el servidor detenido repetí --aplicar o --revertir.')
 if(modo==='--app')ok(activa,'Aplicá M3.1j y reiniciá el servidor.')
 if(!n||n===lista.length){
  const p=spawnSync(process.execPath,['m31j/cotejoI.mjs'],{stdio:'inherit'})
  ok(p.status===0,'Revisá el inventario anterior antes de instalar')
 }
 const datos=await diagnostico()
 ok(datos.datos.revisiones.II===a.revisionTexto&&datos.datos.estructuraII&&!!datos.datos.cierreII===activa,'Cambió la edición del II')
 if(modo==='--app'){
  await verificar(config,lista,datos)
  previo('--app','m30')
  console.log('M3.1j VERIFICADA · Libro I intacto, II.1 · cierre editorial, notas y ejes · sin IA')
 }else if(modo==='--aplicar'){
  await estadoSQL(config,modo,lista)
  console.log('M3.1j APLICADA · 2 notas integradas · 12 preguntas · 3 ejes. Reiniciá el servidor.')
 }else console.log(activa?'M3.1j activa · solo lectura':'M3.1j lista para instalar · solo lectura')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{
 console.error('M3.1j DETENIDA ·',e.sql||e.sqlState||e.errno?'MariaDB · '+(e.code||'verificar conexión'):String(e.message).slice(0,320))
 process.exitCode=1
})
