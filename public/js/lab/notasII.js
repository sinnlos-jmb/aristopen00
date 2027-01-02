import {huellaCierre} from './cierreII.js'
// La caché sigue a la instancia del libro. Una recarga de la biblioteca abre una lectura nueva.
const cache=new WeakMap()
function consultar(book,request){
 if(!cache.has(book)){
  const promesa=(async()=>{
   const r=await request('/api/consulta/EN',{cache:'no-store',signal:AbortSignal.timeout(15000)})
   if(!r.ok)throw Error('HTTP '+r.status)
   const d=await r.json()
   if(d.revisiones.II!==book.revision||d.revisiones.cierreII!==huellaCierre||d.notasII?.length!==2)throw Error('Recargá la edición')
   for(const n of d.notasII){
    const p=book.chapters[0].paragraphs.find(x=>'EN:2:p'+x.number===n.ref)
    if(n.estado!=='aprobada'||!p?.gr.includes(n.ancla))throw Error('Ancla inválida')
   }
   return d
  })()
  cache.set(book,promesa)
  promesa.catch(()=>cache.delete(book))
 }
 return cache.get(book)
}
// Vista combinada para el buscador. El objeto original sigue alimentando el grafo histórico.
export async function indiceNotasII(base,book,request=globalThis.fetch){
 const d=await consultar(book,request)
 if(d.revisiones.notas!==base.revision)throw Error('Las notas son de otra edición')
 const notas=[...base.notas],usos=[...base.usos],destinos={...base.destinos}
 for(const n of d.notasII){
  const t=d.cierreII.notas.find(x=>x.id===n.id)
  if(!t||notas.some(x=>x.id===n.id))throw Error('Identidad de nota ambigua')
  const titulo='Libro II · II.1 §'+n.ref.slice(6)+' · '+n.bekker
  destinos[n.ref]={titulo}
  usos.push({nota:n.id,destino:n.ref,motivo:t.recorte+' · '+n.ancla})
  notas.push({...n,voz:'Ágora',temas:[n.ancla,t.nucleo,t.ficha,...t.preguntas],ref:titulo})
 }
 return {...base,notas,usos,destinos}
}
export function notasCapitulo(host,book,request=globalThis.fetch){
 if(book?.id!=='II'||!book.revision)return
 const doc=host.ownerDocument
 const add=(p,tag,text)=>{const x=doc.createElement(tag);x.textContent=text;p.append(x);return x}
 for(const a of host.querySelectorAll('.reader-paragraph[data-paragraph]')){
  const num=a.dataset.paragraph
  if(!['2','4'].includes(num)||a.querySelector('[data-lateral-ii]'))continue
  const caja=add(a,'details','')
  caja.dataset.lateralIi=num
  caja.style.cssText='grid-column:1/-1;max-width:75ch;margin:.65em auto;padding:.65em 1em;border-inline-start:3px solid #aa7943;text-align:left'
  const title=add(caja,'summary','Nota lateral · '+(num==='2'?'βούλημα · propósito':'ἕξις · disposición'))
  title.style.cursor='pointer'
  const body=add(caja,'div','')
  let estado=''
  caja.ontoggle=async()=>{
   if(!caja.open||estado)return
   estado='cargando';body.textContent='Verificando la nota…'
   try{
    const d=await consultar(book,request),n=d.notasII.find(x=>x.ref==='EN:2:p'+num),t=d.cierreII.notas.find(v=>v.id===n.id)
    const p=book.chapters[0].paragraphs.find(p=>p.number===Number(num))
    if(!t||n.estado!=='aprobada'||!p.gr.includes(n.ancla))throw Error('Ancla inválida')
    body.replaceChildren()
    add(body,'h3',n.titulo)
    add(body,'small','Ágora · '+n.tipo+' · '+n.bekker+' · '+n.ancla)
    for(const v of n.texto.split(/\n\n+/))add(body,'p',v)
    const mas=add(body,'details','')
    add(mas,'summary','Interrogantes relacionados')
    for(const k of t.preguntas){
     const q=d.argumentosII.preguntas.find(x=>x.codigo===k)
     add(mas,'p',k+' · '+q.pregunta)
    }
    estado='lista'
   }catch{
    cache.delete(book);estado=''
    body.textContent='No se pudo verificar la nota. Cerrala y volvé a abrirla para reintentar. Si cambió la edición, recargá la página.'
   }
  }
 }
}
