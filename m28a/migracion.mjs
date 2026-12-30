// Ágora M2.8a | Diagnóstico de solo lectura. Ejecutar desde la raíz de aristopen.
// node m28a/migracion.mjs --pruebas   (sin MariaDB ni servidor)
// node m28a/migracion.mjs --check     (MariaDB, sin servidor)
// node m28a/migracion.mjs --app       (MariaDB y servidor local)
// No instala cambios. No hay --aplicar. Solo se informa por consola.
// La referencia del II es ficticia y vive exclusivamente en memoria.
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'

const sha = v => createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex')
const mod = path => import(pathToFileURL(resolve(path)).href)
const ok = (v,msg) => { if(!v) throw Error(msg) }
const log = (...xs) => console.log(...xs)
const ref = (libro,n) => {
  ok([libro,n].every(x=>Number.isSafeInteger(x)&&x>0),'Referencia inválida')
  return 'EN:'+libro+':p'+n
}

// Los alias solo se registran para destinos presentes del Libro I.
function mapa(ediciones){
  const indice=new Map(), alias=new Map(), revisiones=new Map()
  for(const {libro,book,revision} of ediciones){
    ok(revision&&!revisiones.has(libro),'Libro repetido o sin revisión')
    revisiones.set(libro,revision)
    for(const c of book.chapters)for(const p of c.paragraphs){
      const id=ref(libro,p.number)
      ok(p.book===book.id&&p.chapter===c.number&&!indice.has(id),'Párrafo incoherente o duplicado '+id)
      const uid='parrafo:'+(libro===1?p.number:id)
      indice.set(id,{id,uid,libro,revision,p})
      alias.set(uid,id)
      if(libro===1) alias.set('#/parrafo/'+p.number,id)
    }
  }
  function buscar(k,rev){
    const x=indice.get(alias.get(k)??k)
    ok(x,'Destino ausente o ambiguo '+k)
    ok(rev===undefined||rev===x.revision,'Revisión incompatible '+k)
    return x
  }
  function contexto(es){
    return [...new Set(es.map(e=>{
      ok(e.obra==='EN'&&e.revision,'Falta procedencia')
      return buscar(ref(e.libro,e.parrafo_local),e.revision).id
    }))].map(id=>{
      const {p,revision}=buscar(id)
      return {id,revision,es:p.es,gr:p.gr}
    })
  }
  const conjunta=vinculos=>sha([[...revisiones].sort(([a],[b])=>a-b),vinculos])
  return {indice,buscar,contexto,conjunta}
}
const ficha='ficha:piloto.educacion-ciudad.deseo'
const puente="MATCH (f:Ficha)-[r:REMITE_A]->(e:Evidencia)-[:ANCLADA_EN]->(p:Parrafo) WHERE f.id = '"+ficha+"' AND p.libro = 2 RETURN f.id, r.rol, e.id, p.ref"
function consultas(html){
  const lista=[...html.matchAll(/<div class="query" data-rows="(\d+)">[\s\S]*?<pre><code>([\s\S]+?)<\/code><\/pre>/g)]
  ok(lista.map(x=>x[1]).join(',')==='2,5,3,3,14,4,4','Revisar versión del manual M2.7c')
  return lista.map(([,n,q])=>({n:Number(n),q}))
}

