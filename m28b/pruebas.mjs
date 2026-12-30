import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import * as reader from './archivos/public/js/reader/text.js'
import {biblioteca,claveII} from './archivos/src/services/biblioteca.js'

const sha=v=>createHash('sha256').update(v).digest('hex')
const I='1\n────\n{"parrafo_nro":1}\nEnsayo uno final\n1094a [1] α β γ [4]\n2\n────\n{"parrafo_nro":2}\nSegundo\nδ ε ζ [7]'
const II={obra:'EN',libro:2,estado:'publicado',titulo:'Prueba',parrafos:[
 {numero:1,capitulo:1,inicio:'1103a20',fin:'1103a25',es:'Ensayo dos final',gr:'α χ γ'}]}
const S={repo:{libroTagueado:()=>'I'},SUB:{'1094a1-4':{id:'1094a1-4',titulo:'Ensayo',es_ancla:{inicio:'Ensayo',fin:'final'},gr_ancla:{inicio:'α',fin:'γ'}}}}
class Fallo extends Error{constructor(status,msg){super(msg);this.status=status}}
export function peticion(db,key,mod=reader){
  const servicio=biblioteca(()=>db,key,async()=>mod,Fallo)
  return async ruta=>{
    const url=new URL(ruta,'http://localhost')
    const headers=new Headers()
    const res={set(k,v){headers.set(k,v);return this},type(t){return this.set('Content-Type',t)},json(o){return Response.json(o,{headers})},send(s){return new Response(s,{headers})}}
    try{return await servicio({params:{libro:url.pathname.split('/')[4]},query:Object.fromEntries(url.searchParams)},res)}
    catch(e){if(e.status)return new Response('',{status:e.status});throw e}
  }
}
export async function pruebas(){
  let doc
  const db={async query(sql){
    assert.match(sql,/^SELECT /)
    return [{clave:'I',contenido:JSON.stringify(I)},...(doc?[{clave:claveII,contenido:JSON.stringify(doc)}]:[])]
  }}
  const get=peticion(db,'I')
  const request=r=>r.includes('EN_libro1')?Promise.resolve(new Response(I,{headers:{'X-Texto-SHA256':sha(I)}})):get(r)
  const abrir=()=>reader.loadLibrary(S,request)
  const solo=await abrir()
  assert.equal(solo.indice[1].estado,'indice')
  assert.equal((await get('/api/biblioteca/EN/2')).status,404)
  assert.equal((await get('/api/biblioteca/EN/3')).status,404)
  assert.equal(await (await get('/api/biblioteca/EN/1')).text(),I)
  assert.equal(reader.resolveCitation(solo,'EN:2:p1'),null)
  doc={...II,estado:'borrador'}
  assert.equal((await abrir()).books.length,1)
  assert.equal((await get('/api/biblioteca/EN/2')).status,404)
  doc=II
  const dos=await abrir()
  assert.equal(dos.books.length,2)
  assert.deepEqual(dos.books[0],solo.books[0])
  assert.deepEqual(dos.passages,solo.passages)
  const [a,b]=dos.books
  for(const books of [[a,b],[b,a]]){
    const lib={...dos,books,mapa:reader.mapaLectura(books)}
    assert.equal(lib.mapa.refs.size,3)
    for(const ref of ['parrafo:1','#/parrafo/1','EN:1:p1','1094a1-4'])assert.equal(reader.resolveCitation(lib,ref).book,'I')
    for(const ref of ['EN:2:p1','parrafo:EN:2:p1','1103a22']){
      const p=reader.resolveCitation(lib,ref)
      assert.equal(p.book,'II')
      assert.equal(reader.passageText(b,p),'Ensayo dos final')
      assert.equal(reader.passageText(a,p),'')
      assert.equal(reader.passageText(b,p,'gr'),'α χ γ')
    }
    for(const bad of ['1',1,'EN:2:p2','1099a5','1103a19','1103a25-26','1103a27','EN:3:p1','EN II.1 1094a1-4',{obra:'EN',libro:1,ref:'1103a20'},{obra:'EN',libro:2,ref:'EN:2:p1',revision:a.revision},{obra:'Otra',ref:'1094a1-4'}])assert.equal(reader.resolveCitation(lib,bad),null)
  }
  assert.throws(()=>reader.mapaLectura([a,a]))
  const url='/api/biblioteca/EN/2?revision='+b.revision
  assert.equal((await get(url)).status,200)
  doc={...II,titulo:'Otra'}
  assert.equal((await get(url)).status,409)
  const cambio=await abrir()
  assert.equal(cambio.books[0].revision,a.revision)
  assert.notEqual(cambio.books[1].revision,b.revision)
  for(const parrafos of [[],[II.parrafos[0],II.parrafos[0]],[{...II.parrafos[0],gr:''}],[{...II.parrafos[0],fin:'1103a10'}]]){
    doc={...II,parrafos}
    const lib=await abrir()
    assert.ok(lib.avisoII)
    assert.deepEqual(lib.books,[a])
    assert.equal((await get('/api/biblioteca/EN/2')).status,503)
  }
  doc=II
  const caida=await reader.loadLibrary(S,r=>r.startsWith('/api/biblioteca/EN/2')?Promise.reject(Error('prueba')):request(r))
  assert.deepEqual(caida.books,[a])
  assert.ok(caida.avisoII)
  console.log('OK · índice, borrador, II parcial, §1 de cada libro, alias, anclas, límites, revisiones y fallo aislado')
}
