import {normalizeWithOffsets} from '../reader/text.js'
export const claveConexiones='biblioteca.EN.2.1.conexiones.v1'
export const huellaConexiones='050de4b7313b82b6e362e2ed5995d2daa59a8a0b5c9519f935278748022b3f6d'
const ok=(v,t)=>{if(!v)throw Error('Conexiones I–II · '+t)}
export function tramoI(gr,ancla){
 const {value,offsets}=normalizeWithOffsets(gr),q=normalizeWithOffsets(ancla).value
 const i=value.indexOf(q)
 ok(q&&i>=0&&i===value.lastIndexOf(q),'ancla ausente o ambigua · '+ancla)
 const inicio=offsets[i]
 let fin=offsets[i+q.length-1]+1
 while(fin<gr.length&&/\p{M}/u.test(gr[fin]))fin++
 ok(!/[\p{L}\p{M}]/u.test(gr[inicio-1]||'')&&!/[\p{L}\p{M}]/u.test(gr[fin]||''),'ancla parcial · '+ancla)
 return [inicio,fin]
}
export function validarConexiones(doc,datos,mapa,validarRemisiones){
 const {argumentosII:a,manifestacionesII:m,revisiones:r}=datos
 ok(r.conexionesII===huellaConexiones&&doc?.estado==='publicado'&&doc.version===1&&doc.unidad===a?.unidad&&
 doc.revisionI===r.I&&doc.revisionII===r.II&&doc.revisionManifestaciones===r.manifestacionesII&&m?.unidad===doc.unidad,'edición incompatible')
 const cs=doc.conexiones
 ok(cs.length===16&&new Set(cs.map(c=>c.desde)).size===15&&new Set(cs.map(c=>c.recorte)).size===10,'cobertura')
 validarRemisiones(cs,mapa)
 for(const [idx,c] of cs.entries()){
  const num=String(idx+1).padStart(2,'0'),b=mapa.get(c.desde),id='EN.2.1.r'+c.recorte.slice(1)
  ok(c.codigo==='C'+num&&c.id==='II1.c'+num&&c.hipotesis===({C12:'prop.deseo.09',C14:'EN.2.1.h06'})[c.codigo],'identidad o hipótesis '+c.id)
  ok([c.titulo,c.lecturaI,c.lecturaII,c.tipo,c.limite].every(t=>typeof t==='string'&&t.trim()),'lectura vacía')
  ok(b?.book.id==='I'&&b===mapa.get(c.origen.ref)&&b.p.chapter===c.origen.capitulo,'origen '+c.id)
  tramoI(b.p.gr,c.origen.gr)
  const n=a.nucleos.find(x=>x.codigo===c.nucleo),p=a.proposiciones.find(x=>x.codigo===c.proposicion)
  ok(n?.miembros.includes(p?.codigo)&&n.recortes.includes(c.recorte)&&p.recorte===c.recorte&&m.evidencias.includes(c.recorte),'argumento '+c.id)
  const s=datos.estructuraII.recortes.find(y=>y.id===id),t=mapa.get(c.ref)
  ok(s?.ref===c.ref&&t?.book.id==='II'&&c.evidencia?.id===id&&['gr','es'].every(l=>t.p[l].slice(...s[l])===c.evidencia[l+'_ancla']),'recorte '+c.id)
 }
}
export function incorporarConexiones(datos,mapa,nodes,edges,unir,validarRemisiones){
 const doc=datos.conexionesII,revision=datos.revisiones.conexionesII,ini=edges.size
 validarConexiones(doc,datos,mapa,validarRemisiones)
 const deseo=[...nodes.values()].filter(n=>n.label==='Proposicion'&&n.props.id==='prop.deseo.09')
 ok(deseo.length===1&&[...edges.values()].filter(e=>e.from===deseo[0].key&&e.type==='FUNDAMENTADO_EN'&&nodes.get(e.to)?.label==='Evidencia').length===2,'apoyos de la hipótesis del deseo')
 for(const c of doc.conexiones){
  const key='conexion:'+c.id,k='evidencia:EN.2.1.'+c.recorte.toLowerCase()
  const e=nodes.get(k),origen=nodes.get(c.desde)
  ok(!nodes.has(key)&&e?.label==='Evidencia'&&e.props.revision===doc.revisionManifestaciones&&e.props.ref===c.ref&&e.props.subunidad===c.evidencia.id&&origen?.props.ref===c.origen.ref,'destino o colisión '+key)
  const [inicio,fin]=tramoI(origen.props.gr,c.origen.gr)
  const p={id:c.id,uid:key,codigo:c.codigo,voz:c.voz,estado:c.estado,tipo:c.tipo,revision,obra:'EN',libro:2,unidad:doc.unidad,
   titulo:c.codigo+' · I §'+origen.props.numero+' → '+c.recorte+' · '+c.titulo,ref:c.ref,origen:c.origen.ref,ancla:c.origen.gr,inicio,fin,subunidad:c.evidencia.id,
   recorte:c.recorte,nucleo:c.nucleo,proposicion:c.proposicion,justificacion:c.justificacion,limite:c.limite,lecturaI:c.lecturaI,lecturaII:c.lecturaII}
  nodes.set(key,{key,label:'Conexion',props:p,graphId:null})
  const link=(a,t,b)=>unir(a,t,b,{revision,rol:'contraste',voz:'nuestra',estado:'propuesto',vinculo:c.id,ref:c.ref,justificacion:c.justificacion})
  link(c.desde,'ABRE_CONEXION',key)
  link(key,'REMITE_A',k)
  link(key,'LEE_EN_NUCLEO','nucleo:EN.2.1.'+c.nucleo.toLowerCase())
  link(key,'CONTRASTA_CON','proposicion:EN.2.1.'+c.proposicion.toLowerCase())
  if(c.hipotesis)link(key,'EXAMINA_HIPOTESIS',c.codigo==='C12'?deseo[0].key:'hipotesis:EN.2.1.h06')
 }
 ok(edges.size-ini===66,'vínculos incompletos')
}
export const consultasConexiones=[
 ['I–II · Las 16 conexiones',"MATCH (i:Parrafo)-[:ABRE_CONEXION]->(c:Conexion)-[:REMITE_A]->(e:Evidencia) RETURN i.ref, c.codigo, c.tipo, c.titulo, e.ref",'Se vuelve a utilizar la evidencia de II.1. Una conexión propone una comparación.'],
 ['I–II · El doble recorrido del §51',"MATCH (i:Parrafo)-[:ABRE_CONEXION]->(c:Conexion) WHERE i.ref = 'EN:1:p51' RETURN c.codigo, c.recorte, c.lecturaII, c.limite",'Compará la aptitud de S07 con el temor y la confianza en S20.'],
 ['I–II · Formación del deseo',"MATCH (c:Conexion)-[:EXAMINA_HIPOTESIS]->(p:Proposicion)-[:FUNDAMENTADO_EN]->(e:Evidencia) WHERE c.codigo = 'C12' RETURN c.limite, p.id, e.ancla",'C12 examina la hipótesis. Sus dos apoyos textuales permanecen en el Libro I.'],
 ['I–II · Orientación por la felicidad',"MATCH (c:Conexion)-[:EXAMINA_HIPOTESIS]->(h:Hipotesis) WHERE c.codigo = 'C14' RETURN c.origen, h.codigo, c.limite, h.vertical",'La imagen del navegante pertenece a Ágora.'],
 ['I–II · Política y educación',"MATCH (c:Conexion)-[:LEE_EN_NUCLEO]->(n:Nucleo) WHERE n.codigo = 'N03' RETURN c.origen, c.titulo, c.lecturaII",'Alcanzar el bien, formar ciudadanos y distinguir el propósito del acierto.'],
 ['I–II · Una disposición',"MATCH (c:Conexion)-[:CONTRASTA_CON]->(p:Proposicion)-[:PARAFRASEA]->(s:Subunidad) WHERE c.codigo = 'C13' RETURN c.origen, p.formulacion, s.id, c.limite",'Compará el ejercicio y la formación de disposiciones.'],
 ['I–II · Preguntas pendientes',"MATCH (c:Conexion) WHERE c.tipo = 'Cuestión abierta' RETURN c.codigo, c.origen, c.recorte, c.limite",'Las cuestiones abiertas indican qué queda por explicar.']
].map(([title,query,guide])=>({title,query,guide}))
