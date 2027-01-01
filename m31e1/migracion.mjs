import {resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {pruebas as capitulo} from '../m31c/pruebas.mjs'
import {inventario} from '../m31c/inventario.mjs'
import {pruebas} from './pruebas.mjs'
import {cargar} from './carga.mjs'
import {analizar,contrastar,recuperar,hash,ok,arg,analogia,formacion,puentes,conexiones} from './lexico.mjs'
import {informe} from './informe.mjs'

const firmaC='fa1f4b83d78c98d608551b979d81f6f079e0fa75b50dfd70a28bb7444b4a7cbe'
async function auditar(ref,http){
 const {S,g,cat,usos,revision,conjunta,argumentos}=await cargar(http)
 ok(hash(argumentos)===hash(arg),'Cambió la edición argumentativa')
 const v=inventario(S,g,cat,capitulo())
 ok(v.firma===firmaC,'Cambió el inventario M3.1c · '+v.firma)
 ok(v.datos.usos.length===usos.manifestaciones.length&&v.datos.contexto.length===usos.relaciones_contextuales.length,'Discrepancia SQL y grafo')
 const r=analizar(g),m=recuperar(g)
 const avisos=[...v.avisos,...contrastar(r,ref),...m.faltas]
 if(r.locales.length!==164||r.locales.some(v=>v.tipo!=='con localización'))avisos.push('Revisar los registros ya localizados')
 if(r.sintagmas!==143||r.filas.length!==223)avisos.push('Revisar el total de sintagmas o de ocurrencias')
 if(m.ambito!==v.datos.formacion.length)avisos.push('Diferencia de ámbito con el inventario')
 const pares=r.alineaciones.filter(v=>v.tipo==='Ocurrencia → Ocurrencia')
 if(r.alineaciones.length!==33||pares.length!==1||pares[0].origen!=='oc.ergon.libro1.10'||pares[0].destino!=='oc.ergon.p03.funcion')avisos.push('Revisar alineación de ἔργον')
 if(conjunta){
  ok(hash(analizar(conjunta))===hash(r),'Diferencias léxicas entre I e I–II')
  const j=recuperar(conjunta)
  for(const k of ['identificados','otros','faltas','evidencias','notas'])ok(hash(j[k])===hash(m[k]),'Diferencias entre I e I–II · '+k)
 }
 return {modo:http?'MariaDB y HTTP':'MariaDB y grafo local',revision,firma:v.firma,r,m,avisos}
}
async function main(){
 const modo=process.argv[2],op=['--pruebas','--check','--app','--html','--json','--cuaderno']
 ok(process.argv.length===3&&op.includes(modo)&&resolve('m31e1')===dirname(fileURLToPath(import.meta.url)),'Desde la raíz usá '+op.join(' | '))
 const ref=pruebas(),offline=['--cuaderno','--pruebas'].includes(modo)
 const d=offline?{modo:'Fuentes del repositorio · sin conexión',r:ref,avisos:[]}:await auditar(ref,modo!=='--check')
 const {r,m,avisos}=d
 if(avisos.length)process.exitCode=2
 if(modo==='--html'||modo==='--cuaderno'){
  const h=informe(d)
  process.stdout.write(h.replace(/[^\x00-\x7f]/gu,c=>'&#'+c.codePointAt(0)+';'))
  return
 }
 if(modo==='--json'){
  process.stdout.write(JSON.stringify({...d,formacion,conexiones,puentes,analogia},null,2).replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))+'\n')
  return
 }
 console.log('M3.1e.1 ·',d.modo,'· solo lectura')
 console.log('OK · rutas anidadas, ciclos, empates, alineación, lemas, M2.3q simulado y H06')
 for(const f of r.conteo)console.log('Formulaciones ·',f.autor,'·',f.proposiciones,'proposiciones ·',f.ocurrencias,'ocurrencias')
 console.log('Sintagmas',r.sintagmas,'· en formulación',r.filas.filter(o=>!o.observacion).length,'· sin resolver',r.filas.filter(o=>o.observacion).length)
 console.log('M2.3q original · 11 lexemas · 5 sintagmas · 19 ocurrencias · 9 preguntas · 5 evidencias y 6 notas')
 if(m){
  console.log('Consulta conjunta',d.revision,'\nInventario M3.1c',d.firma)
  console.log('Localizadas',r.locales.length,'· total',r.locales.length+r.filas.length,'· alineaciones',r.alineaciones.length)
  console.log('Ámbito disposicion_habituacion ·',m.ambito,'· identificados',m.identificados,'de 44 · adicionales',m.otros.length)
  const tipos={}
  for(const v of m.otros)tipos[v.tipo]=(tipos[v.tipo]||0)+1
  if(m.otros.length)console.log('Otros nodos del ámbito',tipos,'· ver detalle en --html')
  console.log('Cotejo M2.3q ·',m.esperadas,'vínculos de base ·',m.relaciones.length,'aristas incidentes ·',m.faltas.length,'diferencias')
  for(const aviso of avisos.slice(0,12))console.log('REVISAR ·',aviso)
  console.log('M3.1e.1',avisos.length?'REVISAR · '+avisos.length+' diferencias (detalle en --html o --json)':'VERIFICADA','· sin escrituras ni IA')
 }else console.log('OK · fuentes de referencia y pruebas sin MariaDB')
}
main().catch(e=>{console.error('M3.1e.1 DETENIDA ·',e.sql||e.errno||e.sqlState?'MariaDB · '+(e.code||'revisar conexión'):String(e.message).slice(0,480));process.exitCode=1})
