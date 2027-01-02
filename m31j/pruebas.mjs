import {indiceNotasII} from './archivos/public/js/lab/notasII.js'
import {filtrar} from './archivos/public/js/lab/notasLaterales.js'
import {claveCierre,huellaCierre,consultasCierre} from './archivos/public/js/lab/cierreII.js'
import {claveFichas,huellaFichas,consultasFichas} from './archivos/public/js/lab/fichasII.js'
import {claveConexiones,huellaConexiones,consultasConexiones,tramoI} from './archivos/public/js/lab/conexionesII.js'
import {claveManifestaciones,huellaManifestaciones,validarManifestaciones,consultasManifestaciones} from './archivos/public/js/lab/manifestacionesII.js'
import {claveLecturas,huellaLecturas,validarLecturas,validarDestinos,consultasLecturas} from './archivos/public/js/lab/lecturasII.js'
import {claveLexico,huellaLexico,validarLexico,consultasLexico} from './archivos/public/js/lab/lexicoII.js'
import {capitulo} from '../m31c/lectura.mjs'
import {recuperar,analizar,contrastar,referencia} from '../m31e1/lexico.mjs'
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
export const arg=json('../m31d/argumentos.json')
export const lex=json('../m31e2/lexico.json'),lecturas=json('../m31f/lecturas.json'),payloadF=JSON.stringify(lecturas)
const procedencia=json('../m31e2/procedencia.json','782567ab94563c5c7a0d7586d8b8d468eb32b6c73877de67385823463743c3c2')
assert.equal(sha(payloadF),huellaLecturas)
assert.equal(sha(JSON.stringify(lex)),huellaLexico)
export const manifestaciones=json('../m31g/manifestaciones.json'),payloadG=JSON.stringify(manifestaciones)
assert.equal(sha(payloadG),huellaManifestaciones)
export const conexiones=json('../m31h/conexiones.json'),payloadH=JSON.stringify(conexiones)
assert.equal(sha(payloadH),huellaConexiones)
assert.deepEqual(conexiones.conexiones.map(({id,desde,ref,rol,voz,estado,justificacion,evidencia,origen})=>({id,desde,ref,rol,voz,estado,justificacion,evidencia,origen})),tag.contrastes)
export const fichas=json('../m31i2/fichas.json'),payloadI=JSON.stringify(fichas)
assert.equal(sha(payloadI),huellaFichas,'Documento de fichas modificado')
export const cierre=json('./cierre.json'),payload=JSON.stringify(cierre)
assert.equal(sha(payload),huellaCierre)
assert.equal(sha(JSON.stringify(edicion.notas)),cierre.revisionNotas)
assert.equal(sha(JSON.stringify(arg.preguntas)),cierre.revisionPreguntas)
export function cotejoJ(g){
 const es=[...g.edges.values()].filter(e=>e.props.revision===huellaCierre)
 assert.equal(es.length,48)
 assert.equal([...g.nodes.values()].filter(n=>n.props.revision===huellaCierre).length,5)
 assert(!es.some(e=>['FUNDAMENTADO_EN','PARAFRASEA','SE_APOYA_EN'].includes(e.type)))
 assert.deepEqual(g.notasII,edicion.notas)
 assert.deepEqual(g.cierreII,cierre)
 const t=consultasCierre.map(x=>ejecutar(x.query,g).total)
 assert.deepEqual(t,[2,2,5,12,5,2,2])
 for(const q of arg.preguntas){
  const k='interrogante:'+q.id,p=g.nodes.get(k).props
  assert.equal(p.pregunta,q.pregunta)
  assert.equal(p.estado,'abierta')
  assert.equal(es.filter(e=>e.type==='ORGANIZA_PREGUNTA'&&e.to===k&&e.props.rol==='principal').length,1)
  assert.equal(es.filter(e=>e.from===k&&e.type==='SE_RETOMA_EN').length,1)
 }
 const q11='interrogante:EN.2.1.q11'
 assert.match(g.nodes.get(q11).props.retomar,/^F08 .*H06$/)
 for(const k of ['ficha.adquisicion.virtud_etica','hipotesis:EN.2.1.h06'])assert(es.some(e=>e.from===q11&&e.to===k))
 for(const [i,n] of edicion.notas.entries()){
  const k='nota:'+n.id
  assert.equal(g.nodes.get(k).props.texto,n.texto)
  assert.deepEqual(es.filter(e=>e.to===k).map(e=>g.nodes.get(e.from).label),['Parrafo','Ficha','Nucleo','Subunidad','Ocurrencia'])
  assert(es.some(e=>e.from===k&&e.to==='parrafo:'+n.ref))
 }
 console.log('OK · 2 notas originales · 12 preguntas abiertas · 3 ejes · 5 cruces · Q11 en F08 y H06 · consultas '+t.join('/'))
 console.log('OK · 25 recortes, 35 proposiciones y 12 recorridos cubiertos · 13 lecturas y 4 manifestaciones abiertas · II.2 recupera Q04 y Q06')
}
export function cotejoI2(g,real=true){
 const nuevas=[...g.edges.values()].filter(e=>e.props.revision===huellaFichas)
 assert.equal(nuevas.length,129)
 assert.equal([...g.nodes.values()].filter(n=>n.props.revision===huellaFichas).length,11)
 assert.equal(g.counts.get('Ficha'),20)
 assert.equal(g.counts.get('Articulacion'),19)
 const contar=t=>[...g.edges.values()].filter(e=>e.type===t)
 assert.equal(contar('SUBFICHA').length,12)
 assert.equal(contar('ADAPTA').length,2)
 assert.equal(contar('RELACION_EDITORIAL').length,13)
 assert.equal(new Set(nuevas.filter(e=>e.type==='REMITE_A_CONEXION').map(e=>e.to)).size,16)
 assert(!nuevas.some(e=>['FUNDAMENTADO_EN','PARAFRASEA'].includes(e.type)))
 const t=consultasFichas.map(q=>ejecutar(q.query,g).total)
 assert.deepEqual(t,[4,3,9,16,5,6,2,1])
 const pares=new Set(contar('REMITE_A_NUCLEO').filter(e=>g.nodes.get(e.from).label==='Ficha').map(e=>e.from+'|'+e.to))
 assert.equal(pares.size,28)
 const p=g.nodes.get('ficha.actividad.disposicion')
 assert(p?.props.problema&&p.props.interpretacion&&!Object.hasOwn(p.props,'subficha'))
 const deseo='ficha:piloto.educacion-ciudad.deseo'
 assert.equal(contar('USA_ARTICULACION').filter(e=>e.from===deseo).length,4)
 assert.equal(contar('SUBFICHA').filter(e=>e.to===deseo).length,2)
 const hijos=contar('SUBFICHA').map(e=>e.to)
 assert.equal(new Set(hijos.filter((k,i)=>hijos.indexOf(k)!==i)).size,4)
 if(real)assert(g.nodes.size===3638&&g.edges.size===11262)
 console.log('OK · 20 fichas · 12 SUBFICHA · 4 con varios padres · 13 relaciones editoriales · 2 adaptaciones · 28 pares ficha–núcleo')
 console.log('OK · 19 articulaciones · 11 preguntas recuperadas · 16 remisiones · consultas '+t.join('/'))
}
function ensayoI2({bh,dh,I}){
 const b=structuredClone(bh),lib={books:[I,II],mapa:lector.mapaLectura([I,II])}
 const demo=json('../m31i2/piloto.json')
 for(const n of demo.nodes)b.nodes.set(n.key,n)
 for(const [i,e] of demo.edges.entries()){
  const key='piloto:'+i
  b.edges.set(key,{...e,key,props:e.props||{}})
 }
 const previo=proyectar(b,lib,dh),revisiones={...dh.revisiones,fichasII:huellaFichas}
 const completo={...dh,fichasII:fichas,revisiones,revision:sha(JSON.stringify(revisiones))}
 const copia=structuredClone(b),g=proyectar(b,lib,completo)
 assert.deepEqual(b,copia)
 assert.notEqual(g.revision,previo.revision)
 assert.equal(g.nodes.size-previo.nodes.size,11)
 assert.equal(g.edges.size-previo.edges.size,129)
 for(const [k,n] of previo.nodes)assert.deepEqual(g.nodes.get(k),n)
 for(const [k,e] of previo.edges)assert.deepEqual(g.edges.get(k),e)
 cotejoI2(g,false);cotejoH(g)
 for(const cambiar of [z=>z.fichasII.fichas[0].conexiones.push('C12'),z=>z.fichasII.revisionI='otra',z=>z.fichasII.fichas[3].articulaciones[0].miembros[0].codigo='P35',z=>z.fichasII.fichas[8].key='ficha.ergon.texto',z=>z.fichasII.relaciones[1].hacia='F09',z=>z.fichasII.relaciones[1].desde='F07',z=>z.fichasII=null,z=>z.revisiones.fichasII='otra']){
  const z=structuredClone(completo);cambiar(z);assert.throws(()=>proyectar(b,lib,z))
 }
 for(const key of ['horizonte:h_ejercicio_adquisicion','ficha.ergon.texto']){
  const mal=structuredClone(b);mal.nodes.delete(key);assert.throws(()=>proyectar(mal,lib,completo))
 }
 return {b,completo}
}

