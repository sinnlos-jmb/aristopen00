import {incorporarCierre} from './cierreII.js'
import {incorporarFichas} from './fichasII.js'
import {incorporarConexiones} from './conexionesII.js'
import {incorporarManifestaciones} from './manifestacionesII.js'
import {incorporarLecturas} from './lecturasII.js'
import {incorporarLexico} from './lexicoII.js'
import {incorporarArgumentos} from './argumentosII.js'
import {incorporarII} from './estructuraII.js'
// M2.8c · Proyección efímera. El grafo histórico y la biblioteca quedan intactos.
const exigir=(v,m)=>{if(!v)throw Error(m)}
const texto=(v,n=500)=>typeof v==='string'&&v.trim()&&v.length<=n
const codigo=v=>texto(v,160)&&/^[a-zA-Z0-9_.:-]+$/.test(v)
const uid=({book,p,ref})=>'parrafo:'+(book.id==='I'?p.number:ref)
const origenes=new Set(['Ficha','FAQ','Paseo','Parada','Nota','Interrogante','Pregunta','Parrafo','Subunidad','Nucleo','Concepto','Sentido','Manifestacion','Lexema','Sintagma','Ocurrencia','Proposicion'])
export function validarRemisiones(lista,mapa){
 exigir(Array.isArray(lista),'Falta la lista de remisiones')
 const ids=new Set(),evidencias=new Map(),pares=new Set()
 return lista.map(({id,desde,ref,rol,voz,estado,justificacion,evidencia})=>{
  const destino=mapa.refs.get(ref)
  exigir(codigo(id)&&!ids.has(id)&&codigo(desde)&&destino,'Remisión inválida o repetida · '+id)
  exigir(rol==='contraste'&&voz==='nuestra'&&estado==='propuesto'&&texto(justificacion,1200),'Revisá la atribución de '+id)
  ids.add(id)
  const v={id,desde,ref,rol,voz,estado,justificacion}
  if(evidencia!==undefined){
   const {id:k,gr_ancla,es_ancla}=evidencia
   exigir(codigo(k)&&destino.book.id==='II'&&/\p{Script=Greek}/u.test(gr_ancla),'Evidencia del II inválida')
   const ancla=(s,a)=>{
    exigir(texto(a)&&s.includes(a)&&s.indexOf(a)===s.lastIndexOf(a),'Ancla ausente o ambigua · '+k)
    return a
   }
   v.evidencia={id:k,gr_ancla:ancla(destino.p.gr,gr_ancla)}
   if(es_ancla!==undefined)v.evidencia.es_ancla=ancla(destino.p.es,es_ancla)
   const firma=JSON.stringify([ref,v.evidencia])
   exigir(!evidencias.has(k)||evidencias.get(k)===firma,'Evidencia contradictoria · '+k)
   evidencias.set(k,firma)
  }
  const par=JSON.stringify([desde,ref,v.evidencia?.id])
  exigir(!pares.has(par),'Destino duplicado · '+id)
  pares.add(par)
  return v
 })
}

