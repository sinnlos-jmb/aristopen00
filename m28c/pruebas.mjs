// Todo el material de este archivo es ficticio. No se instala en public ni en MariaDB.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import * as lector from '../public/js/reader/text.js'
import {runGraphQuery as run} from '../public/js/lab/graphQuery.js'
import {proyectar,validarRemisiones,ejemplosEN} from './archivos/public/js/lab/entreLibros.js'
import {buildSemanticContext} from './archivos/public/js/lab/semanticQuery.js'
import {leerConsulta,consultaEN,claveRemisiones} from './archivos/src/services/consultaEN.js'
const sha=s=>createHash('sha256').update(s).digest('hex')
const firma=x=>sha(JSON.stringify(x))
export async function pruebas(instalado){
 const textRaw='1\n────\n{"parrafo_nro":1}\nPrueba primera\nα β γ'
 const x={textRaw}
 x.m1={baseEditada:firma(x),texto:sha(textRaw)}
 const doc={obra:'EN',libro:2,estado:'publicado',parrafos:[{numero:1,capitulo:1,es:'Prueba segunda',gr:'δ β δ',inicio:'1103a1',fin:'1103a9'}]}
 const uno={...lector.parseBook(textRaw),revision:sha(textRaw)}
 const dos=lector.edicionII(doc);dos.revision=firma(dos)
 const lib=(...books)=>({books,mapa:lector.mapaLectura(books)})
 const claveII='biblioteca.EN.2.v1',docs=new Map()
 let abiertas=0,devueltas=0
 const pool={getConnection:async()=>({
  async query(q){
   if(q.startsWith('SET TRANSACTION'))return
   if(q.startsWith('START TRANSACTION')&&q.includes('READ ONLY')){abiertas++;return}
   assert.match(q,/^SELECT /)
   return [...docs].map(([clave,v])=>({clave,contenido:JSON.stringify(v)}))
  },
  async rollback(){abiertas--},release(){devueltas++}
 })}
 const filas={evidencias:[{id:'ev1',obra:'EN',libro:1,parrafo_local:1,gr_ancla:'β'}],
  vinculos:['a','b'].map(nucleo_id=>({nucleo_id,orden:0,evidencia_id:'ev1'}))}
 const deps={snapshotEnConexion:async()=>x,leerTablas:async()=>filas,lector,claveII,validarRemisiones,
  notas:async()=>({revision:'n'}),paseos:async()=>({revision:'p',edicion:{paseos:[{id:'v',titulo:'Ensayo',paradas:[{id:'a',titulo:'Primera',parrafo:1}]}]}})}
 const leer=()=>leerConsulta(pool,deps)
 const nodes=new Map(),edges=new Map()
 const node=(key,label,p={})=>nodes.set(key,{key,label,props:{uid:key,id:key,...p}})
 const edge=(from,type,to)=>{const key='v:'+edges.size;edges.set(key,{key,from,type,to,props:{id:key}})}
 const ficha='ficha:piloto.educacion-ciudad.deseo'
 node('libro:EN.I','Libro');node('libro:EN.II','Libro',{estado:'solo índice'})
 node('parrafo:1','Parrafo',{id:'1',capitulo:1,es:'Prueba primera',gr:'α β γ'})
 node('nota:n','Nota',{coleccion:'laterales',revision_notas:'n'})
 node('faq:f','FAQ');node('subunidad:s','Subunidad');node(ficha,'Ficha')
 node('prop.deseo.09','Proposicion')
 edge('faq:f','PASAJE_FAQ','subunidad:s');edge('subunidad:s','EN_PARRAFO','parrafo:1')
 edge('parrafo:1','TIENE_NOTA','nota:n')
 for(const k of ['a','b']){
  const id='evidencia:'+k+':0'
  node(id,'Evidencia',{parrafo_local:1})
  edge(id,'ANCLADA_EN','parrafo:1');edge('prop.deseo.09','FUNDAMENTADO_EN',id)
 }
 const base={nodes,edges,revision:firma(x),textHash:sha(textRaw),schema:{relations:[...edges.values()].map(e=>e.type)}}
 const copia=structuredClone(base)
 const indice=await leer()
 const solo=proyectar(base,lib(uno),indice)
 assert.equal(run(ejemplosEN[0].query,solo).total,1)
 assert.equal(run(ejemplosEN[6].query,solo).total,0)
 docs.set(claveII,{estado:'borrador'})
 assert.deepEqual(await leer(),indice)
 docs.set(claveII,doc)
 const parcial=await leer()
 assert.equal(parcial.revisiones.II,dos.revision)
 assert.equal(parcial.revisiones.I,indice.revisiones.I)
 assert.notEqual(parcial.revision,indice.revision)
 assert.throws(()=>proyectar(base,lib(uno),parcial))
 const v={id:'v1',desde:ficha,ref:'EN:2:p1',rol:'contraste',estado:'propuesto',voz:'nuestra',justificacion:'Ensayo ficticio',evidencia:{id:'ev2',gr_ancla:'β',es_ancla:'segunda'}}
 const lista=[v,...['faq:f','parada:v:a','nota:n','parrafo:1'].map((desde,i)=>({...v,id:'r'+i,desde,evidencia:undefined}))]
 const pub={estado:'publicado',...parcial.revisiones,vinculos:lista}
 docs.set(claveRemisiones,pub)
 const d=await leer()
 assert.notEqual(d.revision,parcial.revision)
 assert.equal(d.revisiones.II,parcial.revisiones.II)
 assert.notEqual(d.revisiones.vinculos,parcial.revisiones.vinculos)
 const g=proyectar(base,lib(dos,uno),d)
 const qs=ejemplosEN.map(e=>run(e.query,g))
 assert.deepEqual(qs.map(q=>q.total),[2,1,1,1,0,3,1,4])
 assert.equal(qs[6].rows[0]['r.rol'],'contraste')
 assert.equal(run("MATCH (e:Evidencia) WHERE e.fuenteIdentidad = 'SQL' RETURN DISTINCT e.evidenciaId LIMIT 50",g).total,1)
 assert.equal(g.counts.get('Libro'),2)
 assert.equal(g.nodes.get('parrafo:EN:2:p1').props.es,'Prueba segunda')
 assert.equal(g.nodes.get('parrafo:1').props.es,'Prueba primera')
 assert.equal(g.nodes.get('parada:v:a').props.ref,'EN:1:p1')
 assert.equal(run("MATCH (p:Parrafo) WHERE p.id = '1' RETURN p.ref",g).total,1)
 assert.equal(run("MATCH (p:Parrafo) WHERE p.uid = 'parrafo:1' RETURN p.ref",g).rows[0]['p.ref'],'EN:1:p1')
 assert.equal(run("MATCH (p:Parrafo) WHERE p.ref = 'EN:2:p1' RETURN p.es",g).rows[0]['p.es'],'Prueba segunda')
 assert.equal(run("MATCH (x:Proposicion)-[:FUNDAMENTADO_EN]->(e:Evidencia) RETURN e.uid",g).total,2)
 assert.equal(run("MATCH (e:Evidencia) WHERE e.evidenciaId = 'ev1' RETURN e.uid",g).total,2)
 for(const patch of [{ref:'parrafo:1'},{ref:'EN:2:p2'},{desde:'ausente'},{rol:'fundamento'},{evidencia:{id:'e',gr_ancla:'δ'}},{evidencia:{id:'e',gr_ancla:'α'}}])
  assert.throws(()=>proyectar(base,lib(uno,dos),{...d,vinculos:[{...v,...patch}]}))
 assert.throws(()=>proyectar(base,lib(uno,dos),{...d,revisiones:{...d.revisiones,notas:'otra'}}))
 assert.throws(()=>buildSemanticContext({rows:[{evidencias:[{obra:'EN',libro:2,parrafo_local:1,identidad_parrafo:'EN:2:p1'}]}],revision_activa:'r',sha256_activo:'s',sha256_esperado:'s'},{paragraphs:new Map()}),/piloto histórico/)
 if(instalado){
  assert.deepEqual(qs[0].revisiones,d.revisiones)
  assert.equal(qs[0].textHash,null)
  const {prepareFreeQuestion}=await import('../public/js/lab/freeDialogue.js')
  const {referencias,cargarConjunta}=await import('../public/js/lab/consultaConjunta.js')
  const ref=referencias(g,'parrafo:EN:2:p1')
  for(const l of ['FAQ','Nota','Parada','Ficha'])assert(ref.some(s=>s.startsWith(l+' · ')))
  const view=q=>({...q,baseNodes:new Set(q.nodes.map(n=>n.key)),baseEdges:new Set(q.edges.map(e=>e.key))})
  const contexto=q=>prepareFreeQuestion(g,view(q),'Compará',[]).context
  for(const t of ['EN:1:p1','EN:2:p1','Prueba primera','Prueba segunda',d.revisiones.vinculos])assert(contexto(qs[0]).includes(t))
  assert(contexto(qs[6]).includes('Ensayo ficticio'))
  const mock=async url=>{
   if(url==='/api/biblioteca')return Response.json({obra:'EN',libros:[lector.indiceLibro(uno,uno.revision,'completo'),lector.indiceLibro(dos,dos.revision,'parcial')]})
   if(url.includes('/api/consulta/'))return Response.json(d)
   const esI=url.includes('/texto/')
   return new Response(esI?textRaw:JSON.stringify(lector.edicionII(doc)),{headers:{'X-Texto-SHA256':esI?uno.revision:dos.revision}})
  }
  const cargar=req=>cargarConjunta(base,{repo:{libroTagueado:()=>'I'}},new AbortController().signal,req)
  assert.equal((await cargar(mock)).graph.revision,d.revision)
  await assert.rejects(cargar(url=>url.includes('/consulta/EN?')?new Response(null,{status:409}):mock(url)),/cambiaron/)
  console.log('OK · Árboles, FAQ, paseo, diálogo bilingüe y cambio de versión durante la carga')
 }
 let status=200
 await consultaEN(()=>pool,deps)({query:{revision:indice.revision}},{set(){},status(s){status=s;return this},json(){}})
 assert.equal(status,409)
 pub.II='obsoleta';await assert.rejects(leer(),/otra edición/)
 filas.evidencias[0].libro=2;await assert.rejects(leer(),/ajenas/)
 assert.equal(abiertas,0);assert(devueltas>=6)
 assert.deepEqual(base,copia)
 console.log('OK · dos §1, alias, anclas, evidencia compartida, ocho consultas, contraste sin tercer fundamento, revisiones y 409 (datos ficticios)')
}
