import {validarEstructura} from './estructuraII.js'
import {loadLibrary} from '../reader/text.js'
import {proyectar} from './entreLibros.js'

export async function cargarConjunta(base,store,signal,request=globalThis.fetch){
 const get=(url,opts)=>request(url,{...opts,signal,cache:'no-store'})
 async function datos(revision){
  const r=await get('/api/consulta/EN'+(revision?'?revision='+encodeURIComponent(revision):''))
  if(r.status===409)throw Error('Las fuentes cambiaron. Recargá la página.')
  if(!r.ok)throw Error('No se pudo verificar la edición conjunta (HTTP '+r.status+').')
  const d=await r.json()
  if(!d.revision||revision&&d.revision!==revision)throw Error('Revisión conjunta incompatible.')
  return d
 }
 const [lib,d]=await Promise.all([loadLibrary(store,get),datos()])
 signal.throwIfAborted()
 const graph=proyectar(base,lib,d)
 if(graph.estructuraII){
  const pasajes=validarEstructura(graph.estructuraII,lib.mapa,d.revisiones.II)
  for(const k of Object.keys(pasajes))if(Object.hasOwn(lib.passages,k))throw Error('Recorte ya registrado · '+k)
  lib.passages={...lib.passages,...pasajes}
 }
 const verificar=async()=>{await datos(graph.revision);signal.throwIfAborted()}
 await verificar()
 return {graph,lib,verificar}
}

export function cobertura(graph){
 const n=[...graph.nodes.values()].filter(n=>n.label==='Parrafo')
 const dos=n.filter(n=>n.props.libro===2).length
 return 'Libro I · '+(n.length-dos)+' párrafos   /   Libro II · '+(dos?dos+' párrafo'+(dos===1?'':'s')+' en edición parcial':'solo índice, sin texto publicado')+(graph.estructuraII?' · II.1 · 6 momentos y 25 recortes':'')
}
export function lectorConjunto(datos,signal){
 let modal
 signal.addEventListener('abort',()=>modal?.destroy(),{once:true})
 return async(ref,button)=>{
  const {createPassageModal}=await import('../reader/modal.js')
  if(signal.aborted)return
  modal??=createPassageModal({getLibrary:async()=>datos.lib})
  await modal.open(ref,button)
 }
}

// Índice inverso para Árboles. No incorpora remisiones al árbol de fundamentos.
export function referencias(graph,key){
 const filas=new Map(),indirectos=new Set()
 for(const e of graph.edges.values())if(e.to===key&&e.type==='ANCLADA_EN')indirectos.add(e.from)
 for(const {from,to,type,props} of graph.edges.values()){
  if(!(to===key&&['ANCLADA_EN','REFERENCIA_EN','REMITE_A','EN_PARRAFO'].includes(type)||
    indirectos.has(to)&&type==='REMITE_A'))continue
  const n=graph.nodes.get(from)
  const descripcion=[n.label,n.props.titulo||n.props.evidenciaId||n.props.id,props.rol,props.justificacion].filter(Boolean).join(' · ')
  filas.set(from+'|'+to+'|'+type+'|'+(props.vinculo||props.rol||''),descripcion)
 }
 return [...filas.values()]
}
export function montarReferencias(el,base,store,signal,lectura){
 const nuevo=(p,t,s='')=>{const b=el.ownerDocument.createElement(t);b.textContent=s;p.append(b);return b}
 const caja=nuevo(el,'details')
 caja.style.cssText='padding:.5rem 1rem;max-height:32vh;overflow:auto;flex:none'
 nuevo(caja,'summary','Referencias entre libros · consultar por párrafo')
 const contenido=nuevo(caja,'div')
 let iniciado=false
 caja.addEventListener('toggle',async()=>{
  if(iniciado||!caja.open)return
  iniciado=true
  contenido.textContent='Verificando las ediciones…'
  try{
   const datos=lectura||await cargarConjunta(base,store,signal)
   await datos.verificar()
   if(signal.aborted)return
   const {graph}=datos,abrir=lectorConjunto(datos,signal)
   contenido.replaceChildren()
   nuevo(contenido,'p',cobertura(graph))
   const sel=nuevo(contenido,'select'),boton=nuevo(contenido,'button','Abrir en el lector')
   sel.setAttribute('aria-label','Libro y párrafo')
   boton.type='button';boton.className='btn'
   const lista=nuevo(contenido,'ul')
   for(const n of graph.nodes.values())if(n.label==='Parrafo'){
    const o=nuevo(sel,'option',n.props.titulo+' · '+n.props.ref)
    o.value=n.key
    o.selected=n.props.ref==='EN:1:p51'
   }
   function ver(){
    lista.replaceChildren()
    const filas=referencias(graph,sel.value)
    for(const s of filas.length?filas:['Sin referencias registradas.'])nuevo(lista,'li',s)
   }
   boton.onclick=()=>abrir(graph.nodes.get(sel.value).props.ref,boton)
   sel.onchange=ver;ver()
  }catch(e){if(!signal.aborted){contenido.textContent=e.message;iniciado=false}}
 })
}
