import assert from 'node:assert/strict'
import vm from 'node:vm'

// Ensayo sobre el HTML exacto del paquete, con una interfaz mínima en memoria.
export async function pruebas(html,navegacion){
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size)
 assert.equal([...html.matchAll(/<b>II\.[1-9] · /g)].length,9)
 for(const m of html.matchAll(/href="#([^"]+)"/g))assert(ids.includes(m[1]))
 for(const t of ['1103a14–26','Bywater','Crisp','Irwin','Ross','Bodéüs','Hipótesis de Ágora','Felicidad','Defecto','Exceso'])assert(html.includes(t))
 for(const t of ['2.ª edición, II.1, p. 18','§§1–3 de Irwin','El §4 comienza'])assert(html.includes(t))
 assert(!html.includes('irwin-third-edition')&&!html.includes('Pendiente identificar'))
 assert(!html.includes('docs.google.com')&&!html.includes('drive.google.com'))
 assert(!/localStorage|sessionStorage|innerHTML/.test(html))
 assert(navegacion.includes('/Agora-Libro-II.html')&&navegacion.includes('/lab/puente-i-ii'))
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1]
 const elementos=new Map()
 let archivo=''
 const crear=()=>({click(){},remove(){},children:[],attrs:{},value:'',append(n){this.children.push(n)},add(n){this.append(n)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v}})
 for(const id of ids)elementos.set(id,crear())
 const E=id=>elementos.get(id)
 const ctx=vm.createContext({setTimeout:()=>{},Blob:class{constructor(v){archivo=v[0]}},URL:{createObjectURL:()=>''},location:{protocol:'file:',pathname:'/tmp/prueba.html'},document:{body:crear(),getElementById:E,createElement:crear},Option:class{constructor(t,v){this.text=t;this.value=v}}})
 const run=s=>vm.runInContext(s,ctx,{timeout:2500})
 run(script)
 assert.equal(E('virtud').children.length,14)
 assert.equal(E('campos').children.length,6)
 E('deuda').onclick();assert(E('hecho').textContent.includes('debe hoy'))
 E('libre').onclick();assert.equal(E('libre').attrs['aria-pressed'],'true')
 const fin=E('campos').children[4].children[0]
 fin.value='nota A';fin.oninput()
 const elegir=i=>{E('virtud').value=String(i);E('virtud').onchange()}
 elegir(1);assert.equal(fin.value,'')
 fin.value='nota B';fin.oninput()
 elegir(0);assert.equal(fin.value,'nota A')
 E('nombre').value='Otra virtud';E('agregar').onclick()
 assert.equal(E('virtud').children.length,15)
 assert.equal(E('reto').textContent,run('libre'))
 const guardar=()=>{E('guardar').onclick();return archivo}
 const json=guardar()
 E('exportar').onclick()
 const md=archivo
 assert(md.includes('nota A')&&md.includes('nota B')&&md.includes('Otra virtud'))
 assert.equal(md.split('Felicidad · hipótesis de Ágora').length-1,15)
 elegir(0);fin.value='';fin.oninput()
 const abrir=contenido=>E('abrir').onchange({target:{files:[{text:async()=>contenido,size:contenido.length}]}})
 await abrir(json)
 assert.equal(fin.value,'nota A')
 assert.equal(guardar(),json)
 const conflicto=JSON.parse(json)
 conflicto.fichas[0].contexto='cambio'
 conflicto.fichas[1].fin='otra versión'
 await abrir(JSON.stringify(conflicto))
 assert(E('estado').textContent.includes('Dos versiones'))
 for(const s of ['{}','{','{"formato":"ajeno","fichas":[]}',JSON.stringify({...conflicto,fichas:[conflicto.fichas[0],conflicto.fichas[0]]})]){
  await abrir(s)
  assert.equal(guardar(),json)
 }
 console.log('OK · nueve capítulos, Irwin II.1 §§1–3, triángulo, dos contextos, 14 fichas iniciales, ficha nueva, Markdown, JSON y conflictos (interfaz simulada)')
}
