// M2.8b. Una sola lectura para el índice. El II queda fuera del snapshot M1.
import {createHash} from 'node:crypto'

const sha=s=>createHash('sha256').update(s,'utf8').digest('hex')
export const claveII='biblioteca.EN.2.v1'
export function biblioteca(pool,claveI,loadPublicModule,HttpError){
  return async function servir(req,res){
    res.set('Cache-Control','no-store')
    const numero=req.params.libro
    if(numero!==undefined&&!['1','2'].includes(numero))throw new HttpError(404,'Libro desconocido')
    const {parseBook,edicionII,indiceLibro}=await loadPublicModule('js/reader/text.js')
    const rows=await pool().query('SELECT clave, contenido FROM documentos WHERE clave IN (?, ?)',[claveI,claveII])
    const docs=new Map(rows.map(r=>[r.clave,r.contenido]))
    if(!docs.has(claveI))throw new HttpError(503,'Falta el Libro I')
    const raw=JSON.parse(docs.get(claveI))
    const I=parseBook(raw)
    const uno=indiceLibro(I,sha(raw),'completo')
    let dos={id:'II',libro:2,estado:'indice',capitulos:0,parrafos:0},textoII
    if(docs.has(claveII)){
      try{
        const doc=JSON.parse(docs.get(claveII))
        if(doc?.estado==='publicado'){
          const book=edicionII(doc)
          const envio=JSON.stringify(book)
          dos=indiceLibro(book,sha(envio),'parcial')
          textoII=envio
        }else if(doc?.estado!=='borrador')throw Error('Estado inválido')
      }catch{dos.estado='error'}
    }
    if(!numero)return res.json({obra:'EN',libros:[uno,dos]})
    const meta=numero==='1'?uno:dos
    if(meta.estado==='error')throw new HttpError(503,'Revisar la edición bilingüe del II')
    if(!meta.revision)throw new HttpError(404,'Libro en preparación')
    if(req.query.revision!==undefined&&req.query.revision!==meta.revision)
      throw new HttpError(409,'La edición cambió. Actualizá la biblioteca.')
    return res.set('X-Texto-SHA256',meta.revision).type(numero==='1'?'text/plain':'application/json').send(numero==='1'?raw:textoII)
  }
}