function pruebas(lector,cy,manual){
  const {parseBook,buildLibrary,passageText}=lector
  const {compileGraphQuery,runGraphQuery:run}=cy
  const crear=(libro,id,marca)=>{
    const raw='1\n────\n{"parrafo_nro":1}\nInicio '+marca+' fin\nα '+(libro===1?'β':'γ')+' δ'
    const book=parseBook(raw,{id,title:'Prueba'})
    const sub={id:'s',es_ancla:{inicio:'Inicio',fin:'fin'},gr_ancla:{inicio:'α',fin:'δ'}}
    const lib=buildLibrary([book],{repo:{libroTagueado:()=>id},SUB:{s:sub}})
    const s=lib.passages.s,p=book.chapters[0].paragraphs[0]
    ok(!lib.issues.length&&s.book===id&&['es','gr'].every(l=>passageText(book,s,l)===p[l]),'Ancla repetida entre libros')
    return {libro,book,revision:sha(raw)}
  }
  const I=crear(1,'I','uno'),II=crear(2,'II','dos'),IIotra=crear(2,'II','cambio')
  const solo=mapa([I]),m=mapa([I,II]),inv=mapa([II,I]),otro=mapa([I,IIotra])
  function rechaza(fn){
    let error=false
    try{fn()}catch{error=true}
    ok(error,'Se admitió una referencia inválida')
  }
  for(const k of ['parrafo:1','#/parrafo/1','EN:1:p1']){
    ok(m.buscar(k)===m.buscar('EN:1:p1')&&inv.buscar(k).p===solo.buscar(k).p,'Alias del I')
  }
  ok(m.indice.size===2&&m.buscar('parrafo:EN:2:p1').libro===2,'Doble recuento')
  for(const k of [1,'1','EN:2:p2','parrafo:2','EN:3:p1','OTRA:1:p1'])rechaza(()=>m.buscar(k))
  rechaza(()=>solo.buscar('EN:2:p1'))
  rechaza(()=>mapa([I,I]))
  rechaza(()=>mapa([{...II,book:{...II.book,chapters:[...II.book.chapters,...II.book.chapters]}}]))
  const es=[I,II].map(({libro,revision})=>({obra:'EN',libro,parrafo_local:1,revision}))
  const ctx=m.contexto([...es,es[0]])
  ok(ctx.length===2&&ctx[0].es==='Inicio uno fin'&&ctx[1].es==='Inicio dos fin'&&ctx[0].gr==='α β δ'&&ctx[1].gr==='α γ δ','Mezcla del contexto bilingüe')
  rechaza(()=>otro.contexto(es))
  rechaza(()=>m.contexto([{...es[0],obra:'Otra'}]))
  ok(otro.buscar('parrafo:1').revision===I.revision&&otro.conjunta([])!==m.conjunta([])&&inv.conjunta([])===m.conjunta([])&&m.conjunta([])!==m.conjunta([puente]),'Aislamiento de revisiones')
  log('OK · §1 de I y II, alias, dos órdenes, anclas, contexto, referencias inválidas y revisiones')
  const nodes=new Map(),edges=new Map()
  const schema={labels:'Ficha Nucleo Nota Interrogante Articulacion Proposicion Evidencia Subunidad Manifestacion Determinacion Parrafo'.split(' '),
    relations:'ABRE_PREGUNTA REMITE_A_NUCLEO CONTIENE_PROPOSICION FUNDAMENTADO_EN LOCALIZADO_EN SE_PRECISA_EN SE_APOYA_EN RELACION_CONTEXTUAL REMITE_A ANCLADA_EN'.split(' ')}
  const g={nodes,edges,schema}
  const nodo=(key,label,props)=>nodes.set(key,{key,label,props:{uid:key,...props}})
  const unir=(from,type,to,props={})=>{
    const key='e'+edges.size
    ok(nodes.has(from)&&nodes.has(to),'Destino ausente')
    edges.set(key,{key,from,type,to,props})
  }
  for(const {id,uid,libro,p} of m.indice.values())nodo(uid,'Parrafo',{id:libro===1?'1':id,ref:id,libro,numero:p.number})
  for(const [f,n] of [["p.id = '1'",1],["p.uid = 'parrafo:1'",1],['p.numero = 1',2],["p.ref = 'EN:2:p1'",1]]){
    const r=run('MATCH (p:Parrafo) WHERE '+f+' RETURN p.ref',g)
    ok(r.total===n&&r.rows[0]['p.ref']===(f.includes('EN:2')?'EN:2:p1':'EN:1:p1'),'Filtro '+f)
  }
  for(const {q} of manual)compileGraphQuery(q,schema)
  nodo(ficha,'Ficha',{id:ficha})
  nodo('p','Proposicion',{id:'prop.deseo.09',voz:'nuestra'})
  for(let i=1;i<=2;i++){
    nodo('e'+i,'Evidencia',{id:'ev'+i,ancla:'prueba '+i})
    nodo('s'+i,'Subunidad',{id:'s'+i})
    unir('p','FUNDAMENTADO_EN','e'+i)
    unir('e'+i,'LOCALIZADO_EN','s'+i)
  }
  const antes=run(manual[0].q,g)
  nodo('ii','Evidencia',{id:'ev-prueba-II'})
  unir(ficha,'REMITE_A','ii',{rol:'contraste',voz:'nuestra',estado:'propuesto'})
  unir('ii','ANCLADA_EN',m.buscar('EN:2:p1').uid)
  const r=run(puente,g)
  ok(r.total===1&&r.rows[0]['p.ref']==='EN:2:p1'&&r.rows[0]['r.rol']==='contraste','Remisión al II')
  ok(antes.total===2&&JSON.stringify(antes.rows)===JSON.stringify(run(manual[0].q,g).rows),'Se alteró la hipótesis')
  log('OK · Cypher, siete consultas compiladas y contraste sin tercer fundamento (datos ficticios)')
}

