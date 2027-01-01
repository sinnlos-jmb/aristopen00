import assert from 'node:assert/strict'
import {analizar,referencia,contrastar,recuperar,formacion as f,conexiones,arg,textoII,analogia,leer,hash,puentes} from './lexico.mjs'
import {guardia} from './carga.mjs'
function simulacion(){
 const nodes=new Map(),edges=new Map(),ambito='disposicion_habituacion'
 const n=(key,label,props={})=>nodes.set(key,{key,label,props})
 const e=(from,to,type)=>{for(const k of [from,to])if(!nodes.has(k))n(k,'Destino');edges.set(edges.size,{from,to,type,props:{}})}
 for(const t of f.terminos)n(t.id,t.tipo,{ambito,titulo:t.titulo})
 for(const o of f.ocurrencias){
  n(o.id,'Ocurrencia',{ambito,...o,parrafo:o.p,subunidad:o.s})
  n('subunidad:'+o.s,'Subunidad')
  if(!nodes.has(o.lexemaId))n(o.lexemaId,'Lexema')
 }
 for(const h of f.interrogantes){
  const k='horizonte:'+h.id
  n(k,'Interrogante',{...h,ambito})
  e('nucleo:'+h.desde,k,'ABRE_PREGUNTA')
  for(const a of h.vinculos)e(k,a,a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A')
 }
 for(const [p,,,texto,i] of f.notas){
  const k='nota:parrafo:'+p+':'+edges.size
  n(k,'Nota',{texto});e('horizonte:'+f.interrogantes[i-1].id,k,'REMITE_A')
 }
 for(const v of f.evidencias){
  const k='evidencia:'+v.n+':'+edges.size
  n(k,'Evidencia',{subunidad:v.s,gr_ancla:v.gr})
  e('nucleo:'+v.n,k,'FUNDAMENTADO_EN')
  for(const a of v.formas)e('oc.formacion.'+a,k,'FUNDAMENTADO_EN')
 }
 for(const c of conexiones)e(...c)
 return {nodes,edges}
}
export function pruebas(){
 const g=referencia(),r=analizar(g)
 assert.deepEqual(r.conteo.map(c=>[c.ocurrencias,c.proposiciones]),[[125,10],[47,4],[51,5]])
 assert.equal(new Set(r.filas.map(v=>v.proposicion+':'+v.orden)).size,223)
 assert.equal(r.sintagmas,143);assert.equal(r.alineaciones.length,32)
 assert.equal(r.filas.length,223);assert.equal(Math.max(...r.filas.map(v=>v.niveles)),7)
 assert.ok(r.filas.every(v=>v.estado==='en formulación'&&v.niveles>0&&v.formulacion&&v.lema))
 assert.deepEqual(contrastar(analizar(referencia()),r),[])
 const id='oc.ergon.p03.funcion',gr='oc.ergon.libro1.10'
 g.nodes.set(gr,{key:gr,label:'Ocurrencia',props:{forma:'ἔργον',parrafo:27}})
 g.edges.set('gr',{from:gr,to:id,type:'ALINEADO_CON',props:{}})
 const a=analizar(g)
 assert.equal(a.locales.length,1);assert.deepEqual(contrastar(a,r),[])
 const entrada=[...g.edges].find(([,e])=>e.to===id)
 const revisar=()=>analizar(g).filas.find(v=>v.id===id).observacion
 g.edges.set('x',{from:entrada[1].from,to:entrada[1].from,type:'COMPLEMENTO',props:{}})
 assert.match(revisar(),/ciclo/)
 g.edges.set('x',{from:'sint.ergon.p01.sujeto',to:id,type:'COMPLEMENTO',props:{}})
 assert.match(revisar(),/múltiples/)
 g.edges.delete('x');g.nodes.get(id).props.lexemaId='otro'
 assert.match(revisar(),/lema/)
 g.edges.delete(entrada[0]);assert.match(revisar(),/rama/)
 assert.ok(contrastar(analizar(g),r).length)
 const m=simulacion(),q=recuperar(m)
 assert.deepEqual(q.faltas,[]);assert.equal(q.identificados,44)
 assert.equal(f.ocurrencias.length,19);assert.equal(f.interrogantes.length,9)
 assert.equal(f.evidencias.length,5);assert.equal(f.notas.length,6)
 assert.equal(new Set(puentes.map(x=>x[0])).size,9)
 for(const [h,s,n] of puentes){
  assert.ok(f.interrogantes.some(v=>v.id===h))
  assert.ok(arg.nucleos.find(v=>v.codigo===n)?.recortes.includes(s))
  assert.ok(textoII.some(v=>v.id==='EN.2.1.r'+s.slice(1)))
 }
 for(let i=0;i<50;i++)m.nodes.set('otro'+i,{key:'otro'+i,label:'Ensayo',props:{ambito:'disposicion_habituacion'}})
 assert.equal(recuperar(m).otros.length,50)
 m.nodes.delete('lex.grc.hexis');assert.ok(recuperar(m).faltas.length)
 assert.equal(hash(arg),analogia.revisionArgumentos)
 assert.deepEqual(arg.hipotesis.find(x=>x.id===analogia.hipotesis)?.recortes,analogia.contextos)
 assert.equal(hash(leer(analogia.imagen)),'fae89f7dc58cf95271604e591cc5e2ea9af6fda7a6a79652950579eea9358cc0')
 const c=guardia({query:s=>s})
 assert.equal(c.query('SELECT 1'),'SELECT 1')
 assert.throws(()=>c.query('DELETE FROM documentos'),/Operación/)
 return r
}
