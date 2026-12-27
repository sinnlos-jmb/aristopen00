import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {validar,instalarPaseos,leer,firma} from './paseos.mjs'
import {publicar} from './almacen.mjs'
const ed=JSON.parse(readFileSync(new URL('edicion.json',import.meta.url)))
assert.deepEqual(validar(ed),{paseos:1,episodios:9,utilizados:9})
const otro=structuredClone(ed)
otro.paseos.push({
 id:'prueba',coleccion:'Pruebas',titulo:'Relectura',inicio:'Comenzar',
 presentacion:['¿Qué le preguntarías a Fedro?'],
 paradas:['lucha','turnos'].map((id,i)=>({
   id,breve:id,titulo:ed.episodios['fedro-'+id].titulo,parrafo:i?52:45,
   bloques:[{tipo:'episodio',id:'fedro-'+id},{tipo:'lectura',parrafo:i?52:45}]
 })),
 repaso:[0,1,2].map(i=>({tema:'Ensayo '+i,escena:'Ejercicio',refs:[45],quiz:['¿Qué vimos?',0,['La obra','Sí'],['La intención','Revisá §45']]}))
})
assert.equal(validar(otro).paseos,2)
function invalido(cambio){
 const copia=structuredClone(otro)
 cambio(copia,copia.paseos[0],copia.paseos[1])
 assert.throws(()=>validar(copia))
}
invalido(d=>delete d.episodios['fedro-pan'])
invalido((d,p,q)=>q.paradas.push(q.paradas[0]))
invalido((d,p,q)=>q.paradas[0].bloques.push({tipo:'lectura',parrafo:53}))
invalido((d,p,q)=>q.repaso[0].quiz[1]=3)
invalido((d,p)=>p.recursos.historia.nodos[2].destino='piedra')
invalido((d,p)=>p.recursos.hipotesis.estado='resuelta')
invalido((d,p)=>p.recursos.red.edges.pop())
invalido(d=>d.paseos[0].presentacion.push({tipo:'script',contenido:[]}))
invalido(d=>d.episodios['fedro-lucha'].relato.push('<img src=x>'))
const contenido=JSON.stringify(ed),huella=firma(contenido)
const doc={revision:'1-'+huella,edicion:ed}
const db={query:async()=>[{numero:1,contenido,huella}]}
assert.deepEqual(await leer(db),doc)
await assert.rejects(leer({query:async()=>[{numero:1,contenido,huella:'mal'}]}))
let ruta
instalarPaseos({get:(url,fn)=>{assert.equal(url,'/api/labo/paseos');ruta=fn}},()=>db)
let resultado
await ruta({},{set(){},json:d=>{resultado=d}},err=>{throw err})
assert.deepEqual(resultado,doc)
let rollback=0
const fallo={...db,beginTransaction:async()=>{},rollback:async()=>{rollback++},
 query:async(q)=>{if(q.includes('INSERT INTO agora_paseos_usos'))throw Error('fallo de índice')
 if(q.startsWith('INSERT'))return {insertId:2}
 return db.query()}}
await assert.rejects(publicar(fallo,'0-obsoleta',otro),/cambió/)
await assert.rejects(publicar(fallo,doc.revision,otro),/fallo de índice/)
assert.equal(rollback,2)
console.log('M2.7 · OK · edición, reutilización, referencias, perfil gráfico, repaso, API y fallos simulados de publicación')