async function lecturaSQL(js){
  const pool=await mod('src/utils/db.js')
  const {snapshotEnConexion}=await mod('src/labo/snapshot.js')
  const {buildBundle}=await mod('src/services/contenido.service.js')
  const ev=await mod('src/repositories/evidencias.repository.mjs')
  const ma=await mod('src/repositories/manifestaciones.repository.mjs')
  const notas=await mod('src/labo/notas-m27b.mjs')
  const paseos=await mod('src/labo/paseos-m27.mjs')
  const {EDUCATION_PILOT}=await js('bot/educationPilotData.js')
  let conn,activa=false
  try{
    conn=await pool.getPool().getConnection()
    await conn.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ')
    await conn.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY')
    activa=true
    const db={query(sql,...args){
      ok(/^\s*SELECT\b/i.test(sql),'El diagnóstico solo admite consultas SELECT')
      return conn.query(sql,...args)
    }}
    let bundle
    const x=await snapshotEnConexion(db,async c=>bundle=await buildBundle(c))
    ok(x.m1?.id==='EN.I.7.27.M1','Falta la edición M1')
    const filas=await ev.leerTablas(db),usos=await ma.leerTablas(db)
    const doc=await notas.leer(db),p=await paseos.leer(db)
    ok(doc&&p,'Faltan las notas o los paseos')
    const n=notas.documento(doc,await notas.contexto(db,EDUCATION_PILOT,async()=>p))
    const columnas=await db.query("SELECT TABLE_NAME AS tabla,COLUMN_NAME AS campo,COLUMN_TYPE AS tipo,COLUMN_KEY AS clave FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('unidades','subunidades','nucleos','evidencias','nucleo_evidencia','manifestaciones') AND COLUMN_NAME IN ('id','obra','libro','parrafo_local','unidad_id','subunidad_id','nucleo_id','evidencia_id','orden') ORDER BY TABLE_NAME,ORDINAL_POSITION")
    return {x,bundle,filas,usos,n,p,columnas}
  }finally{
    try{if(activa)await conn.rollback()}finally{
      try{conn?.release()}finally{await pool.closePool()}
    }
  }
}

