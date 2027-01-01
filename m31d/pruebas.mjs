import {claveArgumentos,huellaArgumentos,validarArgumentos,consultasArgumentos} from './archivos/public/js/lab/argumentosII.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import * as lector from '../public/js/reader/text.js'
import {runGraphQuery as ejecutar} from '../public/js/lab/graphQuery.js'
import {proyectar,validarRemisiones} from './archivos/public/js/lab/entreLibros.js'
import {leerConsulta,consultaEN} from './archivos/src/services/consultaEN.js'
import {claveEstructura,huellaEstructura,validarEstructura,arbolConLibros,ejemplosII} from './archivos/public/js/lab/estructuraII.js'
export const sha=x=>createHash('sha256').update(x).digest('hex')
const json=(ruta,hash)=>{
 const raw=readFileSync(new URL(ruta,import.meta.url),'utf8').replaceAll('\r\n','\n')
 if(hash)assert.equal(sha(raw),hash,'Cambió '+ruta)
 return JSON.parse(raw)
}
export const edicion=json('../m31a/edicion.json','7fc7513524fe275abc2c6f4ae1b294a4d19bc4d9aeda779012ebe279fe685808')
const tag=json('../m31a/tagueo.json','6a75f35918711bbc876228e15816dc74b46c4f7e850ebdd1cdc0ace4aa6b3379')
export const a=json('../m31b/estructura.json')
export const arg=json('./argumentos.json')
export const payload=JSON.stringify(arg)
assert.equal(sha(payload),huellaArgumentos,'Documento de argumentos modificado')
assert.equal(sha(JSON.stringify(a)),huellaEstructura,'Estructura modificada')
const II={...lector.edicionII(edicion),revision:a.revisionTexto}
assert.equal(sha(JSON.stringify(lector.edicionII(edicion))),II.revision)
const recorrido="MATCH (s:Superunidad)-[:INCLUYE_LIBRO]->(l:Libro)-[:CONTIENE_MACROUNIDAD]->(m:Macrounidad)-[:CONTIENE_UNIDAD]->(u:Unidad)-[:CONTIENE_MOMENTO]->(a:Momento)-[:CONTIENE_SUBUNIDAD]->(b:Subunidad)-[:EN_PARRAFO]->(p:Parrafo) WHERE l.id = 'EN.II' RETURN b.id, p.ref LIMIT 25"

