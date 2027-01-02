import {claveCierre,huellaCierre,validarCierre} from '../../public/js/lab/cierreII.js'
import {claveFichas,huellaFichas,validarFichas} from '../../public/js/lab/fichasII.js'
import {claveConexiones,huellaConexiones,validarConexiones} from '../../public/js/lab/conexionesII.js'
import {claveManifestaciones,huellaManifestaciones,validarManifestaciones} from '../../public/js/lab/manifestacionesII.js'
import {claveLecturas,huellaLecturas,validarLecturas} from '../../public/js/lab/lecturasII.js'
import {claveLexico,huellaLexico,validarLexico} from '../../public/js/lab/lexicoII.js'
import {claveArgumentos,huellaArgumentos,validarArgumentos} from '../../public/js/lab/argumentosII.js'
import {claveEstructura,huellaEstructura,validarEstructura} from '../../public/js/lab/estructuraII.js'
// Consulta sin escrituras. Las tablas normalizadas pertenecen a la edición M1.
// La edición parcial del II y las remisiones se leen por separado.
import {createHash} from 'node:crypto'
const sha=s=>createHash('sha256').update(s).digest('hex')
const firma=x=>sha(JSON.stringify(x))
const exigir=(v,m)=>{if(!v)throw Error(m)}
export const claveRemisiones='biblioteca.EN.vinculos.v1'