export function cotejoH(g){
 const es=[...g.edges.values()].filter(e=>e.props.revision===huellaConexiones)
 assert.equal(es.length,66)
 assert(es.every(e=>e.props.voz==='nuestra'&&e.props.estado==='propuesto'&&e.type!=='FUNDAMENTADO_EN'))
 assert.equal([...g.nodes.values()].filter(n=>n.props.revision===huellaConexiones&&n.label==='Conexion').length,16)
 const rem=es.filter(e=>e.type==='REMITE_A')
 assert.equal(rem.length,16)
 assert.equal(new Set(rem.map(e=>e.to)).size,10)
 for(const e of rem)assert.equal(g.nodes.get(e.to).props.revision,huellaManifestaciones)
 const totales=consultasConexiones.map(q=>ejecutar(q.query,g).total)
 assert.deepEqual(totales,[16,2,2,1,3,1,5])
 console.log('OK · 16 conexiones · 15 párrafos de I · 10 recortes de II · dos apoyos del deseo · consultas '+totales.join('/'))
}
function ensayoH(base,anterior,raw){
 const bh=structuredClone(base)
 const orig=[...new Map(tag.contrastes.map(x=>[x.desde,x.origen])).entries()].sort((a,b)=>+a[0].slice(8)-b[0].slice(8))
 let texto=raw,cap=1
 for(const [key,o] of orig){
  if(cap!==o.capitulo){cap=o.capitulo;texto+='\n'+cap}
  const numero=Number(key.slice(8))
  texto+='\n'+JSON.stringify({parrafo_nro:numero})+'\nEnsayo\n'+o.gr
  bh.nodes.set(key,{key,label:'Parrafo',props:{id:String(numero),es:'Ensayo',gr:o.gr,capitulo:cap}})
 }
 const I={...lector.parseBook(texto),revision:sha(texto)}
 bh.textHash=I.revision
 const hlib={books:[I,II],mapa:lector.mapaLectura([I,II])}
 const deseo='proposicion:ensayo'
 bh.nodes.set(deseo,{key:deseo,label:'Proposicion',props:{id:'prop.deseo.09'}})
 for(const key of ['uno','dos']){
  bh.nodes.set(key,{key,label:'Evidencia',props:{ancla:key}})
  bh.edges.set(key,{key,from:deseo,to:key,type:'FUNDAMENTADO_EN',props:{}})
 }
 const dg={...anterior,revisiones:{...anterior.revisiones,textoI:I.revision}}
 dg.revision=sha(JSON.stringify(dg.revisiones))
 const dh={...dg,conexionesII:conexiones,revisiones:{...dg.revisiones,conexionesII:huellaConexiones}}
 dh.revision=sha(JSON.stringify(dh.revisiones))
 const antes=proyectar(bh,hlib,dg),gh=proyectar(bh,hlib,dh)
 assert.equal(gh.nodes.size-antes.nodes.size,16);assert.equal(gh.edges.size-antes.edges.size,66)
 cotejoH(gh)
 assert.deepEqual([...gh.edges.values()].filter(x=>x.type==='FUNDAMENTADO_EN'),[...antes.edges.values()].filter(x=>x.type==='FUNDAMENTADO_EN'))
 for(const change of [v=>v.origen.gr+=' α',v=>v.estado='confirmado',v=>v.origen.ref='EN:1:p1',v=>v.nucleo='N06',v=>v.proposicion='P11',v=>v.hipotesis='EN.2.1.h06',v=>v.evidencia.es_ancla='Otra',v=>v.recorte='S20']){
  const bad=structuredClone(dh);change(bad.conexionesII.conexiones[0]);assert.throws(()=>proyectar(bh,hlib,bad))
 }
 const mal=structuredClone(bh)
 mal.edges.delete('uno');assert.throws(()=>proyectar(mal,hlib,dh),/apoyos/)
 assert.throws(()=>tramoI('λόγος λόγος','λόγος'))
 assert.throws(()=>tramoI('πολιτείας','πολιτεία'))
 assert.throws(()=>proyectar(bh,hlib,{...dh,conexionesII:null}))
 return {bh,dh,texto,I}
}