function diagnostico({x,bundle,filas,usos,n,p,columnas},lector,buildStore){
  const {parseBook,buildLibrary,passageText}=lector
  const book=parseBook(x.textRaw),cat=x.m1.catalogo
  const revision=sha(x),texto=sha(x.textRaw)
  const I={libro:1,book,revision},base=mapa([I])
  const raw='1\n────\n{"parrafo_nro":1}\nPrueba II\nα β γ'
  const II={libro:2,book:parseBook(raw,{id:'II',title:'Ensayo'}),revision:sha(raw)}
  const ambos=mapa([II,I])
  const S=buildStore(bundle.tags,bundle)
  const lib=buildLibrary([book],S)
  const recortes=Object.values(lib.passages)
  const subs=x.tags.unidades.flatMap(u=>u.subunidades)
  const ps=[...base.indice.values()]
  const pendientes=cat.horizontes_abiertos.filter(h=>h.estado==='pendiente')
  log('Revisión I',revision,'\nSHA-256 texto',texto,'\nBase M1',x.m1.baseEditada)
  log('Notas',n.revision,'\nPaseos',p.revision)
  log(book.chapters.length,'capítulos ·',ps.length,'párrafos ·',x.tags.unidades.length,'unidades ·',recortes.length,'recortes ·',lib.issues.length,'avisos')
  log(filas.nucleos.length,'núcleos ·',filas.evidencias.length,'evidencias SQL ·',filas.vinculos.length,'vínculos ·',usos.manifestaciones.length,'manifestaciones ·',usos.relaciones_contextuales.length,'relaciones contextuales')
  log(pendientes.length,'pendientes ·',n.notas.length,'notas ·',n.usos.length,'usos ·',p.edicion.paseos.length,'paseos ·',x.tags.faqs.length,'FAQ')
  for(const t of new Set(columnas.map(c=>c.tabla))){
    log(t,columnas.filter(c=>c.tabla===t).map(c=>c.campo+' '+c.tipo+(c.clave?' '+c.clave:'')).join(' | '))
  }
  for(const [t,campos] of Object.entries({unidades:['id'],subunidades:['id','unidad_id'],nucleos:['id','unidad_id'],evidencias:['id','obra','libro','subunidad_id','parrafo_local'],nucleo_evidencia:['nucleo_id','evidencia_id','orden'],manifestaciones:['id','nucleo_id','evidencia_id']})){
    for(const k of campos)ok(columnas.some(c=>c.tabla===t&&c.campo===k),'Falta columna '+t+'.'+k)
  }
  ok(texto===x.m1.texto&&texto===cat.texto.sha256&&sha({...x,m1:undefined})===x.m1.baseEditada,'Huella incompatible con M1')
  ok(S.repo.libroTagueado()==='I'&&book.chapters.length===13&&ps.length===52&&subs.length===175&&recortes.length===175&&!lib.issues.length,'Revisar lector I y anclas')
  ok(ambos.indice.size===53&&ambos.buscar('EN:2:p1').p.es==='Prueba II','Prueba de edición parcial')
  for(let i=1;i<=52;i++){
    const a=base.buscar(ref(1,i)),b=ambos.buscar('parrafo:'+i)
    ok(a.p===b.p&&a.revision===b.revision&&ambos.buscar('#/parrafo/'+i)===b,'Alias de §'+i)
  }
  for(const s of recortes)ok(s.book==='I'&&['es','gr'].every(l=>passageText(book,s,l).trim()),'Recorte incompleto '+s.id)
  const registros=new Map(filas.evidencias.map(e=>[e.id,e]))
  const nucleos=new Map(cat.nucleos.map(u=>[u.id,u]))
  ok(filas.nucleos.length===nucleos.size&&filas.vinculos.length===cat.nucleos.reduce((a,u)=>a+u.evidencias.length,0),'Diferencia de vínculos')
  const correspondencia=[]
  for(const v of filas.vinculos){
    const e=registros.get(v.evidencia_id),proy=nucleos.get(v.nucleo_id)?.evidencias[v.orden]
    ok(e&&proy&&e.obra==='EN'&&e.libro===1&&e.subunidad_id===proy.subunidad&&e.parrafo_local===proy.parrafo_local&&e.gr_ancla===proy.gr_ancla,'Revisar evidencia '+v.evidencia_id)
    const {p:par}=ambos.buscar(ref(e.libro,e.parrafo_local),revision)
    const normal=s=>lector.normalizeWithOffsets(s).value
    ok(normal(e.gr_ancla)&&normal(par.gr).includes(normal(e.gr_ancla)),'Ancla griega de '+e.id)
    correspondencia.push(['evidencia:'+v.nucleo_id+':'+v.orden,e.id])
  }
  const grupos=new Map()
  for(const [alias,id] of correspondencia){
    if(!grupos.has(id))grupos.set(id,[])
    grupos.get(id).push(alias)
  }
  log('Huella del mapa de evidencias',sha(correspondencia))
  log(grupos.size,'evidencias utilizadas ·',[...grupos.values()].filter(a=>a.length>1).length,'compartidas entre núcleos')
  if(grupos.size!==registros.size)log('AVISO · Hay evidencias SQL sin uso en los núcleos del I')
  ok(usos.manifestaciones.length===cat.nucleos.reduce((a,u)=>a+u.manifestaciones.length,0),'Revisar manifestaciones')
  ok(n.estudio51?.preguntas.length===14&&n.usos.filter(u=>u.destino==='parrafo:51').length===4,'Revisar estudio del §51')
  for(const u of n.usos)if(u.destino.startsWith('parrafo:'))ambos.buscar(u.destino,revision)
  if(pendientes.length!==141||n.notas.length!==15||n.usos.length!==48)
    log('AVISO · La edición difiere de los recuentos de referencia 141 / 15 / 48. Revisar antes de M2.8b.')
  ok(sha(x)===revision,'Mutación de la instantánea')
  return {revision,texto,book,correspondencia}
}

