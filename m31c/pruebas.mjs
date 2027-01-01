import assert from 'node:assert/strict'
import {capitulo,norma,localizar} from './lectura.mjs'
import {inventario} from './inventario.mjs'
import {informe} from './informe.mjs'
import {guardia} from './fuentes.mjs'
export function pruebas(){
 const cap=capitulo()
 assert.deepEqual([cap.entradas,cap.marcas.length,cap.sintagmas.length],[81,84,9])
 const incompleta=cap.marcas.filter(t=>t.estado==='parcial')
 assert.deepEqual(incompleta.map(t=>[t.ref,t.indice,t.completa]),[['S14',70,'πολιτείας']])
 assert.equal(localizar('πολιτεία πολιτείας','πολιτεία',9),'πολιτείας')
 assert.throws(()=>localizar('ἀρετή','ἀρετή',1))
 assert.notEqual(norma('ἔθος'),norma('ἦθος'))
 assert.equal(norma('ἕξις'.normalize('NFD')),norma('ἕξις'))
 assert.deepEqual(cap.busquedas.find(b=>b.lema==='ἕξις').usos.map(t=>t.ref),['S22','S24'])
 assert.equal(cap.busquedas.find(b=>b.lema==='λόγος').usos[0].ref,'S22')
 const seguro=guardia({query:s=>s})
 assert.throws(()=>seguro.query('UPDATE prueba SET id=3'))
 assert.equal(seguro.query('SELECT 1'),'SELECT 1')
 const s={id:'phusis',sentidos:[{id:'a',label:'naturaleza'}]},f={id:'phusis'},otro={id:'otro'}
 const S={tree:{raices:[s]},ftree:{categorias:[f,otro]},N:{phusis:s},FN:{phusis:f,otro},FE:[{de:'phusis',a:'otro',id:'v'}],
  SUB:{a:{id:'a',conceptos_clave:['phusis']},b:{id:'b',conceptos_clave:['phusis']}},NODE_UNIT:{phusis:{sub:'a'}}}
 const nodes=new Map(),edges=new Map()
 const add=(key,label,props={})=>nodes.set(key,{key,label,props})
 const link=(from,type,to)=>edges.set(edges.size,{from,type,to,props:{}})
 const e='concepto:estatico:phusis',k='manifestacion:n1:m'
 add(e,'Concepto',{gr:'φύσις'});add('concepto:funcional:phusis','Concepto');add('concepto:funcional:otro','Concepto')
 link(e,'COMPARTE_ID','concepto:funcional:phusis')
 add(k,'Manifestacion');add('evidencia:n1:0','Evidencia')
 link(k,'MANIFIESTA',e);link(k,'FUNDAMENTADO_EN','evidencia:n1:0')
 add('lex.grc.x','Lexema',{lema:'φύσις'});add('oc.1','Ocurrencia',{forma:'φύσει',subunidad:'a'});link('oc.1','TIENE_LEXEMA','lex.grc.x')
 add('oc.2','Ocurrencia',{forma:'naturaleza',proposicionId:'prop.1'})
 add('sint.1','Sintagma',{texto:'por naturaleza'});link('sint.1','CONTIENE_OCURRENCIA','oc.2')
 const cat={nucleos:[{id:'n1',manifestaciones:[{id:'m',evidencia:0,concepto:'estatico:phusis',sentido:'a',expreso:true}],relaciones:[],evidencias:[{parrafo_local:1,subunidad:'a'}]}]}
 const v=inventario(S,{nodes,edges},cat,cap),d=v.datos
 const html=informe(cap,{...v,avisos:['<prueba>']})
 assert.ok(html.includes('&lt;prueba&gt;')&&html.includes('id="base"')&&html.includes('πολιτείας'))
 assert.equal((html.match(/<script>/g)||[]).length,1)
 assert.equal(d.arbol[1].empate,2);assert.equal(d.arbol[2].comparte,'');assert.equal(d.relaciones[0].estado,'falta ancla')
 assert.equal(d.sentidos[0].usos,1);assert.equal(d.lemas[0].usos,1)
 assert.deepEqual(d.ocurrencias.map(o=>o.tipo),['con localización','en formulación'])
 assert.equal(d.candidatos[0].lexemas,'lex.grc.x')
 edges.delete(2);assert.throws(()=>inventario(S,{nodes,edges},cat,cap),/sin respaldo/)
 return cap
}
