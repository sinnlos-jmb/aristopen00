import {pasos,pregunta,caso,sintesis,lineas,preparar,hoja,consultar} from '../lab/puenteLibros.js'
import {runGraphQuery} from '../lab/graphQuery.js'
import {normalizeWithOffsets} from '../reader/text.js'
import {createPassageModal} from '../reader/modal.js'
import {cargarNotas,montarNotas} from '../lab/notasLaterales.js'
import {cargarConjunta,referencias} from '../lab/consultaConjunta.js'

function add(p,tag,s,cls){
 const el=p.ownerDocument.createElement(tag)
 if(s!=null)el.textContent=s
 if(cls)el.className=cls
 p.append(el)
 return el
}
function boton(p,t,fn,cls=''){
 const b=add(p,'button',t,cls)
 b.type='button'
 b.addEventListener('click',()=>fn(b))
 return b
}
function detalle(p,t){
 const d=add(p,'details')
 add(d,'summary',t)
 return d
}
export function createLabPuenteView(App){
 const el=document.createElement('div'),controller=new AbortController(),{signal}=controller
 el.className='scrollable has-scroll puente29'
 if(!document.querySelector('link[data-puente29]')){
  const css=add(document.head,'link')
  css.rel='stylesheet';css.href='/css/puente29.css';css.dataset.puente29='1'
 }
 const main=add(el,'div',null,'p29-main')
 add(main,'small','ÉTICA NICOMÁQUEA   /   DEL LIBRO I AL II')
 add(main,'h1',pregunta)
 const msg=add(main,'p','Buscando los diez pasajes en la edición del I…')
 msg.setAttribute('role','status')
 const elegidas=new Set(),respuestas=new Map()
 let filas,modal,conjunta,actual=0
 const ready=App.getLibrary().then(lib=>{
  if(signal.aborted)return
  filas=preparar(lib,normalizeWithOffsets)
  modal=createPassageModal({getLibrary:async()=>lib})
  msg.textContent='Cinco lecturas de Ágora · Diez pasajes del Libro I. Abrí los textos para poner a prueba cada interpretación.'
  iniciar()
 }).catch(e=>{
  if(!signal.aborted)msg.textContent='No se pudo preparar el puente. '+e.message+' Recargá la página para volver a intentarlo.'
 })

 async function red(){
  const {loadFreeGraph}=await import('./labFreePlaygroundView.js')
  signal.throwIfAborted()
  const datos=await cargarConjunta(await loadFreeGraph(App.S,signal),App.S,signal)
  if(datos.graph.revisiones.textoI!==filas.get(9).revision)throw Error('Cambió la edición. Recargá la página.')
  return datos
 }
 function ponerRed(p,ns){
  const d=detalle(p,'Seguir las referencias en la red')
  const cuerpo=add(d,'div')
  let cargando=false
  d.addEventListener('toggle',async()=>{
   if(!d.open||cargando||signal.aborted)return
   cargando=true
   cuerpo.textContent='Comprobando las fuentes…'
   try{
    if(conjunta)await (await conjunta).verificar()
    else conjunta=red()
    const {graph}=await conjunta
    if(signal.aborted||!d.isConnected)return
    cuerpo.replaceChildren()
    for(const n of ns){
     const consulta=consultar(graph,n,runGraphQuery)
     if(consulta){
      add(cuerpo,'h3',consulta.titulo)
      add(cuerpo,'p',consulta.rows[0]['p.formulacion'])
      const resultados=add(cuerpo,'ul')
      for(const r of consulta.rows){
       const linea=add(resultados,'li',r['a.id']||r['s.id']+' · ')
       if(r['e.ancla'])add(linea,'span',r['e.ancla']).lang='grc'
      }
      const codigo=detalle(cuerpo,'Ver consulta para el Playground libre')
      add(codigo,'code',consulta.q)
     }
     const refs=referencias(graph,'parrafo:'+n)
     add(cuerpo,'strong','§'+n+' · '+refs.length+' referencias')
     const ul=add(cuerpo,'ul')
     for(const t of refs)add(ul,'li',t)
    }
    add(cuerpo,'small','Consulta conjunta · '+graph.revision.slice(0,12))
   }catch(e){
    conjunta=null
    if(!signal.aborted)cuerpo.textContent='Referencias no disponibles. '+e.message
   }finally{cargando=false}
  })
 }
 function leer(p,n){
  const f=filas.get(n)
  boton(p,'Leer I.'+f.cap+' §'+n,b=>modal.open({obra:'EN',libro:1,ref:f.ref,revision:f.revision},b))
 }
 function par(p,ns){
  const tarjetas=add(p,'div',null,'p29-par')
  for(const n of ns){
   const f=filas.get(n),a=add(tarjetas,'article')
   add(a,'small','EN I.'+f.cap+'  ·  §'+n)
   add(a,'h3',f.titulo)
   add(a,'p',f.fragmento,'p29-gr').lang='grc'
   add(a,'p',f.guia)
   const pie=add(a,'div',null,'p29-pie')
   leer(pie,n)
   if(n===51)void montarNotas(pie,'parrafo:51')
  }
  const d=detalle(p,'Cotejar los dos pasajes completos')
  for(const n of ns){
   const f=filas.get(n)
   add(d,'h3','I.'+f.cap+' §'+n+' · '+f.titulo)
   const par=add(d,'div',null,'p29-texto')
   add(par,'p',f.p.es).lang='es'
   const gr=add(par,'p',f.p.gr.slice(0,f.inicio))
   gr.lang='grc'
   add(gr,'mark',f.fragmento)
   gr.append(f.p.gr.slice(f.fin))
  }
 }
 function marcar(p,i){
  const b=boton(p,'',()=>{
   if(elegidas.has(i))elegidas.delete(i)
   else elegidas.add(i)
   pintar()
  })
  function pintar(){
   b.textContent=elegidas.has(i)?'✓ Marcada para el II':'Marcar para el II'
   b.setAttribute('aria-pressed',String(elegidas.has(i)))
  }
  pintar()
 }
 function explorar(host,i){
  const paso=pasos[i],ns=paso.lugares.map(f=>f[0])
  par(host,ns)
  const lectura=add(host,'div',null,'p29-lectura')
  add(lectura,'small','LECTURA NUESTRA')
  add(lectura,'p',paso.lectura)
  add(lectura,'p',paso.limite,'p29-limite')
  const prueba=add(host,'section',null,'p29-test')
  add(prueba,'small',i===3?'CASO FICTICIO · FEDRO':'PARA PENSAR')
  add(prueba,'h3',paso.prueba)
  const botones=add(prueba,'div',null,'p29-par')
  const out=add(prueba,'p')
  out.setAttribute('role','status')
  const opciones=paso.opciones.map(([t],k)=>boton(botones,t,()=>elegir(k)))
  function elegir(k){
   respuestas.set(i,k)
   opciones.forEach((b,j)=>b.setAttribute('aria-pressed',String(k===j)))
   out.textContent=paso.opciones[k][1]
  }
  if(respuestas.has(i))elegir(respuestas.get(i))
  else opciones.forEach(b=>b.setAttribute('aria-pressed','false'))
  const q=add(host,'section',null,'p29-q')
  add(q,'small','PREGUNTA ABIERTA')
  add(q,'h3',paso.abierta)
  marcar(q,i)
  if(i===2){
   const links=add(host,'div',null,'p29-pie')
   const link=add(links,'a','Formación del deseo · Ficha integrada → Educar el deseo ↗')
   link.href='#/lab/ficha-educacion';link.target='_blank';link.rel='noopener'
   const d=detalle(host,'Volver a las preguntas del estudio del §51')
   const ol=add(d,'ol')
   cargarNotas().then(doc=>{
    if(signal.aborted)return
    const lista=doc?.estudio51?.preguntas
    if(!lista?.length){add(ol,'li','No se pudo cargar el estudio.');return}
    for(const h of lista)add(ol,'li',h.formulacion||h.pregunta)
   })
  }
  ponerRed(host,ns)
  const a=add(host,'a',paso.enlace[1]+' ↗')
  a.href='#/lab/'+paso.enlace[0];a.target='_blank';a.rel='noopener'
 }
 function cierre(host){
  add(host,'p',sintesis,'p29-destacado')
  add(host,'small','TRES LÍNEAS DE INVESTIGACIÓN NUESTRAS')
  for(const [titulo,ns,q] of lineas){
   const art=add(host,'article',null,'p29-linea')
   add(art,'h3',titulo)
   add(art,'p',q)
   const links=add(art,'div',null,'p29-pie')
   for(const n of ns)leer(links,n)
  }
  const fedro=add(host,'div',null,'p29-lectura')
  add(fedro,'small','FICCIÓN · EL CASO SIGUE ABIERTO')
  add(fedro,'p',caso)
  add(host,'h3','¿Qué preguntas querés retomar en el Libro II?')
  pasos.forEach((paso,i)=>{
   const a=add(host,'div',null,'p29-repaso')
   add(a,'p',paso.abierta)
   marcar(a,i)
  })
  add(host,'p','Las preguntas marcadas se destacan en la descarga. Quedan pendientes el cotejo de las fuentes del II y la revisión de su primer párrafo.')
 }
 function iniciar(){
  const nav=add(main,'nav')
  nav.setAttribute('aria-label','Lecturas del puente')
  const host=add(main,'section')
  const mover=add(main,'div',null,'p29-mover')
  const pie=add(main,'section',null,'p29-cuaderno')
  add(pie,'h3','Mi cuaderno')
  const label=add(pie,'label','Apuntes personales')
  const apuntes=add(label,'textarea')
  apuntes.rows=3
  apuntes.placeholder='¿Qué tendría que encontrar en el II para revisar mi lectura?'
  add(pie,'p','Tus apuntes y marcas se conservan solo mientras estés en esta vista. Descargalos antes de salir.')
  boton(pie,'Descargar hoja de lectura (.md)',()=>{
   const url=URL.createObjectURL(new Blob([hoja(filas,elegidas,apuntes.value)],{type:'text/markdown;charset=utf-8'}))
   const a=add(pie,'a');a.href=url;a.download='Agora-Puente-I-II.md';a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
  })
  const enlaces=[...pasos.map((s,i)=>(i+1)+' · '+s.nombre),'Síntesis'].map((t,i)=>boton(nav,t,()=>ver(i)))
  function ver(i,inicial=false){
   actual=i
   host.replaceChildren();mover.replaceChildren()
   enlaces.forEach((b,k)=>b.setAttribute('aria-current',i===k?'step':'false'))
   const h=add(host,'h2',pasos[i]?.titulo||'De la actividad a la formación de la virtud')
   h.tabIndex=-1
   if(i===pasos.length)cierre(host)
   else explorar(host,i)
   if(i)boton(mover,'← Anterior',()=>ver(actual-1))
   boton(mover,i===pasos.length?'Volver al inicio':i===pasos.length-1?'Ir a la síntesis →':'Siguiente →',()=>ver((actual+1)%enlaces.length),'p29-next')
   if(!inicial){h.focus({preventScroll:true});el.scrollTop=0}
  }
  ver(0,true)
 }
 return {el,ready,destroy(){controller.abort();modal?.destroy();el.replaceChildren()}}
}