async function verificar(datos,info,config,js,cy,manual,real){
  const {x,bundle,n,p}=datos
  const {revision,texto,book,correspondencia}=info
  const {crearServicioCorpus}=await mod('src/labo/corpus-service.js')
  const {recursos,recursoM1}=await mod('src/labo/edicion-m1.js')
  const d=await crearServicioCorpus({leer:async()=>x}).obtener()
  ok(d.sourceHash===revision&&d.baseM1===x.m1.baseEditada,'Revisión del servicio')
  const dir=resolve(config.publicDir)
  const cache=new Map([
    ['/api/contenido',bundle],['/api/labo/lectura',{revision,...d.lectura,sha256_texto:texto}],
    ['/api/labo/notas-laterales',n],['/api/labo/paseos',p]
  ])
  for(const nombre of recursos)cache.set('/lab/'+nombre,await recursoM1(nombre,d,dir))
  log('OK ·',recursos.length,'recursos de M1')
  const base='http://127.0.0.1:'+config.port
  const original=globalThis.fetch,marca=globalThis.__verificarNotas51
  const txt='/api/texto/EN_libro1_v8.txt'
  const get=async(ruta,opts={})=>{
    const u=new URL(ruta,base)
    ok(u.origin===base&&(!opts.method||opts.method==='GET'),'Solo GET local')
    if(real){
      const resp=await original(u,{method:'GET',redirect:'error',cache:'no-store',signal:opts.signal||AbortSignal.timeout(90000)})
      ok(resp.ok,'HTTP '+resp.status+' en '+u.pathname)
      return resp
    }
    if(cache.has(u.pathname))return Response.json(cache.get(u.pathname))
    if(u.pathname===txt)return new Response(x.textRaw)
    const f=resolve(dir,'.'+u.pathname)
    ok(f.startsWith(dir+sep)&&!u.pathname.startsWith('/api/'),'Ruta inesperada '+u.pathname)
    return new Response(await readFile(f))
  }
  const json=async path=>(await get(path)).json()
  try{
    globalThis.fetch=get
    globalThis.__verificarNotas51=true
    if(real){
      const r=await get(txt)
      ok(r.headers.get('x-texto-sha256')===texto&&sha(await r.text())===texto,'La API de texto difiere')
      for(const [url,local] of cache){
        const actual=await json(url)
        if(url==='/api/contenido'){
          const esperado=JSON.parse(JSON.stringify(local))
          for(const k of Object.keys(esperado))ok(sha(actual[k])===sha(esperado[k]),'Otra versión de contenido '+k)
        }else ok(sha(actual)===sha(local),'El servidor difiere en '+url)
      }
      log('OK · servidor local y lectura transaccional coinciden')
    }
    const {buildStore}=await js('store.js')
    const {loadFreeGraph}=await js('views/labFreePlaygroundView.js')
    const {prepareTreeData}=await js('lab/argumentTreeData.js')
    const b=await json('/api/contenido')
    const g=await loadFreeGraph(buildStore(b.tags,b),AbortSignal.timeout(90000))
    ok(g.revision===revision&&g.textHash===texto,'Grafo de otra edición')
    const tree=prepareTreeData(g,await json('/lab/arboles-lectura.json'))
    for(const c of book.chapters)for(const par of c.paragraphs){
      const actual=g.nodes.get('parrafo:'+par.number)?.props
      ok(actual?.es===par.es&&actual.gr===par.gr&&actual.id===String(par.number),'Grafo §'+par.number)
    }
    for(const [k,id] of correspondencia)ok(g.nodes.get(k)?.label==='Evidencia','Falta '+id+' en '+k)
    for(const h of n.estudio51.preguntas)ok(tree.data.D['horizonte:'+h.id]?.kind==='Interrogante','Árboles §51 · '+h.id)
    for(const u of n.usos)ok([...g.edges.values()].some(e=>e.type==='TIENE_NOTA'&&e.from===u.destino&&e.to==='nota:'+u.nota),'Uso sin enlace '+u.destino)
    log(g.nodes.size,'nodos ·',g.edges.size,'aristas ·',g.issues.length,'avisos del grafo')
    const resultados=manual.map(({q,n},i)=>{
      const r=cy.runGraphQuery(q,g)
      ok(r.total===n&&!r.truncated,'Consulta '+(i+1)+' · '+r.total+' de '+n)
      return r.rows
    })
    const ids=new Set(resultados[4].map(f=>f['h.id']))
    ok(ids.size===14&&n.estudio51.preguntas.every(h=>ids.has(h.id)),'Identidades del §51')
    const lecturas=cy.runGraphQuery("MATCH (a:Articulacion)-[:CONTIENE_PROPOSICION]->(p:Proposicion) WHERE p.id = 'prop.ergon.p04' RETURN a.id",g)
    for(const letra of ['a','b'])ok(lecturas.rows.some(row=>row['a.id']==='art.ergon.lectura_'+letra),'Falta p04 en '+letra)
    log('OK · Árboles, notas, p04 en A y B, manual',resultados.map(r=>r.length).join('/'))
    log('Huella de los resultados del manual',sha(resultados))
    if(real)ok((await json('/api/labo/lectura')).revision===revision,'Cambió la revisión durante la prueba HTTP')
    ok(sha(x)===revision,'Cambió la instantánea')
  }finally{
    globalThis.fetch=original
    if(marca===undefined)delete globalThis.__verificarNotas51
    else globalThis.__verificarNotas51=marca
  }
}

