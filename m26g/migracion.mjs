// M2.6g · Instalador de la vista. No abre conexiones SQL.
import {readFileSync,writeFileSync,lstatSync,mkdirSync} from 'node:fs'
import {join,resolve,dirname} from 'node:path'
import {pathToFileURL} from 'node:url'
import {homedir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {sha,exige as ok} from '../m22a/anclas.mjs'
import {sustituir} from '../m22b/proyeccion.mjs'
import {redFedro,consultasFedro} from '../m26e1/red.mjs'
import {estadoFedro,visiblesFedro} from '../m26e1/visor.mjs'
const rev='d3fadf51c3d6911492fce383baa19ee6fea0fc709fcf51354a8a189fc365cfe2'
const lf=t=>t.replaceAll('\r\n','\n'),read=p=>readFileSync(p,'utf8')
import {fichasFedro} from '../m26e1/fichas.mjs'
import {guardarFedro,leerFedro} from '../m26e1/json.mjs'
const base='e4732a11a1372d6305aa668ddfc8b91c932b0addf84eceb67eb3391bb02eb652'
const codigo=(directorio,nombres)=>nombres.map(n=>lf(read(new URL(directorio+n+'.mjs',import.meta.url))).replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
import {planosFedro} from '../m26f/plano.mjs'
import {repasoFedro,contextoFedro,perfilesFedro,consultaFedro} from './contenido.mjs'
const bloque='\n// M2.6g · Consultas IA\n'+codigo('./',['contenido','consultas'])
const cambios=[
 ["cierreUno(el,data,render,controlesTamanoLector,abort.signal)","cierreUno(el,data,render,controlesTamanoLector,abort.signal,n=>{cap.remaining=n;if(mode==='generate'&&!canGenerate(cap))mode=defaultPaseoMode(cap)})"],
 ["function cierreUno(el,data,volver,herramientas=controlesTamanoLector,signal){","function cierreUno(el,data,volver,herramientas=controlesTamanoLector,signal,actualizarCupo){\n const sesionFedro=estadoConsultaFedro(data)"],
 ['${btn("minired","Abrir minigrafo ↗")}','${btn("minired","Minigrafo ↗")} ${btn("consultas","Consultas IA ↗")}'],
 [" if(k==='plano'){abrirPlanoFedro"," if(k==='consultas'){abrirConsultaFedro(el,data,fuente,esc,sesionFedro,signal,actualizarCupo);return}\n if(k==='plano'){abrirPlanoFedro"],
 ['<details><summary>Versión textual · Hipótesis de formación</summary>', '<details><summary>Hipótesis abierta · ${esc(vueltaFedro.titulo)}</summary><p>${esc(vueltaFedro.texto)}</p><ul>${vueltaFedro.cambios.map(c=>"<li>"+esc(c)+"</li>").join("")}</ul><p><strong>${esc(vueltaFedro.limite)}</strong></p>${btn("consultas","Discutir la hipótesis · Consultas IA")}</details><details><summary>Versión textual · Hipótesis de formación</summary>']
]
function editar(t,invertir=false){
 for(const [a,b] of cambios){
  const de=invertir?b:a
  ok(t.split(de).length===2,'Revisá la ubicación del diagrama en Paseos')
  t=t.replace(de,()=>invertir?a:b)
 }
 return t
}
function vista(root){
 const path=join(root,'js/views/labPaseosView.js')
 ok(lstatSync(path).isFile(),'Falta la vista de Paseos')
 const actual=read(path),txt=lf(actual),activa=txt.endsWith(bloque)
 const original=activa?editar(txt.slice(0,-bloque.length),true):txt
 ok(sha(original)===base,'Se esperaba la vista de M2.6f sin cambios locales. Se conserva el archivo.')
 const proyeccion=editar(original)+bloque
 ok(!activa||proyeccion===txt,'La instalación difiere del paquete')
 const syntax=spawnSync(process.execPath,['--check','--input-type=module'],{input:proyeccion,encoding:'utf8'})
 ok(syntax.status===0,'Error de sintaxis en la vista proyectada')
 const fin=actual.includes('\r\n')?'\r\n':'\n'
 return {path,actual,activa,original,nuevo:proyeccion.replaceAll('\n',fin)}
}
async function probar(root){
 const g=redFedro(),s=estadoFedro()
 ok(g.nodes.size===19&&g.edges.size===30&&g.guias.length===9,'Universo inválido')
 for(const {props:p} of [...g.nodes.values(),...g.edges.values()])ok(p.ficha&&p.pregunta,'Falta ficha o pregunta')
 for(const centro of g.nodes.keys()){
  s.centro=centro;s.abiertos=new Set([centro])
  ok(visiblesFedro(g,s).size>1,'Aislado '+centro)
  s.abiertos=new Set(g.nodes.keys())
  ok(visiblesFedro(g,s).size===19,'Grafo desconectado')
 }
 const planos=planosFedro(g,fichasFedro,[...new Set([...g.nodes.values(),...g.edges.values()].map(t=>t.props.pregunta))].map(id=>({id,pregunta:id})))
 ok(planos.length===5&&planos[0].nodos.length===9&&planos[0].enlaces.length===12,'Esquema incompleto')
 for(const [j,p] of planos.entries()){
   const ids=new Set(p.nodos.map(n=>n.id))
   for(const t of [...p.nodos,...p.enlaces])ok(t.texto&&t.pregunta&&t.refs.length&&t.refs.every(i=>Number.isInteger(i)&&i>0&&i<=52),'Ficha incompleta '+t.id)
   for(const t of p.enlaces)ok(ids.has(t.de)&&ids.has(t.a),'Falta extremo '+t.id)
   if(j)ok(p.enlaces.every((e,i)=>e.de===p.nodos[i].id&&e.a===p.nodos[(i+1)%p.nodos.length].id),'Circuito abierto '+j)
 }
 console.log('Diagrama SVG · 9 escenas · 8 transiciones · 4 vueltas · 4 circuitos con fichas')
 const {validateBotRequest,BOT_MAX_FOLLOWUPS}=await import(pathToFileURL(join(root,'js/lab/botLabContract.js')).href)
 ok(BOT_MAX_FOLLOWUPS===2,'Revisá la cantidad de turnos del banco de bots')
 const elegibles=repasoFedro.flatMap(x=>x.fichas)
 ok(repasoFedro.length===3&&new Set(elegibles).size===elegibles.length&&elegibles.every(i=>fichasFedro[i]?.quiz),'Revisá las preguntas del repaso')
 const sim={perfil:'dit-luna',perfiles:perfilesFedro({profiles:[{id:'dit-luna',provider:'dit'}]}),paso:3,turnos:[],contexto:contextoFedro(new Map())}
 for(let i=0;i<3;i++){
  const q=validateBotRequest(consultaFedro(sim,'Una pregunta','fedro-prueba-'+i))
  ok(q.previousId===sim.turnos.at(-1)?.id,'Historial inválido')
  sim.turnos.push({id:q.requestId})
 }
 let bloqueado=false
 try{consultaFedro(sim,'Cuarta pregunta','fedro-prueba-3')}catch{bloqueado=true}
 ok(bloqueado,'Turno adicional')
 console.log('Consultas IA · 3 aciertos · 3 turnos · Hipótesis abierta sobre las cuatro vueltas')
 const fichas=Object.values(fichasFedro)
 ok(fichas.length===12&&fichas.filter(f=>f.quiz).length===11,'Revisá las fichas')
 for(const k of ['inicio','completo',...g.guias.keys()]){
  const {quiz,refs}=fichasFedro[k]
  ok(quiz.length===5&&[0,1,2].includes(quiz[1])&&quiz.slice(2).every(a=>a.length===2)&&refs.length>0,'Revisá el mini-enigma '+k)
 }
 const cy={width:()=>800,height:()=>600,zoom:()=>1,pan:()=>({x:0,y:0}),getElementById:id=>({position:()=>g.nodes.get(id).position})}
 const doc=guardarFedro(g,s,cy)
 ok(leerFedro(g,JSON.parse(JSON.stringify(doc))).pos.deseo.x===g.nodes.get('deseo').position.x,'Revisá la vista JSON')
 let rechazado=false
 try{leerFedro(g,{...doc,nodos:[]})}catch{rechazado=true}
 ok(rechazado,'Se aceptó una vista incompleta')
 const {runGraphQuery}=await import(pathToFileURL(join(root,'js/lab/graphQuery.js')).href)
 const totales=consultasFedro.map(([,q])=>runGraphQuery(q,g).total)
 ok(totales.join()==='1,2,7,19,1','Revisar Cypher local · '+totales.join())
 let bloqueo=false
 try{runGraphQuery('DELETE n',g)}catch{bloqueo=true}
 ok(bloqueo,'El motor debe ser de lectura')
 ok(read(join(root,'js/lab/cytoscapeLoader.js')).includes('cargarCytoscape'),'Revisá el cargador')
 ok(lstatSync(join(root,'vendor/cytoscape.min.js')).size>10000,'Revisá Cytoscape local')
 
 console.log('19 conceptos · 30 relaciones con ficha · 5 recorridos · 4 circuitos · 5 consultas Cypher')
}
async function servidor(dir,port,v){
 ok(v.activa,'Se requiere M2.6g instalada')
 const get=async path=>{
  const r=await fetch('http://127.0.0.1:'+port+'/'+path,{redirect:'error',signal:AbortSignal.timeout(60000),cache:'no-store'})
  ok(r.ok,'HTTP '+r.status+' en '+path);return r
 }
 for(const path of ['js/views/labPaseosView.js','js/lab/botLabContract.js','js/lab/graphQuery.js','js/lab/cytoscapeLoader.js','vendor/cytoscape.min.js']){
  ok(lf(await (await get(path)).text())===lf(read(join(dir,path))),'Servidor desactualizado · '+path)
 }
 const cat=await (await get('lab/n1u1935e-nucleos-semanticos.json')).json()
 ok(cat.revision_catalogo===rev&&cat.horizontes_abiertos.length===114,'Revisar la revisión de M2.6d')
 const g=redFedro()
 for(const {props:p} of [...g.nodes.values(),...g.edges.values()])ok(cat.horizontes_abiertos.some(q=>q.id===p.pregunta&&q.estado==='pendiente'),'Falta '+p.pregunta)
 console.log('M2.6g VERIFICADA · Paseos, contrato de consultas, SVG, minigrafo y catálogo M2.6d')
 try{
  const r=await fetch('http://127.0.0.1:'+port+'/api/llm/bots',{headers:{Origin:'http://127.0.0.1:'+port},redirect:'error',signal:AbortSignal.timeout(6000)})
  const b=await r.json()
  const ps=perfilesFedro(b)
  console.log(ps.length?'Perfiles disponibles · '+ps.map(p=>p.nombre).join(' · '):'AVISO · '+(b.error||'Sin perfiles Luna, Terra o Sol disponibles.'))
 }catch{console.log('AVISO · Revisá la disponibilidad del banco de bots desde la aplicación.')}
 console.log('Sin enviar preguntas ni gastar turnos de IA')
}
async function main(){
 const modo=process.argv[2]
 ok(process.argv.length===3&&['--check','--aplicar','--app','--revertir'].includes(modo),'Elegí --check, --aplicar, --app o --revertir')
 const {config}=await import(pathToFileURL(resolve('src/config.js')).href)
 const root=config.publicDir,v=vista(root)
 console.log('Paseos ·',v.activa?'M2.6g activa':'M2.6f activa · M2.6g simulada',sha(lf(v.nuevo)))
 if(modo==='--revertir'&&!v.activa)return console.log('M2.6f ya activa')
 if(modo!=='--revertir')await probar(root)
 if(modo==='--app')return servidor(root,config.port,v)
 if(modo==='--check')return console.log('Comprobación correcta · solo lectura · sin cambios en MariaDB')
 if(modo==='--aplicar'&&v.activa)return console.log('M2.6g ya aplicada')
 const ruta=join(homedir(),'.agora','respaldos','M26g-'+sha(resolve(v.path)).slice(0,20)+'.js')
 if(!v.activa&&!lstatSync(ruta,{throwIfNoEntry:false})){
  mkdirSync(dirname(ruta),{recursive:true,mode:0o700})
  writeFileSync(ruta,v.actual,{flag:'wx',mode:0o600,flush:true})
 }
 ok(lstatSync(ruta).isFile()&&lf(read(ruta))===v.original,'Respaldo incompatible')
 console.log('Respaldo privado validado en ~/.agora/respaldos')
 sustituir(v.path,v.actual,v.activa?read(ruta):v.nuevo)
 ok(vista(root).activa!==v.activa,'Revisá la escritura')
 console.log(v.activa?'M2.6f restaurada':'M2.6g aplicada')
}
main().catch(e=>{console.error('M2.6g DETENIDA · '+e.message);process.exitCode=1})