export async function leerConsulta(pool,{snapshotEnConexion,leerTablas,notas,paseos,lector,validarRemisiones,claveII}){
 const db=await pool.getConnection()
 let abierta=false
 try{
  await db.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ')
  await db.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY')
  abierta=true
  const filas=await leerTablas(db)
  exigir(filas.evidencias.every(e=>e.obra==='EN'&&e.libro===1),'Filas ajenas a la edición SQL del I')
  const x=await snapshotEnConexion(db)
  exigir(x.m1?.baseEditada===firma({...x,m1:undefined})&&x.m1.texto===sha(x.textRaw),'Base de lectura incompatible')
  const n=await notas(db),p=await paseos(db)
  exigir(n?.revision&&p?.revision,'Faltan notas o paseos')
  const docs=await db.query('SELECT clave, contenido FROM documentos WHERE clave IN (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',[claveII,claveRemisiones,claveEstructura,claveArgumentos,claveLexico,claveLecturas,claveManifestaciones,claveConexiones,claveFichas,claveCierre])
  function publicado(clave){
   const row=docs.find(d=>d.clave===clave)
   if(!row)return null
   const doc=JSON.parse(row.contenido)
   if(doc.estado==='borrador')return null
   exigir(doc.estado==='publicado','Estado desconocido en '+clave)
   return doc
  }
  const dos=publicado(claveII),II=dos?lector.edicionII(dos):null
  const revisiones={I:firma(x),textoI:sha(x.textRaw),II:II?firma(II):null,notas:n.revision,paseos:p.revision}
  const idx=new Map(filas.evidencias.map(e=>[e.id,e]))
  const mapa=lector.mapaLectura([lector.parseBook(x.textRaw),...(II?[II]:[])])
  const usos=filas.vinculos.map(v=>{
   const e=idx.get(v.evidencia_id)
   exigir(e,'Falta evidencia del I')
   const ref=lector.direccion('I',e.parrafo_local)
   const gr=mapa.refs.get(ref)?.p.gr
   const normal=s=>lector.normalizeWithOffsets(s).value
   exigir(gr&&normal(e.gr_ancla)&&normal(gr).includes(normal(e.gr_ancla)),'Ancla del I inválida '+e.id)
   return {uid:'evidencia:'+v.nucleo_id+':'+v.orden,id:e.id,ref}
  })
  revisiones.mapa=firma(usos.map(u=>[u.uid,u.id]))
  const rutas=p.edicion.paseos.map(({id,titulo,paradas})=>({id,titulo,paradas:paradas.map(s=>{
   const ref=lector.direccion('I',s.parrafo)
   exigir(mapa.refs.has(ref),'Parada fuera del I')
   return {id:s.id,titulo:s.titulo,ref}
  })}))
  const doc=publicado(claveRemisiones)
  if(doc&&(doc.I!==revisiones.I||doc.II!==revisiones.II||doc.notas!==n.revision||doc.paseos!==p.revision))
   throw Object.assign(Error('Remisiones de otra edición'),{code:'EDICION_DISTINTA'})
  const vinculos=validarRemisiones(doc?doc.vinculos:[],mapa)
  revisiones.vinculos=firma(vinculos)
  const estructura=publicado(claveEstructura)
  if(estructura){
   if(!II||estructura.revisionTexto!==revisiones.II||firma(estructura)!==huellaEstructura)
    throw Object.assign(Error('Estructura de otra edición'),{code:'EDICION_DISTINTA'})
   validarEstructura(estructura,mapa,revisiones.II)
   revisiones.estructuraII=firma(estructura)
  }
  let argumentosII
  try{
   argumentosII=publicado(claveArgumentos)
   if(argumentosII){
    revisiones.argumentosII=firma(argumentosII)
    if(!estructura||revisiones.argumentosII!==huellaArgumentos)throw Error('Edición no reconocida')
    validarArgumentos(argumentosII,estructura,revisiones)
   }
  }catch{
   throw Object.assign(Error('Argumentos de otra edición'),{code:'EDICION_DISTINTA'})
  }
  let lexicoII
  try{
   lexicoII=publicado(claveLexico)
   if(lexicoII){
    revisiones.lexicoII=firma(lexicoII)
    if(!argumentosII||revisiones.lexicoII!==huellaLexico)throw Error('Léxico de otra edición')
    validarLexico(lexicoII,estructura,mapa,revisiones)
   }
  }catch{throw Object.assign(Error('Léxico de otra edición'),{code:'EDICION_DISTINTA'})}
  let lecturasII
  try{
   lecturasII=publicado(claveLecturas)
   if(lecturasII){
    revisiones.lecturasII=firma(lecturasII)
    if(!lexicoII||revisiones.lecturasII!==huellaLecturas)throw Error('Documento incompatible')
    validarLecturas(lecturasII,lexicoII,revisiones)
   }
  }catch{throw Object.assign(Error('Lecturas de otra edición'),{code:'EDICION_DISTINTA'})}
  let manifestacionesII
  try{
   manifestacionesII=publicado(claveManifestaciones)
   if(manifestacionesII){
    revisiones.manifestacionesII=firma(manifestacionesII)
    if(!lecturasII||revisiones.manifestacionesII!==huellaManifestaciones||!x.m1.catalogo?.familias_relacion)throw Error('Edición incompatible')
    validarManifestaciones(manifestacionesII,argumentosII,lexicoII,lecturasII,revisiones,x.m1.catalogo.familias_relacion)
   }
  }catch{throw Object.assign(Error('Manifestaciones de otra edición'),{code:'EDICION_DISTINTA'})}
  let conexionesII
  try{
   conexionesII=publicado(claveConexiones)
   if(conexionesII){
    revisiones.conexionesII=firma(conexionesII)
    if(!manifestacionesII||vinculos.length)throw Error('Base incompatible')
    validarConexiones(conexionesII,{argumentosII,manifestacionesII,estructuraII:estructura,revisiones},mapa,validarRemisiones)
   }
  }catch{throw Object.assign(Error('Conexiones de otra edición'),{code:'EDICION_DISTINTA'})}
  let fichasII
  try{
   fichasII=publicado(claveFichas)
   if(fichasII){
    revisiones.fichasII=firma(fichasII)
    if(!conexionesII||revisiones.fichasII!==huellaFichas)throw Error('Base incompatible')
    validarFichas(fichasII,{argumentosII,conexionesII,revisiones})
   }
  }catch{throw Object.assign(Error('Fichas de otra edición'),{code:'EDICION_DISTINTA'})}
  let cierreII,notasII
  try{
   cierreII=publicado(claveCierre)
   if(cierreII){
    notasII=dos?.notas
    revisiones.cierreII=firma(cierreII)
    exigir(fichasII&&revisiones.cierreII===huellaCierre&&firma(notasII)===cierreII.revisionNotas&&firma(argumentosII.preguntas)===cierreII.revisionPreguntas,'Cambió la edición')
    validarCierre({cierreII,notasII,argumentosII,estructuraII:estructura,fichasII,lexicoII,lecturasII,manifestacionesII,revisiones},mapa)
   }
  }catch{throw Object.assign(Error('Cierre editorial de otra edición'),{code:'EDICION_DISTINTA'})}
  return {revision:firma(revisiones),...(cierreII?{cierreII,notasII}:{}),...(fichasII?{fichasII}:{}),...(conexionesII?{conexionesII}:{}),...(manifestacionesII?{manifestacionesII}:{}),...(lecturasII?{lecturasII}:{}),...(lexicoII?{lexicoII}:{}),revisiones,usos,rutas,vinculos,...(argumentosII?{argumentosII}:{}),...(estructura?{estructuraII:estructura}:{})}
 }finally{
  try{if(abierta)await db.rollback()}finally{db.release()}
 }
}

export function consultaEN(pool,fuentes){
 return async(req,res)=>{
  res.set('Cache-Control','no-store')
  let datos
  try{datos=await leerConsulta(pool(),fuentes)}
  catch(e){
   if(e.code!=='EDICION_DISTINTA')throw e
   return res.status(409).json({error:'Revisá la edición de la estructura, los argumentos, el léxico, las lecturas, las manifestaciones, las conexiones, las fichas, las notas o el cierre editorial.'})
  }
  if(req.query.revision!==undefined&&req.query.revision!==datos.revision)
   return res.status(409).json({error:'Cambió una fuente. Volvé a abrir la consulta conjunta.'})
  res.json(datos)
 }
}