async function main(args){
  const modo=args[0]
  ok(args.length===1&&['--pruebas','--check','--app'].includes(modo),'Usá --pruebas, --check o --app. No hay modo de escritura.')
  ok(Number(process.versions.node.split('.')[0])>=20,'Usá Node 20 o superior, preferentemente Node 24')
  const {config}=await mod('src/config.js')
  const js=file=>mod(resolve(config.publicDir,'js',file))
  const lector=await js('reader/text.js'),cy=await js('lab/graphQuery.js')
  const html=await readFile(resolve(config.publicDir,'Manual-editorial-Agora.html'),'utf8')
  const manual=consultas(html)
  pruebas(lector,cy,manual)
  if(modo==='--pruebas')return
  const datos=await lecturaSQL(js)
  const {buildStore}=await js('store.js')
  const info=diagnostico(datos,lector,buildStore)
  await verificar(datos,info,config,js,cy,manual,modo==='--app')
  log('M2.8a · '+modo+' completado sin escrituras. Revisar los avisos de referencia, si los hay.')
}
main(process.argv.slice(2)).catch(e=>{
  const motivo=e.sql||e.sqlState||e.errno?'MariaDB · '+(e.code||'revisar conexión, permisos y esquema'):String(e.message).split('\n')[0].slice(0,220)
  console.error('M2.8a DETENIDA · '+motivo)
  process.exitCode=1
})