export function cotejo(g,lib){
 assert.equal(g.revisiones.argumentosII,huellaArgumentos)
 assert.deepEqual(consultasArgumentos.map(q=>ejecutar(q.query,g).total),[6,35,19,4,3,2,3,6,12])
 const es=[...g.edges.values()],ns=[...g.nodes.values()].filter(x=>x.props?.revision===huellaArgumentos)
 assert.equal(ns.length,89)
 for(const n of ns){
  const enlaces=es.filter(e=>e.from===n.key)
  if(n.label==='Proposicion'){
   const ps=enlaces.filter(e=>e.type==='PARAFRASEA')
   assert.equal(ps.length,1);assert.equal(g.nodes.get(ps[0].to)?.props.ref,n.props.ref)
  }
  if(n.label==='Nexo'){
   assert.deepEqual(es.filter(e=>e.to===n.key&&e.type==='ENTRADA_DE').map(e=>g.nodes.get(e.from).props.codigo||'S06'),n.props.desde)
   assert.equal(enlaces.filter(e=>e.type==='DESTINO_DEL_NEXO').length,1)
  }
  if(n.label==='Hipotesis'||n.label==='Premisa')assert(!enlaces.some(e=>['PARAFRASEA','FUNDAMENTADO_EN','SE_APOYA_EN'].includes(e.type)))
 }
 assert(!es.some(e=>e.type==='FUNDAMENTADO_EN'&&(e.to.includes('EN.2.1.')||e.from.includes('EN.2.1.'))))
 assert.equal(es.filter(e=>e.type==='PASA_POR'&&g.nodes.get(e.to).props.id==='EN.2.1.p24').length,1)
 assert.equal(es.filter(e=>e.type==='CONTIENE_PROPOSICION'&&e.to==='proposicion:EN.2.1.p32').length,2)

 assert.deepEqual(ejemplosII.map(q=>ejecutar(q.query,g).total),[1,6,25,4])
 const ruta=ejecutar(recorrido,g)
 assert.equal(ruta.total,25)
 assert.deepEqual(ruta.rows.map(r=>[r['b.id'],r['p.ref']]),a.recortes.map(r=>[r.id,r.ref]))
 for(const r of tag.recortes){
  const p=lector.resolveCitation(lib,{obra:'EN',libro:2,ref:r.id,revision:a.revisionTexto})
  assert.equal(p?.book,'II')
  assert.equal(lector.resolveCitation(lib,{obra:'EN',libro:1,ref:r.id}),null)
  for(const l of ['es','gr']){
   assert.equal(lector.passageText(II,p,l),r[l])
   assert.equal(g.nodes.get('subunidad:'+r.id).props[l],r[l])
  }
 }
}
export async function pruebas(instalado=false){
 const raw='1\n────\n{"parrafo_nro":1}\nTexto de prueba\nα β γ'
 const I={...lector.parseBook(raw),revision:sha(raw)}
 const mapa=lector.mapaLectura([I,II])
 const passages=validarEstructura(a,mapa,II.revision)
 const lib={books:[I,II],mapa,passages}
 assert.equal(mapa.get('parrafo:1').book.id,'I')
 assert.equal(mapa.get('EN:2:p1').book.id,'II')
 for(const cambiar of [x=>x.recortes.reverse(),x=>x.recortes[0].gr[1]--,x=>x.recortes[24].es[1]--,x=>x.recortes[1].ref='EN:1:p1',
  x=>x.momentos[1].subs[0]=x.momentos[0].subs[0],x=>x.momentos.reverse(),x=>x.revisionTexto='otra',x=>x.superunidad='S1']){
  const copia=structuredClone(a);cambiar(copia)
  assert.throws(()=>validarEstructura(copia,mapa,II.revision))
 }
 const x={textRaw:raw}
 x.m1={baseEditada:sha(JSON.stringify(x)),texto:sha(raw)}
 const docs=new Map([['biblioteca.EN.2.v1',edicion],[claveEstructura,a]])
 let abiertas=0
 const pool={getConnection:async()=>({
  async query(q,args){
   if(q.startsWith('SET TRANSACTION'))return
   if(q.startsWith('START TRANSACTION')&&q.includes('READ ONLY')){abiertas++;return}
   assert.match(q,/^SELECT /)
   return args.filter(k=>docs.has(k)).map(clave=>({clave,contenido:JSON.stringify(docs.get(clave))}))
  },async rollback(){abiertas--},release(){}
 })}
 const deps={snapshotEnConexion:async()=>x,leerTablas:async()=>({evidencias:[],vinculos:[]}),lector,claveII:'biblioteca.EN.2.v1',validarRemisiones,
  notas:async()=>({revision:'n'}),paseos:async()=>({revision:'p',edicion:{paseos:[]}})}
 const leer=()=>leerConsulta(pool,deps)
 const previa=await leer()
 docs.set(claveArgumentos,arg)
 const datos=await leer()
 assert.notEqual(datos.revision,previa.revision)
 for(const f of [d=>d.nexos[0].desde.push('H06'),d=>d.nucleos[1].codigo='N01',d=>d.proposiciones[0].recorte='S26',d=>d.lecturas[0].estado='preferente',d=>d.hipotesis[5].voz='Aristóteles',d=>d.nexos[5].desde=['P11','P11'],d=>d.revisionTexto='vieja']){
  const d=structuredClone(arg);f(d);assert.throws(()=>validarArgumentos(d,a,datos.revisiones))
 }
 const nodes=new Map(),edges=new Map(),D={}
 const put=(key,label,props)=>nodes.set(key,{key,label,props})
 put('nota','Nota',{coleccion:'laterales',revision_notas:'n'})
 put('parrafo:1','Parrafo',{id:'1',capitulo:1,es:mapa.get('EN:1:p1').p.es,gr:mapa.get('EN:1:p1').p.gr})
 for(const [i,grupo] of ['I','II III IV V','VI','VII','VIII IX','X'].entries()){
  const from='super:S'+(i+1)
  D[from]={kind:'Superunidad',desc:'',links:[]}
  put(from,'Superunidad',{id:'S'+(i+1)})
  for(const b of grupo.split(' ')){
   const to='libro:EN.'+b
   put(to,'Libro',{id:'EN.'+b,titulo:'Libro '+b})
   edges.set(to,{key:to,from,type:'INCLUYE_LIBRO',to,props:{}})
  }
 }
 const base={nodes,edges,revision:datos.revisiones.I,textHash:I.revision,schema:{relations:['INCLUYE_LIBRO']}}
 const copia=structuredClone(base)
 const g=proyectar(base,lib,datos)
 const ocupadoII=structuredClone(base)
 ocupadoII.nodes.set('nucleo:EN.2.1.n01',{key:'nucleo:EN.2.1.n01',props:{},label:'Nucleo'})
 assert.throws(()=>proyectar(ocupadoII,lib,datos),/ocupada/)
 const antes=proyectar(base,lib,previa)
 assert.equal(g.nodes.size-antes.nodes.size,89)
 console.log('II.1 · +89 nodos · +'+(g.edges.size-antes.edges.size)+' aristas')
 assert.throws(()=>proyectar(base,lib,{...datos,argumentosII:null}))

 cotejo(g,lib)
 if(instalado){
  // Importar la vista instalada para ejercitar la carga efectiva y el bloqueo entre revisiones.
  const {cargarConjunta,referencias}=await import('../public/js/lab/consultaConjunta.js')
  const {prepareFreeQuestion}=await import('../public/js/lab/freeDialogue.js')
  const mock=async ruta=>{
   if(ruta==='/api/biblioteca')return Response.json({obra:'EN',libros:[lector.indiceLibro(I,I.revision,'completo'),lector.indiceLibro(II,II.revision,'parcial')]})
   if(ruta.startsWith('/api/consulta/'))return Response.json(datos)
   const uno=ruta.includes('/texto/')
   return new Response(uno?raw:JSON.stringify(lector.edicionII(edicion)),{headers:{'X-Texto-SHA256':uno?I.revision:II.revision}})
  }
  const cargar=f=>cargarConjunta(base,{repo:{libroTagueado:()=>'I'}},new AbortController().signal,f)
  const prueba=await cargar(mock)
  cotejo(prueba.graph,prueba.lib)
  assert.equal(referencias(prueba.graph,'parrafo:EN:2:p4').length,7)
  const parcial=ejecutar("MATCH (x:Nexo) WHERE x.id = 'EN.2.1.n06.1' RETURN x.tipo",prueba.graph)
  const dialogo=op=>prepareFreeQuestion(prueba.graph,{...op,baseNodes:new Set(op.nodes.map(t=>t.key)),baseEdges:new Set()},'Explicar',[]).context
  assert.match(dialogo(parcial),/Incompleto, fuera de vista P32, P33, PR04, P34/)
  assert.match(dialogo(ejecutar(consultasArgumentos[4].query,prueba.graph)),/miembros visibles/)
  assert.match(dialogo(ejecutar(consultasArgumentos[6].query,prueba.graph)),/Hipotesis · Ágora/)
  const q=ejecutar(ejemplosII[3].query,prueba.graph)
  const r=prepareFreeQuestion(prueba.graph,{...q,baseNodes:new Set(q.nodes.map(t=>t.key)),baseEdges:new Set()},'Disposiciones',['etica'])
  assert(r.context.includes('EN:2:p4')&&!r.prompt.includes('EN I · EN.2.'))
  await assert.rejects(cargar(url=>url.includes('/consulta/EN?')?new Response(null,{status:409}):mock(url)),/cambiaron/)
  console.log('OK · carga conjunta instalada, edición obsoleta, referencias inversas y diálogo sin IA')
 }
 const t=arbolConLibros({data:{D,parent:{},P:{1:{es:'Texto de prueba'}},moments:[]}},g)
 assert.equal(t.data.D['super:S2'].links.length,4)
 assert.equal(t.data.P[1].es,'Texto de prueba')
 assert.equal(t.data.moments.length,6)
 for(const r of tag.recortes){
  const s=t.data.D['subunidad:'+r.id]
  for(const l of ['es','gr'])assert.equal(t.data.P[s.p][l].slice(...s[l]),r[l])
 }
 assert.deepEqual(base,copia)
 const ocupado=structuredClone(base)
 ocupado.nodes.set('unidad:EN.2.1',{})
 assert.throws(()=>proyectar(ocupado,lib,datos),/ocupada/)
 docs.delete(claveEstructura)
 await assert.rejects(leer(),e=>e.code==='EDICION_DISTINTA')
 docs.set(claveEstructura,a)
 docs.set(claveArgumentos,{...arg,hipotesis:[]})
 await assert.rejects(leer(),e=>e.code==='EDICION_DISTINTA')
 docs.delete(claveArgumentos)
 docs.delete(claveEstructura)
 const previo=await leer(),sin=proyectar(base,lib,previo)
 assert.notEqual(datos.revision,previo.revision)
 assert.equal(antes.nodes.size-sin.nodes.size,33)
 assert.equal(antes.edges.size-sin.edges.size,58)
 const consultar=consultaEN(()=>pool,deps)
 let status
 const res={set(){},status(s){status=s;return this},json(){}}
 await consultar({query:{revision:datos.revision}},res);assert.equal(status,409)
 docs.set(claveEstructura,{...a,revisionTexto:'otra'});status=0
 await consultar({query:{}},res);assert.equal(status,409)
 docs.set(claveEstructura,a)
 docs.set(claveArgumentos,{...arg,revisionEstructura:'otra'});status=0
 await consultar({query:{}},res);assert.equal(status,409)
 docs.set(claveArgumentos,arg);status=0
 await consultar({query:{revision:previa.revision}},res);assert.equal(status,409)
 status=200;await consultar({query:{revision:datos.revision}},res);assert.equal(status,200)
 assert.equal(abiertas,0)
 console.log('OK · 6 núcleos, 35 paráfrasis, 4 premisas, 19 nexos, 6 hipótesis, 4 lecturas, 12 preguntas, 3 tratamientos y 9 consultas nuevas')
 console.log('OK · II.1 · 6 momentos, 25 recortes, 50 anclas, dos §1, Árboles, 4 consultas, ruta S2, colisiones y 409 · servidor y DB simulados')
 return {g,lib}
}