export function cotejoG(g){
 const es=[...g.edges.values()].filter(e=>e.props.revision===huellaManifestaciones)
 const ns=[...g.nodes.values()].filter(n=>n.props.revision===huellaManifestaciones)
 assert.equal(ns.length,69)
 assert.equal(es.length,361)
 const evid=ns.filter(n=>n.label==='Evidencia')
 assert.equal(evid.length,22)
 const enlaces=es.filter(e=>e.type==='FUNDAMENTADO_EN'&&g.nodes.get(e.from)?.label==='Nucleo')
 assert.equal(enlaces.length,27)
 assert.equal(new Set(enlaces.map(x=>x.to)).size,22)
 for(const n of evid){
  const s=g.nodes.get('subunidad:'+n.props.subunidad)
  assert.equal(s.props.gr,n.props.gr_ancla);assert.equal(s.props.es,n.props.es_ancla)
  assert(es.some(e=>e.from===n.key&&e.type==='ANCLADA_EN'&&e.to==='parrafo:'+n.props.ref))
 }
 for(const m of ns.filter(n=>n.label==='Manifestacion')){
  const dest=es.filter(e=>e.from===m.key)
  for(const tipo of ['TIENE_ANCLA','EN_PROPOSICION','FUNDAMENTADO_EN'])assert.equal(dest.filter(x=>x.type===tipo).length,1)
  assert.equal(g.nodes.get(m.props.marca).props.forma,m.props.ancla)
  if(m.props.baseLexica==='abierta')assert(!dest.some(e=>['TIENE_SENTIDO','MANIFIESTA','SENTIDO_CONTEXTUAL'].includes(e.type)))
 }
 const rs=es.filter(e=>e.type==='RELACION_CONTEXTUAL')
 assert.equal(rs.length,33)
 for(const e of rs)assert.equal(g.nodes.get(e.from).props.nucleo,g.nodes.get(e.to).props.nucleo)
 assert.equal(es.filter(e=>e.type==='TIENE_SENTIDO').length,20)
 assert.equal(es.filter(e=>e.type==='SENTIDO_CONTEXTUAL').length,2)
 assert(es.every(e=>!['Hipotesis','Lectura','Premisa','Nexo'].includes(g.nodes.get(e.from).label)))
 const totales=consultasManifestaciones.map(c=>ejecutar(c.query,g).total)
 assert.deepEqual(totales,[47,33,2,2,3,4,4,9,4])
 console.log('OK · 47 manifestaciones · 33 relaciones · 22 evidencias / 27 usos · consultas '+totales.join('/'))
}