export function proyectar(base,lib,datos){
 const {revision,revisiones:r,rutas,usos}=datos
 exigir(!lib.issues?.length,'Revisá las anclas de la biblioteca.')
 exigir(!base.revisiones&&base.revision===r.I&&base.textHash===r.textoI&&revision,'Cambió la edición del I. Recargá la aplicación.')
 exigir(!lib.avisoII&&lib.books.find(b=>b.id==='I')?.revision===r.textoI&&
  (lib.books.find(b=>b.id==='II')?.revision??null)===r.II,'Biblioteca incompleta o de otra revisión.')
 const mapa=lib.mapa,nodes=new Map(base.nodes),edges=new Map(base.edges)
 const indices=new Set(),tipos=new Set([...base.schema.relations,'REMITE_A','ANCLADA_EN','REFERENCIA_EN'])
 for(const e of edges.values())indices.add(JSON.stringify([e.from,e.type,e.to]))
 function unir(from,type,to,props={},paralela=false){
  exigir(nodes.has(from)&&nodes.has(to),'Extremo ausente · '+from+' / '+to)
  const par=JSON.stringify([from,type,to])
  if(!paralela&&indices.has(par))return
  indices.add(par)
  const key='en:'+edges.size
  exigir(!edges.has(key),'Arista repetida')
  edges.set(key,{key,from,type,to,props:{...props,id:key}})
  tipos.add(type)
 }
 function poner(key,label,props){
  const old=nodes.get(key)
  exigir(!old||old.label===label,'Colisión de identidad · '+key)
  nodes.set(key,{graphId:null,...old,key,label,props:{id:key,...old?.props,...props,uid:key}})
 }
 let notas=0
 for(const n of base.nodes.values()){
  if(n.label==='Nota'&&n.props.coleccion==='laterales'){
   exigir(n.props.revision_notas===r.notas,'Notas de otra edición')
   notas++
  }
  if(n.label==='Parrafo')exigir(mapa.get(n.key)?.book.id==='I'&&uid(mapa.get(n.key))===n.key,'Párrafo histórico desconocido')
 }
 exigir(notas,'Faltan las notas laterales')
 for(const id of ['I','II']){
  const book=lib.books.find(b=>b.id===id),key='libro:EN.'+id
  poner(key,'Libro',{id:'EN.'+id,libro:id==='I'?1:2,titulo:nodes.get(key)?.props.titulo||'Libro '+id,
   estado:id==='I'?'completo':book?'parcial':'solo índice',revision:book?.revision??null})
 }
 for(const item of mapa.refs.values()){
  const {book,p,ref}=item,key=uid(item),uno=book.id==='I'
  if(uno){
   const a=base.nodes.get(key)?.props
   exigir(a?.id===String(p.number)&&a.gr===p.gr&&a.es===p.es&&a.capitulo===p.chapter,'Texto distinto · '+ref)
  }
  poner(key,'Parrafo',{id:uno?String(p.number):ref,titulo:'EN '+book.id+' · §'+p.number,
   obra:'EN',libro:uno?1:2,numero:p.number,capitulo:p.chapter,ref,gr:p.gr,es:p.es,revision:book.revision})
  unir('libro:EN.'+book.id,'CONTIENE_PARRAFO',key)
 }
 const usados=new Set()
 for(const u of usos){
  const e=base.nodes.get(u.uid),row=mapa.refs.get(u.ref)
  exigir(e?.label==='Evidencia'&&!usados.has(u.uid)&&row?.book.id==='I'&&e.props.parrafo_local===row.p.number&&
   indices.has(JSON.stringify([u.uid,'ANCLADA_EN',uid(row)])),'Uso incompatible · '+u.uid)
  usados.add(u.uid)
  poner(u.uid,'Evidencia',{fuenteIdentidad:'SQL',evidenciaId:u.id,ref:u.ref,revision:r.textoI})
 }
 for(const p of rutas){
  const padre='paseo:'+p.id
  poner(padre,'Paseo',{id:p.id,titulo:p.titulo,revision:r.paseos})
  for(const [i,a] of p.paradas.entries()){
   const k='parada:'+p.id+':'+a.id,row=mapa.refs.get(a.ref),old=base.nodes.get(k)?.props
   exigir(row?.book.id==='I'&&(!old||old.parrafo===row.p.number&&old.orden===i+1&&old.padre===padre),'Parada incompatible · '+k)
   poner(k,'Parada',{id:p.id+':'+a.id,titulo:a.titulo,orden:i+1,ref:a.ref,revision:r.paseos})
   unir(padre,'RECORRE',k,{orden:i+1})
   unir(k,'REFERENCIA_EN',uid(row),{rol:'lectura'})
  }
 }
 // Resuelve tanto la referencia FAQ a unidad como la referencia a recorte.
 const destinos=new Map()
 for(const e of base.edges.values())if(['EN_PARRAFO','INCLUYE_PARRAFO'].includes(e.type)&&nodes.get(e.to)?.label==='Parrafo'){
  if(!destinos.has(e.from))destinos.set(e.from,new Set())
  destinos.get(e.from).add(e.to)
 }
 for(const e of base.edges.values()){
  if(e.type==='PASAJE_FAQ'){
   const ps=nodes.get(e.to)?.label==='Parrafo'?[e.to]:destinos.get(e.to)||[]
   for(const k of ps)unir(e.from,'REFERENCIA_EN',k,{rol:e.props.rol,fuente:e.to},true)
  }
  if(e.type==='TIENE_NOTA'&&nodes.get(e.from)?.label==='Parrafo')unir(e.to,'REFERENCIA_EN',e.from,{rol:'nota'})
 }
 const idsI=new Set(usos.map(u=>u.id))
 for(const v of validarRemisiones(datos.vinculos,mapa)){
  const {desde,ref,evidencia:e,id,...props}=v
  const target=uid(mapa.refs.get(ref))
  exigir(origenes.has(nodes.get(desde)?.label)&&desde!==target,'Revisá el origen de '+id)
  let to=target
  if(e){
   to='evidencia:EN:2:'+e.id
   exigir(!idsI.has(e.id)&&!base.nodes.has(to),'Identidad de evidencia ocupada')
   poner(to,'Evidencia',{...e,evidenciaId:e.id,obra:'EN',libro:2,parrafo_local:mapa.refs.get(ref).p.number,ref,revision:r.II})
   unir(to,'ANCLADA_EN',target)
  }
  unir(desde,'REMITE_A',to,{...props,vinculo:id,ref},true)
 }
 exigir(!!datos.estructuraII===!!r.estructuraII,'Falta la revisión de estructura')
 if(datos.estructuraII)incorporarII(datos.estructuraII,mapa,r,nodes,edges,unir)
 exigir(!!datos.argumentosII===!!r.argumentosII,'Falta la revisión de los argumentos de II.1')
 if(datos.argumentosII)incorporarArgumentos(datos.argumentosII,datos.estructuraII,r,nodes,unir)
 exigir(!!datos.lexicoII===!!r.lexicoII,'Falta la revisión léxica')
 if(datos.lexicoII)incorporarLexico(datos.lexicoII,datos.estructuraII,mapa,r,nodes,unir)
 exigir(!!datos.lecturasII===!!r.lecturasII,'Falta la revisión de lecturas')
 if(datos.lecturasII)incorporarLecturas(datos.lecturasII,datos.lexicoII,r,nodes,edges,unir)
 exigir(!!datos.manifestacionesII===!!r.manifestacionesII,'Falta la revisión de manifestaciones')
 if(datos.manifestacionesII)incorporarManifestaciones(datos,nodes,edges,unir)
 exigir(!!datos.conexionesII===!!r.conexionesII,'Falta la revisión de conexiones')
 if(datos.conexionesII){
  exigir(!datos.vinculos.length,'Hay otras remisiones entre libros')
  incorporarConexiones(datos,mapa,nodes,edges,unir,validarRemisiones)
 }
 exigir(!!datos.fichasII===!!r.fichasII,'Falta la revisión de fichas')
 if(datos.fichasII)incorporarFichas(datos,nodes,edges,unir)
 exigir(!!datos.cierreII===!!r.cierreII&&!!datos.notasII===!!r.cierreII,'Faltan el cierre o las notas del II')
 if(datos.cierreII)incorporarCierre(datos,mapa,nodes,edges,unir)
 const counts=new Map()
 for(const n of nodes.values())counts.set(n.label,(counts.get(n.label)||0)+1)
 return {...base,...(datos.cierreII?{cierreII:datos.cierreII,notasII:datos.notasII}:{}),...(datos.fichasII?{fichasII:datos.fichasII}:{}),...(datos.conexionesII?{conexionesII:datos.conexionesII}:{}),...(datos.manifestacionesII?{manifestacionesII:datos.manifestacionesII}:{}),...(datos.lecturasII?{lecturasII:datos.lecturasII}:{}),...(datos.lexicoII?{lexicoII:datos.lexicoII}:{}),...(datos.argumentosII?{argumentosII:datos.argumentosII}:{}),...(datos.estructuraII?{estructuraII:datos.estructuraII}:{}),nodes,edges,counts,revision,textHash:null,revisiones:r,scope:'EN',schema:{labels:[...counts.keys()].sort(),relations:[...tipos].sort()}}
}

