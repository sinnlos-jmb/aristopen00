import assert from 'node:assert/strict'
import {mapaLectura,normalizeWithOffsets,resolveCitation} from '../public/js/reader/text.js'
import {runGraphQuery} from '../public/js/lab/graphQuery.js'
import {pasos,preparar,hoja,numeros,lineas,consultar} from './archivos/public/js/lab/puenteLibros.js'
import {renderLabGroups,labExperimentHref} from './archivos/public/js/lab/labCatalogGroups.js'

export function pruebas(){
 const campos=pasos.flatMap(x=>x.lugares).sort((a,b)=>a[0]-b[0])
 assert.deepEqual(campos.map(x=>x[0]),[9,26,27,29,32,33,35,45,51,52])
 assert.deepEqual(campos.map(x=>x[1]),[4,7,7,7,8,8,9,12,13,13])
 assert.equal(pasos.length,5)
 for(const p of pasos){
  assert.equal(p.lugares.length,2);assert.equal(p.opciones.length,2)
  assert(p.opciones.every(([q,r])=>q&&r)&&p.abierta.endsWith('?'))
 }
 assert.deepEqual(lineas.flatMap(x=>x[1]).sort((a,b)=>a-b),numeros)
 const I={id:'I',revision:'uno',chapters:[]}
 for(const [number,chapter,ancla] of campos){
  if(I.chapters.at(-1)?.number!==chapter)I.chapters.push({book:'I',number:chapter,paragraphs:[]})
  I.chapters.at(-1).paragraphs.push({book:'I',chapter,number,es:'Ensayo '+number,gr:'[1] '+ancla.normalize('NFD')+' δοκιμή'})
 }
 const II={id:'II',revision:'dos',chapters:[{book:'II',number:1,paragraphs:[{book:'II',number:9,chapter:1,es:'Otro libro',gr:'ἄλλο'}]}]}
 const lib=books=>({books,mapa:mapaLectura(books)})
 for(const books of [[I],[II,I],[I,II]]){
  const l=lib(books),filas=preparar(l,normalizeWithOffsets)
  for(const [n,f] of filas){
   assert.equal(f.p.es,'Ensayo '+n)
   assert.equal(f.fragmento.normalize('NFC'),campos.find(c=>c[0]===n)[2].normalize('NFC'))
   const ref={obra:'EN',libro:1,ref:f.ref,revision:f.revision}
   assert.equal(resolveCitation(l,ref).book,'I')
   assert.equal(resolveCitation(l,{...ref,revision:'dos'}),null)
  }
  const md=hoja(filas,new Set([1,4]),'una idea')
  assert.equal(md.match(/Para retomar en el II/g).length,2)
  assert(md.includes('una idea')&&!md.includes('EN:2:'))
  assert(numeros.every(n=>md.includes('EN:1:p'+n)))
 }
 for(const f of [p=>p.gr='ἄλλο',p=>p.gr+=' '+p.gr,p=>p.es='',p=>p.chapter=1]){
  const l=lib([structuredClone(I),II])
  f(l.mapa.refs.get('EN:1:p9').p)
  assert.throws(()=>preparar(l,normalizeWithOffsets))
 }
 assert.throws(()=>preparar(lib([II]),normalizeWithOffsets))
 const graph={nodes:new Map(),edges:new Map(),schema:{labels:['Proposicion','Articulacion','Subunidad','Evidencia'],relations:['CONTIENE_PROPOSICION','FUNDAMENTADO_EN','LOCALIZADO_EN']}}
 const nodo=(key,label)=>graph.nodes.set(key,{key,label,props:{id:key}})
 const arco=(from,to,type)=>{
  const key='v:'+graph.edges.size
  graph.edges.set(key,{key,from,to,type,props:{id:key}})
 }
 nodo('prop.ergon.p04','Proposicion')
 nodo('prop.deseo.09','Proposicion')
 for(const k of ['a','b']){
  const a='art.ergon.lectura_'+k
  nodo(a,'Articulacion');nodo('e'+k,'Evidencia');nodo('s'+k,'Subunidad')
  arco(a,'prop.ergon.p04','CONTIENE_PROPOSICION')
  arco('prop.deseo.09','e'+k,'FUNDAMENTADO_EN')
  arco('e'+k,'s'+k,'LOCALIZADO_EN')
 }
 for(const n of [27,51])assert.equal(consultar(graph,n,runGraphQuery).rows.length,2)
 arco('prop.deseo.09','eb','FUNDAMENTADO_EN')
 assert.throws(()=>consultar(graph,51,runGraphQuery))
 const id='puente-i-ii',ruta=labExperimentHref(id)
 const html=renderLabGroups({[id]:{id,title:'Ensayo'}},s=>s)
 assert.equal(ruta,'#/lab/puente-i-ii')
 assert.equal(html.split(ruta).length,2)
 assert(!html.includes('lab-group-otros'))
 console.log('OK · cinco pares, diez referencias, orden I/II, anclas, rechazo de ambigüedad, catálogo y hoja de lectura (datos ficticios)')
}