export function verificarI(g){
 const r=recuperar(g),v=analizar(g)
 assert.equal(r.identificados,44)
 assert.deepEqual(r.faltas,[])
 assert.deepEqual(contrastar(v,analizar(referencia())),[])
 assert.equal(v.locales.length,164)
 const extra=new Set(r.otros.map(x=>x.id))
 assert.equal(extra.size,50)
 for(const [version,filas] of Object.entries(procedencia)){
  for(const [id,desde] of filas){
   const key='horizonte:'+id,n=g.nodes.get(key)
   assert(extra.delete(key)&&n?.label==='Interrogante'&&n.props.desde===desde&&n.props.pregunta,version+' · '+id)
   assert([...g.edges.values()].some(e=>e.from==='nucleo:'+desde&&e.to===key&&e.type==='ABRE_PREGUNTA'),key)
  }
 }
 assert.equal(extra.size,0)
 console.log('OK · 94 nodos · 44 originales + 50 preguntas de M2.6a/b/c/d y M2.7a.4/b.1 · 164 + 223 ocurrencias históricas')
}
function marcas(){
 const cap=capitulo(),t=[...lex.ocurrencias,...lex.sintagmas]
 const coincide=(x,forma)=>t.filter(v=>v.ref===x.parrafo&&v.gr[0]===x.desde&&v.forma===forma).length===1
 assert.equal(cap.marcas.length,84)
 for(const x of cap.marcas)assert(coincide(x,x.completa),x.completa)
 for(const x of cap.sintagmas)assert(coincide(x,x.frase),x.frase)
 for(const b of cap.busquedas)for(const x of b.usos)assert(coincide(x,x.forma),x.forma)
 for(const l of ['ἦθος','τέλος','τέλειος','πρᾶξις','νόμος','ψυχή','ὄρεξις','εὐδαιμονία'])assert(!lex.ocurrencias.some(o=>o.lema===l))
 const polis=lex.ocurrencias.filter(x=>x.lema==='πολιτεία')
 assert.deepEqual(polis.map(v=>v.forma),['πολιτεία','πολιτείας'])
 assert.equal(polis[1].gr[0]-a.recortes[13].gr[0],70)
}
export function cotejoLex(g){
 assert.equal(g.revisiones.lexicoII,huellaLexico)
 const counts=consultasLexico.map(q=>ejecutar(q.query,g).total)
 assert.deepEqual(counts.slice(0,6),[2,3,7,2,10,2])
 assert(counts[6]>=2)
 for(const o of lex.ocurrencias){
  const k=g.nodes.get(o.id)?.props.lexemaId
  assert.equal(g.nodes.get(k)?.props.lema.normalize('NFC'),o.lema)
  if(o.lema==='ἕξις')assert.equal(k,'lex.grc.hexis')
 }
 const nuevos=[...g.nodes.values()].filter(n=>n.props.revision===huellaLexico)
 const lemas=nuevos.filter(n=>n.label==='Lexema').length
 assert.equal(nuevos.length,148+lemas)
 assert.equal(new Set(lex.ocurrencias.map(x=>g.nodes.get(x.id).props.lexemaId)).size,74)
 assert.equal([...g.edges.values()].filter(e=>g.nodes.get(e.from)?.props.revision===huellaLexico&&e.props.revision!==huellaLecturas&&e.props.revision!==huellaCierre).length,300)
 return lemas
}
assert.equal(sha(JSON.stringify(arg)),huellaArgumentos,'Documento de argumentos modificado')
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
 assert(!es.some(e=>e.type==='FUNDAMENTADO_EN'&&e.props.revision!==huellaManifestaciones&&(e.to.includes('EN.2.1.')||e.from.includes('EN.2.1.'))))
 assert.equal(es.filter(e=>e.type==='PASA_POR'&&g.nodes.get(e.to).props.id==='EN.2.1.p24').length,1)
 assert.equal(es.filter(e=>g.nodes.get(e.from)?.label==='Nucleo'&&e.type==='CONTIENE_PROPOSICION'&&e.to==='proposicion:EN.2.1.p32').length,2)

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
export function cotejoF(g){
 const es=[...g.edges.values()].filter(e=>e.props.revision===huellaLecturas)
 assert.equal(es.length,248)
 assert(es.every(e=>g.nodes.get(e.from)?.props.revision===huellaLexico))
 for(const v of lecturas.lecturas){
  const local=es.filter(e=>e.from===v.id)
  if(v.estado==='léxica')assert.equal(local.length,0)
  if(v.estado==='abierta')assert(!local.some(e=>e.type==='TIENE_SENTIDO'))
  if(v.sentido)assert(local.some(e=>e.to===v.sentido&&e.type===(v.estado==='directa'?'TIENE_SENTIDO':'SENTIDO_CONTEXTUAL')))
  if(v.funcion)assert(local.some(e=>e.to===v.funcion&&e.type==='RUTA_FUNCIONAL'))
 }
 const totales=consultasLecturas.map(c=>ejecutar(c.query,g).total)
 assert(totales[1]>=2)
 assert.deepEqual(totales.filter((v,i)=>i!==1),[1,10,8,6,25,13,5])
 console.log('OK · lecturas 45 directas / 39 contextuales / 13 abiertas / 51 léxicas · 248 aristas · consultas '+totales.join('/'))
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
 const conArg=await leer()
 docs.set(claveLexico,lex)
 const datos=await leer()
 assert.notEqual(datos.revision,conArg.revision)
 marcas()
 for(const f of [t=>t.ocurrencias[0].gr[0]++,t=>t.ocurrencias[0].es[1]++,t=>t.ocurrencias.find(x=>x.forma==='πολιτείας').gr[1]--,t=>t.ocurrencias.reverse(),t=>t.sintagmas[0].miembros=[],t=>t.revisionTexto='otra',t=>t.ocurrencias[0].ref='EN:1:p1']){
  const d=structuredClone(lex);f(d);assert.throws(()=>validarLexico(d,a,mapa,datos.revisiones))
 }
 assert.notEqual(datos.revision,previa.revision)
 for(const f of [d=>d.nexos[0].desde.push('H06'),d=>d.nucleos[1].codigo='N01',d=>d.proposiciones[0].recorte='S26',d=>d.lecturas[0].estado='preferente',d=>d.hipotesis[5].voz='Aristóteles',d=>d.nexos[5].desde=['P11','P11'],d=>d.revisionTexto='vieja']){
  const d=structuredClone(arg);f(d);assert.throws(()=>validarArgumentos(d,a,datos.revisiones))
 }
 const nodes=new Map(),edges=new Map(),D={}
 const put=(key,label,props)=>nodes.set(key,{key,label,props})
 put('lex.grc.hexis','Lexema',{lema:'ἕξις',idioma:'grc'})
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
 for(const [uid,titulo] of Object.entries(json('../m31h/catalogo.json'))){
  const sentido=uid.startsWith('sentido:')
  const conceptoId=sentido?uid.slice(8,uid.lastIndexOf(':')):uid.slice(9)
  put(uid,sentido?'Sentido':'Concepto',{uid,conceptoId,titulo})
  if(sentido)edges.set(uid,{key:uid,from:'concepto:'+conceptoId,to:uid,type:'REGISTRA_SENTIDO',props:{}})
 }
 const copia=structuredClone(base)
 const g=proyectar(base,lib,datos)
 // Este ensayo aísla el catálogo de la consulta HTTP del servidor simulado.
 const df={...datos,lecturasII:lecturas,revisiones:{...datos.revisiones,I:lecturas.revisionI,lecturasII:huellaLecturas}}
 df.revision=sha(JSON.stringify(df.revisiones))
 const bf={...base,revision:df.revisiones.I}
 const gf=proyectar(bf,lib,df)
 assert.equal(gf.nodes.size,g.nodes.size)
 assert.equal(gf.edges.size-g.edges.size,248)
 const dg={...df,manifestacionesII:manifestaciones,revisiones:{...df.revisiones,manifestacionesII:huellaManifestaciones}}
 dg.revision=sha(JSON.stringify(dg.revisiones))
 const hh=ensayoH(bf,dg,raw)
 const ii=ensayoI2(hh)
 const jl={books:[hh.I,II],mapa:lector.mapaLectura([hh.I,II])}
 jl.passages=validarEstructura(a,jl.mapa,II.revision)
 const ji=proyectar(ii.b,jl,ii.completo),versiones={...ii.completo.revisiones,cierreII:huellaCierre}
 const dj={...ii.completo,cierreII:cierre,notasII:edicion.notas,revisiones:versiones,revision:sha(JSON.stringify(versiones))}
 const baseNotas={revision:dj.revisiones.notas,notas:[],usos:[],destinos:{}}
 const indice=await indiceNotasII(baseNotas,II,async()=>Response.json(dj))
 assert.equal(baseNotas.notas.length,0)
 assert.equal(filtrar(indice,'','βουλημα')[0].id,edicion.notas[0].id)
 assert.equal(filtrar(indice,'','εξις')[0].id,edicion.notas[1].id)
 await assert.rejects(indiceNotasII(baseNotas,{...II,revision:'obsoleta'},async()=>Response.json(dj)))
 await assert.rejects(indiceNotasII(baseNotas,{...II},async()=>new Response(null,{status:409})))
 const copiaJ=structuredClone(dj),gj=proyectar(ii.b,jl,dj)
 assert.deepEqual(dj,copiaJ)
 assert.equal(gj.nodes.size-ji.nodes.size,5)
 assert.equal(gj.edges.size-ji.edges.size,48)
 assert.notEqual(gj.revision,ji.revision)
 for(const [k,e] of ji.edges)assert.deepEqual(gj.edges.get(k),e)
 for(const [k,n] of ji.nodes)if(n.label!=='Interrogante'||n.props.unidad!=='EN.2.1')assert.deepEqual(gj.nodes.get(k),n)
 cotejoJ(gj);cotejoI2(gj,false);cotejoH(gj);cotejoG(gj);cotejoF(gj);cotejoLex(gj);cotejo(gj,jl)
 for(const f of [d=>d.notasII.pop(),d=>d.notasII[0].ref='EN:1:p2',d=>d.notasII[1].ancla='ἔθος',d=>d.cierreII.rutas[0].ejes=['x'],d=>d.cierreII.rutas.pop(),d=>d.cierreII.rutas[10].retomar='Futura ficha',d=>d.cierreII.rutas[3].siguiente='II.3',d=>d.cierreII.rutas[0].ficha='F09',d=>d.revisiones.cierreII='distinta',d=>d.cierreII=null]){
  const z=structuredClone(dj);f(z);assert.throws(()=>proyectar(ii.b,jl,z))
 }
 const inv=structuredClone(ii.b);inv.nodes.set('nota:EN.2.nota.hexis',{label:'Nota',props:{}});assert.throws(()=>proyectar(inv,jl,dj),/ocupada/)
 const gg=proyectar(bf,lib,dg)
 assert.equal(gg.nodes.size-gf.nodes.size,69)
 assert.equal(gg.edges.size-gf.edges.size,361)
 cotejoG(gg);cotejoF(gg);cotejoLex(gg);cotejo(gg,lib)
 for(const f of [z=>z.relaciones[0].a=z.manifestaciones.at(-1).id,z=>z.relaciones[0].familia='otra',z=>z.relaciones[0].voz='textual',
  z=>z.relaciones[0].proposiciones=['H06'],z=>z.manifestaciones[0].ancla='otra',z=>z.manifestaciones[0].marca=z.manifestaciones[1].marca,
  z=>z.manifestaciones.find(m=>m.lectura==='abierta').sentido='ejercicio',z=>z.evidencias.pop(),z=>z.revisionLecturas='otra']){
  const doc=structuredClone(manifestaciones);f(doc);assert.throws(()=>proyectar(bf,lib,{...dg,manifestacionesII:doc}))
 }
 assert.throws(()=>validarManifestaciones(manifestaciones,arg,lex,lecturas,dg.revisiones,{}))
 const choque=structuredClone(bf)
 choque.nodes.set('evidencia:EN.2.1.s22',{label:'Evidencia',props:{}})
 assert.throws(()=>proyectar(choque,lib,dg),/ocupada/)
 assert.throws(()=>proyectar(bf,lib,{...dg,manifestacionesII:null}))
 cotejoLex(gf);cotejo(gf,lib)
 for(const f of [z=>z.lecturas.reverse(),z=>z.revisionLexico='otra',z=>z.revisionI='otra',z=>z.lecturas[0].sentido='sentido:estatico:hexis:posesion',z=>z.lecturas[0].estado='abierta',z=>z.lecturas[0].funcion='concepto:estatico:arete']){
  const z=structuredClone(lecturas);f(z);assert.throws(()=>validarLecturas(z,lex,df.revisiones))
 }
 for(const id of ['concepto:funcional:actividad','sentido:estatico:hexis:disposicion','concepto:estatico:ethos']){
  const m=structuredClone(bf);m.nodes.delete(id);assert.throws(()=>proyectar(m,lib,df))
 }
 const mal=structuredClone(bf);mal.edges.delete('sentido:estatico:hexis:disposicion')
 assert.throws(()=>proyectar(mal,lib,df))
 assert.throws(()=>proyectar(bf,lib,{...df,lecturasII:null}))
 const ocupadoII=structuredClone(base)
 ocupadoII.nodes.set('nucleo:EN.2.1.n01',{key:'nucleo:EN.2.1.n01',props:{},label:'Nucleo'})
 assert.throws(()=>proyectar(ocupadoII,lib,datos),/ocupada/)
 const antes=proyectar(base,lib,previa)
 const anterior=proyectar(base,lib,conArg)
 assert.equal(anterior.nodes.size-antes.nodes.size,89)
 assert.equal(anterior.edges.size-antes.edges.size,333)
 assert.equal(g.edges.size-anterior.edges.size,300)
 assert.equal(cotejoLex(g),73)
 for(const [k,label,props] of [[lex.ocurrencias[0].id,'Ocurrencia',{}],['lex.grc.otro','Lexema',{lema:'ἕξις',idioma:'grc'}]]){
  const m=structuredClone(base);m.nodes.set(k,{key:k,label,props})
  assert.throws(()=>proyectar(m,lib,datos))
 }
 assert.throws(()=>proyectar(base,lib,{...datos,lexicoII:null}))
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
  const nueva=await cargarConjunta(bf,{repo:{libroTagueado:()=>'I'}},new AbortController().signal,url=>url.includes('/consulta/EN')?Response.json(df):mock(url))
  const instalada=await cargarConjunta(bf,{repo:{libroTagueado:()=>'I'}},new AbortController().signal,url=>url.includes('/consulta/EN')?Response.json(dg):mock(url))
  const conH=await cargarConjunta(ii.b,{repo:{libroTagueado:()=>'I'}},new AbortController().signal,url=>{
   if(url==='/api/biblioteca')return Response.json({obra:'EN',libros:[lector.indiceLibro(hh.I,hh.I.revision,'completo'),lector.indiceLibro(II,II.revision,'parcial')]})
   if(url.includes('/texto/'))return new Response(hh.texto,{headers:{'X-Texto-SHA256':hh.I.revision}})
   if(url.includes('/consulta/EN'))return Response.json(dj)
   return mock(url)
  })
  cotejoJ(conH.graph)
  const qr=ejecutar(consultasCierre[2].query,conH.graph)
  const ctxJ=prepareFreeQuestion(conH.graph,{...qr,baseNodes:new Set(qr.nodes.map(n=>n.key)),baseEdges:new Set()},'Notas',[]).context
  assert.match(ctxJ,/Ágora/);assert.match(ctxJ,/EN:2:p4/)
  cotejoH(conH.graph);cotejoI2(conH.graph,false)
  const qi=ejecutar(consultasFichas[1].query,conH.graph)
  assert.match(prepareFreeQuestion(conH.graph,{...qi,baseNodes:new Set(qi.nodes.map(n=>n.key)),baseEdges:new Set()},'Fichas',[]).context,/RETOMA_PREGUNTA/)
  const qh=ejecutar(consultasConexiones[2].query,conH.graph)
  const ch=prepareFreeQuestion(conH.graph,{...qh,baseNodes:new Set(qh.nodes.map(n=>n.key)),baseEdges:new Set()},'C12',[]).context
  assert.match(ch,/EXAMINA_HIPOTESIS/);assert.match(ch,/tercer fundamento/);assert.match(ch,/EN:1:p51/)
  for(let i=1;i<=4;i++)assert.equal(referencias(conH.graph,'parrafo:EN:2:p'+i).length-referencias(instalada.graph,'parrafo:EN:2:p'+i).length,[5,5,0,8][i-1])
  cotejoG(instalada.graph)
  const qg=ejecutar(consultasManifestaciones[4].query,instalada.graph)
  const cg=prepareFreeQuestion(instalada.graph,{...qg,baseNodes:new Set(qg.nodes.map(n=>n.key)),baseEdges:new Set()},'N03',[]).context
  assert.match(cg,/RELACION_CONTEXTUAL/);assert.match(cg,/propuesto/);assert.match(cg,/EN:2:p2/)
  assert.equal(referencias(instalada.graph,'parrafo:EN:2:p4').length,14)
  cotejoF(nueva.graph)
  const consulta=ejecutar(consultasLecturas[0].query,nueva.graph)
  const ctx=prepareFreeQuestion(nueva.graph,{...consulta,baseNodes:new Set(consulta.nodes.map(t=>t.key)),baseEdges:new Set()},'S22',[]).context
  assert.match(ctx,/FORMA_DISPOSICION/);assert.match(ctx,/EN:2:p4/)
  const prueba=await cargar(mock)
  cotejo(prueba.graph,prueba.lib);cotejoLex(prueba.graph)
  assert.equal(referencias(prueba.graph,'parrafo:EN:2:p4').length,7)
  const parcial=ejecutar("MATCH (x:Nexo) WHERE x.id = 'EN.2.1.n06.1' RETURN x.tipo",prueba.graph)
  const dialogo=op=>prepareFreeQuestion(prueba.graph,{...op,baseNodes:new Set(op.nodes.map(t=>t.key)),baseEdges:new Set()},'Explicar',[]).context
  assert.match(dialogo(ejecutar(consultasLexico[3].query,prueba.graph)),/πολιτείας/)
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
 docs.delete(claveLexico)
 docs.delete(claveEstructura)
 const previo=await leer(),sin=proyectar(base,lib,previo)
 assert.notEqual(datos.revision,previo.revision)
 assert.equal(antes.nodes.size-sin.nodes.size,33)
 assert.equal(antes.edges.size-sin.edges.size,58)
 docs.set(claveFichas,fichas)
 await assert.rejects(leer(),e=>e.code==='EDICION_DISTINTA')
 docs.delete(claveFichas)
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
 docs.set(claveLexico,{...lex,ocurrencias:[]})
 await consultar({query:{}},res);assert.equal(status,409)
 docs.set(claveLexico,lex)
 await consultar({query:{revision:conArg.revision}},res);assert.equal(status,409)
 await consultar({query:{revision:previa.revision}},res);assert.equal(status,409)
 status=200;await consultar({query:{revision:datos.revision}},res);assert.equal(status,200)
 docs.set(claveLecturas,{...lecturas,lecturas:[]})
 await consultar({query:{}},res);assert.equal(status,409)
 docs.set(claveLecturas,lecturas)
 await assert.rejects(leer(),e=>e.code==='EDICION_DISTINTA') // I simulado sin el catálogo editorial
 docs.delete(claveLecturas)
 docs.set(claveManifestaciones,manifestaciones);status=200
 await consultar({query:{}},res);assert.equal(status,409)
 docs.delete(claveManifestaciones)
 docs.set(claveConexiones,conexiones);status=200
 await consultar({query:{}},res);assert.equal(status,409)
 docs.delete(claveConexiones)
 docs.set(claveCierre,cierre)
 await assert.rejects(leer(),e=>e.code==='EDICION_DISTINTA')
 docs.delete(claveCierre)
 assert.equal(abiertas,0)
 console.log('OK · 6 núcleos, 35 paráfrasis, 4 premisas, 19 nexos, 6 hipótesis, 4 lecturas, 12 preguntas, 3 tratamientos y 9 consultas nuevas')
 console.log('OK · II.1 · 6 momentos, 25 recortes, 50 anclas, dos §1, Árboles, 4 consultas, ruta S2, colisiones y 409 · servidor y DB simulados')
 console.log('OK · 84 posiciones, S14 corregida, 138 ocurrencias, 74 lemas, 10 sintagmas, 7 consultas y 300 aristas léxicas')
 return {g,lib}
}