export const ejemplosEN=[
 ['Comparar §1','MATCH (p:Parrafo) WHERE p.numero = 1 RETURN p.ref, p.capitulo, p.uid','El número es local. Cada libro aporta una fila si tiene texto.'],
 ['Leer el II',"MATCH (p:Parrafo) WHERE p.libro = 2 RETURN p.ref, p.capitulo, p.es",'Solo párrafos publicados.'],
 ['FAQ y pasajes','MATCH (f:FAQ)-[r:REFERENCIA_EN]->(p:Parrafo) RETURN f.titulo, r.rol, p.ref','Las referencias históricas de las FAQ conservan su destino.'],
 ['Paradas','MATCH (v:Paseo)-[:RECORRE]->(s:Parada)-[:REFERENCIA_EN]->(p:Parrafo) RETURN v.id, s.titulo, p.ref','Cada parada conserva su referencia de lectura.'],
 ['Notas del §51',"MATCH (p:Parrafo)-[:TIENE_NOTA]->(n:Nota) WHERE p.ref = 'EN:1:p51' RETURN p.ref, n.titulo",'Podés cambiar la referencia para buscar otras notas.'],
 ['Evidencias','MATCH (e:Evidencia)-[:ANCLADA_EN]->(p:Parrafo) RETURN e.evidenciaId, e.uid, p.ref','Una evidencia puede tener varios usos en núcleos diferentes.'],
 ['Contraste del deseo',"MATCH (f:Ficha)-[r:REMITE_A]->(e:Evidencia)-[:ANCLADA_EN]->(p:Parrafo) WHERE f.id = 'ficha:piloto.educacion-ciudad.deseo' AND p.libro = 2 RETURN f.id, r.rol, e.id, p.ref",'Un contraste propuesto no añade un fundamento a la hipótesis.'],
 ['Remisiones directas',"MATCH (x)-[r:REMITE_A]->(p:Parrafo) WHERE r.rol = 'contraste' RETURN x.uid, r.justificacion, p.ref",'Contrastes editoriales con el párrafo completo.']
].map(([title,query,guide])=>({title,query,guide}))
