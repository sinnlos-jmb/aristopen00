import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inventario,firma} from './inventario.mjs'
export const ref=JSON.parse(readFileSync(new URL('./referencia.json',import.meta.url),'utf8'))
export function grafo(r=ref){
 const nodes=new Map(r.nodes.map(n=>[n.key,n]))
 assert.equal(nodes.size,r.nodes.length,'Clave de nodo repetida')
 return {nodes,edges:r.edges}
}
export const base=inventario(grafo())
const piloto='ficha:piloto.educacion-ciudad.'
const casos=(d,s)=>d.fichas.find(f=>f.key===piloto+s)
export function comparar(d){
 const cambios=[]
 const dif=(label,x,y)=>{
  const s=new Set(x),t=new Set(y)
  for(const id of s)if(!t.has(id))cambios.push(label+' ausente · '+id)
  for(const id of t)if(!s.has(id))cambios.push(label+' adicional · '+id)
 }
 const pares=t=>t.fichas.flatMap(f=>f.nucleos.map(n=>f.key+' → '+n.key))
 const enlaces=t=>t.incidencias.filter(e=>['SUBFICHA','ADAPTA','RELACION_EDITORIAL','USA_ARTICULACION'].includes(e.type)).map(e=>[e.from,e.type,e.to].join(' '))
 dif('Ficha',base.fichas.map(f=>f.key),d.fichas.map(f=>f.key))
 dif('Relación',enlaces(base),enlaces(d));dif('Uso',pares(base),pares(d))
 for(const f of d.fichas){
  const b=base.fichas.find(t=>t.key===f.key)
  if(b&&b.id!==f.id)cambios.push('ID diferente · '+f.key+' · '+f.id)
  if(b&&f.titulo!==b.titulo)cambios.push('Variante de título · '+f.key+' · '+f.titulo)
 }
 return cambios
}
export function controles(d){
 const errores=[...d.errores]
 const ok=(v,s)=>{if(!v)errores.push(s)}
 const oy=casos(d,'oyente'),de=casos(d,'deseo')
 ok(['naturaleza','deseo'].every(k=>oy?.padres.some(e=>e.from===piloto+k&&e.props.rol)),'Revisar los dos usos de Formación del oyente')
 const roles=casos(d,'legislacion')?.nucleos.find(n=>n.id==='n15')?.vias||[]
 ok(roles.some(r=>r.desde==='paso:p1'&&r.rol==='referencia')&&roles.some(r=>r.desde==='paso:p5'&&r.rol==='antecedente'),'Falta una función de n15')
 ok(de?.examen.some(x=>x.codigo==='C12'&&x.apoyos.length===2&&x.miembro==='prop.deseo.09'),'Revisar C12 y los dos apoyos de prop.deseo.09')
 ok(['a','b'].every(k=>d.articulaciones.some(t=>t.id==='art.ergon.lectura_'+k&&t.miembros.some(m=>m.id==='prop.ergon.p04'))),'Revisar p04 en A y B')
 ok(d.conexiones.map(c=>c.codigo).join()===Array.from({length:16},(_,i)=>'C'+String(i+1).padStart(2,'0')).join(),'Revisar C01–C16')
 return errores
}
export function pruebas(){
 assert.deepEqual(controles(base),[])
 assert.deepEqual(comparar(base),[])
 assert.deepEqual(base.resumen,{fichas:18,subfichas:8,adaptaciones:2,editoriales:8,multipadres:1,pares:12,articulaciones:10,conexiones:16})
 for(const id of ref.indice)assert.equal(base.fichas.filter(f=>f.id===id).length,1)
 assert.deepEqual(base.compartidos.map(n=>n.id),['n02','n04'])
 assert.equal(base.proposicionesCompartidas.find(x=>x.key==='prop.ergon.p04').usos.length,2)
 assert.equal(casos(base,'v1').nucleos.length,0)
 assert.equal(casos(base,'v1').viaSubfichas.length,8)
 assert.equal(casos(base,'legislacion').nucleos.length,1)
 assert.equal(casos(base,'deseo').preguntas.length,11)
 assert.equal(casos(base,'deseo').examen.length,1)
 assert.deepEqual(base.pendientes,['C10','C13'])
 const cambiar=fn=>{const r=structuredClone(ref);fn(r);return inventario(grafo(r))}
 const arco=(from,to,type)=>r=>r.edges.push({from,to,type})
 assert(cambiar(arco(piloto+'oyente',piloto+'deseo','SUBFICHA')).errores.some(s=>s.includes('Ciclo')))
 assert(cambiar(arco(piloto+'oyente','inexistente','ADAPTA')).errores.length)
 assert(cambiar(arco(piloto+'oyente','nucleo:n02','SUBFICHA')).errores.length)
 assert(cambiar(r=>r.nodes.find(n=>n.key===piloto+'oyente').props.id='proemio').errores.length)
 const x=cambiar(r=>r.nodes.find(n=>n.key===piloto+'oyente').props.titulo='Formación del deseo')
 assert.equal(x.titulos.length,1);assert.equal(x.fichas.length,18)
 const rev=cambiar(r=>{r.nodes.reverse();r.edges.reverse()})
 assert.equal(firma(rev),firma(base))
 const y=cambiar(r=>{
  for(const libro of [1,2]){
   const key='parrafo:'+libro+':51'
   r.nodes.push({key,label:'Parrafo',props:{ref:'EN:'+libro+':p51'}})
   const id=libro===1?'editorial:proemio':'editorial:faq.lab.alma'
   arco(r.edges.find(e=>e.from===id&&e.type==='SE_APOYA_EN').to,key,'EN_PARRAFO')(r)
  }
 })
 const f=y.fichas.find(n=>n.id==='proemio')
 assert.equal(f.coincidencias.length,2);assert.equal(f.examen.length,0);assert.equal(f.nucleos.length,0)
 assert.equal(y.fichas.find(n=>n.id==='faq.lab.alma').coincidencias.length,0)
 assert(controles(cambiar(r=>{r.edges=r.edges.filter(e=>e.from!=='prop.deseo.09')})).length)
 assert.throws(()=>grafo({...ref,nodes:[...ref.nodes,ref.nodes[0]]}))
}
