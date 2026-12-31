// E1 · Ágora M3.0. Consulta de solo lectura. No llama al modelo.
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {runGraphQuery} from '../public/js/lab/graphQuery.js'
import {prepareFreeQuestion} from '../public/js/lab/freeDialogue.js'

const destino = "MATCH (p:Proposicion)-[:ENTRADA]->(n:Nexo)-[:SALIDA]->(c:Proposicion) WHERE c.id = 'prop.ergon.p04'"
const q = {
 ficha: "MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion)-[r:CONTIENE_PROPOSICION]->(p:Proposicion) WHERE f.id = 'ficha:piloto.educacion-ciudad.deseo' RETURN a.id, a.pendiente, p.id, r.rol LIMIT 50",
 comun: "MATCH (p:Proposicion)-[r:FUNDAMENTADO_EN]->(e:Evidencia) WHERE e.uid = 'evidencia:n16:7' RETURN p.id, r.rol, e.ancla LIMIT 50",
 cruce: "MATCH (p:Proposicion)-[:FUNDAMENTADO_EN]->(e:Evidencia)<-[:FUNDAMENTADO_EN]-(o:Proposicion) WHERE p.id = 'prop.deseo.09' RETURN e.uid, o.id LIMIT 50",
 detalle: "MATCH (a:Articulacion)-[:CONTIENE_PROPOSICION]->(p:Proposicion)-[r:FUNDAMENTADO_EN]->(e:Evidencia) WHERE p.id = 'prop.deseo.09' RETURN a.pendiente, p.clase, r.nota, e.uid",
 entradas: destino+" RETURN p.id, n.id, n.tipo, n.justificacion, c.id",
 parcial: destino+" AND p.id = 'prop.ergon.p03' RETURN p.id, n.id, n.justificacion, c.id",
 partes: "MATCH (p:Proposicion)-[:SE_PRECISA_EN]->(d:Determinacion)-[:ABRE_PREGUNTA]->(h:Interrogante) WHERE p.id = 'prop.ergon.p04' RETURN d.id, d.titulo, h.uid"
}
async function muestra(){
 const g=JSON.parse(await readFile(new URL('./muestra.json',import.meta.url),'utf8'))
 for(const campo of ['nodes','edges'])g[campo]=new Map(g[campo].map(x=>[x.key,x]))
 return g
}
async function local(){
 const {config}=await import('../src/config.js')
 const base='http://127.0.0.1:'+config.port
 const original=globalThis.fetch, previo=globalThis.__verificarNotas51
 const signal=AbortSignal.timeout(120000)
 try{
  globalThis.__verificarNotas51=true
  globalThis.fetch=async (path,opts={})=>{
   const u=new URL(path,base)
   assert(u.origin===base && (!opts.method||opts.method==='GET'),'Solo GET local')
   return original(u,{method:'GET',redirect:'error',cache:'no-store',signal:opts.signal||signal})
  }
  const json=async path=>{
   const r=await fetch(path)
   assert(r.ok,'HTTP '+r.status+' en '+path)
   return r.json()
  }
  const {buildStore}=await import('../public/js/store.js')
  const {loadFreeGraph}=await import('../public/js/views/labFreePlaygroundView.js')
  const b=await json('/api/contenido')
  const g=await loadFreeGraph(buildStore(b.tags,b),signal)
  assert.equal(g.revision,(await json('/api/labo/lectura')).revision,'Cambió la revisión')
  console.log('Grafo I',g.revision,g.nodes.size,'nodos',g.edges.size,'aristas',g.issues.length,'avisos')
  return g
 }finally{
  globalThis.fetch=original
  if(previo===undefined)delete globalThis.__verificarNotas51
  else globalThis.__verificarNotas51=previo
 }
}
function revisar(g,real){
 const links=[...g.edges.values()]
 const out=(k,t)=>links.filter(r=>r.from===k&&r.type===t).map(r=>r.to)
 const props=k=>g.nodes.get(k).props
 const tests=Object.fromEntries(Object.entries(q).map(([k,s])=>{
  const r=runGraphQuery(s,g)
  assert(!r.truncated,'Resultado truncado en '+k)
  return [k,r]
 }))
 const ver=r=>prepareFreeQuestion(g,{...r,baseNodes:new Set(r.nodes.map(n=>n.key)),baseEdges:new Set(r.edges.map(e=>e.key))},'¿Qué justifica el paso?',[])
 const d='ficha:piloto.educacion-ciudad.deseo', f='ficha.ergon.texto'
 const expected={'art.ergon.determinacion':2,'art.ergon.abierto':0,'art.ergon.lectura_a':3,'art.ergon.lectura_b':5}
 assert.equal(out(d,'USA_ARTICULACION').length,3)
 for(const a of [...out(d,'USA_ARTICULACION'),...Object.keys(expected)]){
  assert(g.nodes.has(a),'Falta '+a)
  const ns=out(a,'CONTIENE_NEXO')
  console.log(a,out(a,'CONTIENE_PROPOSICION').length,'miembros ·',ns.length,'nexos')
  assert.equal(ns.length, expected[a]??0)
  for(const n of ns){
   const v=props(n)
   assert.deepEqual(links.filter(r=>r.to===n&&r.type==='ENTRADA').map(r=>r.from).sort(),[...v.desde].sort())
   assert.deepEqual(out(n,'SALIDA'),[v.hacia])
  }
 }
 assert.equal(tests.ficha.total,13)
 assert.equal(tests.detalle.total,2)
 const extra=tests.cruce.rows.filter(r=>r['o.id']!=='prop.deseo.09')
 console.log('Evidencia n16:7 · proposiciones',tests.comun.rows.map(row=>row['p.id']).join(', '))
 console.log('09 comparte evidencia con',extra.map(r=>r['e.uid']+' / '+r['o.id']).join(', '))
 for(const id of ['03','06','07','08'])assert(extra.some(r=>r['o.id']==='prop.deseo.'+id))
 const ctx=ver(tests.detalle)
 for(const field of ['a.pendiente','p.clase','r.nota']){
  const t=tests.detalle.rows[0][field]
  assert(t,'Falta '+field+' en la tabla')
  console.log(field,'· recuperado en tabla · literal en JSON:',ctx.context.includes(t))
 }
 assert.equal(tests.entradas.total,5)
 for(const n of tests.entradas.nodes.filter(z=>z.label==='Nexo')){
  console.log(n.key,n.props.tipo,n.props.desde.join(' + '),'→',n.props.hacia)
 }
 const r=tests.parcial, n=r.nodes.find(z=>z.label==='Nexo')
 assert.equal(r.total,1)
 const ausentes=n.props.desde.filter(k=>!r.nodes.some(x=>x.key===k))
 assert.deepEqual(ausentes.sort(),['prop.ergon.p05','prop.ergon.p06'])
 const p=ver(r)
 console.log('Selección p03 → p04 · entradas fuera de vista:',ausentes.join(', '),'· extracto máximo',p.max)
 console.log('Justificación literal en JSON:',p.context.includes(n.props.justificacion))
 console.log('Nodo enviado:',JSON.parse(p.context).nodos.find(row=>row[0]===n.key))
 assert.equal(tests.partes.total,3)
 for(const row of tests.partes.rows)console.log(row['d.id'],'→',row['h.uid'])
 if(real){
  for(const k of [d,f])console.log(k,'· núcleos directos',out(k,'REMITE_A_NUCLEO').join(', '),'· preguntas directas',out(k,'ABRE_PREGUNTA').length)
  console.log('Articulaciones con p04:',links.filter(e=>e.type==='CONTIENE_PROPOSICION'&&e.to==='prop.ergon.p04').map(e=>e.from).join(', '))
  console.log('Núcleos con evidencia compartida con 09:',[...new Set(links.filter(e=>e.type==='FUNDAMENTADO_EN'&&g.nodes.get(e.from).label==='Nucleo'&&out('prop.deseo.09','FUNDAMENTADO_EN').includes(e.to)).map(e=>e.from))])
 }
 console.log('E1 · 7 consultas ejecutadas ·',real?'grafo del servidor local':'muestra parcial','· sin explicaciones generadas por IA')
}
try{
 const modo=process.argv[2]
 if(modo==='--consultas')for(const [k,s] of Object.entries(q))console.log(k+'\n'+s+'\n')
 else if(modo==='--pruebas'||modo==='--app')revisar(modo==='--app'?await local():await muestra(),modo==='--app')
 else throw Error('Usá --pruebas, --consultas o --app desde la raíz de aristopen.')
}catch(e){console.error('E1 detenida ·',e.message,e.cause?.message||'');process.exitCode=1}
