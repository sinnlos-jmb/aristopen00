// M2.6h · Instalador de la vista. No abre conexiones SQL.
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
const base='637046ac0b080f4ad8ed6ddb7486a08bd6d7b159ac382502a52d1e3ab02b2278'
const codigo=(directorio,nombres)=>nombres.map(n=>lf(read(new URL(directorio+n+'.mjs',import.meta.url))).replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
import {planosFedro} from '../m26f/plano.mjs'
import {repasoFedro,contextoFedro,perfilesFedro,consultaFedro} from '../m26g/contenido.mjs'
import {hitosFedro} from './revision.mjs'
const bloque='\n// M2.6h · Lectura y revisión de Fedro\n'+codigo('./',['revision'])
const cambios=[
["Volvé a Olimpia. Fedro perdió el combate. ¿Fracasó también en lo que se propuso al relevar al compañero?", "En Olimpia, Fedro vio cómo otro luchador se llevaba la corona. En la palestra, fue él quien perdió el combate. ¿Fracasó también en lo que se propuso al relevar al compañero?"],
["Fedro deja el pan y sonríe. ¿Qué sabemos con seguridad?", "Supongamos ahora que Fedro deja el pan y sonríe. ¿Qué sabemos con seguridad?"],
["Al comenzar elegiste <strong>", "Al comenzar exploraste primero esta respuesta. <strong>"],
["Lo viste sostener su propuesta y también revisarla.", "Lo viste proponer turnos y escuchar una objeción. Todavía ignoramos qué hará."],
["En §45 preguntábamos por la obra y la virtud. Al final del Libro I, Aristóteles vuelve al elogio.", "En §45 distinguimos la obra que admite un encomio de la virtud que elogiamos. En §52 Aristóteles llama virtudes a las disposiciones dignas de elogio. La pregunta por decidir las acciones por ellas mismas anticipa II.4."],
["En §52 Aristóteles llama virtudes a las disposiciones dignas de elogio. El título de esta parada reúne una pregunta del paseo y una lectura que habrá que precisar en los libros siguientes.", "Volvamos a la mano lastimada. ¿Alcanza con que Fedro haga lo que haría una persona justa?"],
["El contexto permite distinguir estos usos.", "Estas son pistas para explorar la riqueza de λόγος. Cada pasaje exige justificar qué sentido corresponde allí."],
["A la noche cesa la lucha. Si Fedro ha adquirido cierta disposición, puede conservarla mientras duerme. Al despertar tendrá ocasión de ejercerla.", "Fedro y el maestro duermen. Suponemos que el maestro conserva la virtud adquirida. Queda por averiguar qué ha adquirido Fedro. Años después, en Olimpia, ambos ven a un excelente luchador que no puede competir."],
["['Repartir las tareas','Una dificultad',13,'«Todos recibimos pan». Fedro descubre lo que esa respuesta deja oculto. Mientras los demás comen, siempre el mismo muchacho recoge los objetos. Hay dos repartos que examinar.'", "['Repartir las tareas','Una dificultad',52,'Fedro pregunta por qué siempre trabaja el mismo muchacho. El maestro le propone organizar turnos. Cuando un compañero se lastima una mano, Fedro ofrece reemplazarlo. El herido replica «¿Y cómo voy a aprender si lo haces tú?».'"],
["i===6?[13,52]:[ref]", "i===6?[52,13]:[ref]"],
["Fedro objeta la costumbre y propone turnos. La mano lastimada de un compañero lo obliga después a revisar su propia regla. Extendemos a la palestra el examen de lo propio de §13.", "El maestro dice que el valiente nunca retrocede. Fedro recuerda que dio un paso atrás para evitar que su compañero cayera sobre una piedra. Cuando el maestro le pregunta si sentía miedo, admite que aún no comprende del todo su propio motivo."],
["¿Se atreve a examinar su propuesta con el mismo rigor con que examinó la del maestro?", "¿Cómo pasa Fedro de discutir la afirmación del maestro a examinar su propia explicación?"],
["Un muchacho le pregunta a quién le toca mañana. Antes de contestar, Fedro le pregunta qué ha advertido en sus compañeros.", "Un muchacho le pregunta qué hacer si mañana le ordenan mantenerse firme. Fedro le devuelve la pregunta. «¿Qué crees que deberías tener en cuenta antes de decidirlo?»"],
["El afecto por el maestro vuelve difícil la objeción. Fedro puede honrar lo aprendido al someter a examen una práctica que el propio maestro acepta.", "El herido le devuelve a Fedro su propia pregunta por el aprendizaje. Años después, Fedro se atreve a interrogar al maestro sobre el coraje. En ambos casos, quien debía obedecer pide razones."],
["Fedro acepta que otro muchacho le muestre el límite de su propuesta. Al enseñar, puede ofrecer a sus discípulos esa misma oportunidad.", "Fedro admite ante el maestro que desconoce parte de lo que lo movió. Cuando le toca orientar a otro, espera antes de dar una orden. ¿Qué puede enseñar esa pausa?"],
["Fedro disiente del maestro, propone turnos y examina sus propias razones. Al final ocupa su lugar.", "El maestro propone a Fedro organizar turnos. Cuando un muchacho se lastima una mano, pregunta cómo aprenderá si Fedro lo reemplaza. Años después, el maestro afirma que el valiente nunca retrocede. Fedro recuerda que retrocedió para evitar que un compañero cayera sobre una piedra. Admite que sentía miedo y no sabe qué habría hecho sin la piedra. Un muchacho pregunta qué hacer si mañana le ordenan mantenerse firme. Fedro le pregunta qué debería tener en cuenta antes de decidir. Ocupa así el lugar del maestro."],
["En la escena del pan, deja el último trozo.", "La escena del pan explora alternativas. Para continuar el relato suponemos que deja el último trozo."],
[" <h2>El problema</h2>", " <h2 data-episodio=\"escucha\">El problema</h2>"],
["<article><small>Escena ${n%2+1}", "<article data-episodio=\"${e.id}\"><small>Escena ${n%2+1}"],
["<h2 tabindex=\"-1\">${s[0]}</h2>", "<h2 tabindex=\"-1\" data-episodio=\"${['lucha','reposo','apetito','decision'][i]}\">${s[0]}</h2>"],
["<h3>¿Qué entra en pugna?</h3>", "<h3 data-episodio=\"deseo\">¿Qué entra en pugna?</h3>"],
["<aside class=\"final52\">", "<aside class=\"final52\" data-episodio=\"maestro\">"],
["preguntárselo?</strong></p></aside>`", "preguntárselo?</strong></p></aside>${cierreFedro(vistos,revision,pasos[0][3],esc)}`"],
["  return `${escena(4)}", "  return `<p>Imaginemos que durante varios días Fedro le guardó pan al compañero que recogía los objetos. Hoy se pregunta por qué, mientras unos comen, siempre trabaja el mismo.</p>\n  ${escena(4)}"],
["Fedro se ha acostumbrado a guardar pan para el muchacho que recoge los objetos de la palestra. Hoy, cuando oye al maestro decir «Siempre lo ha hecho él», se queda a su lado.", "Al oír al maestro decir «Siempre lo ha hecho él», Fedro se queda a su lado."],
[" <h1 tabindex=\"-1\">De obedecer a decidir</h1>", " <h1 tabindex=\"-1\">De obedecer a decidir</h1>\n ${guiaFedro(i)}"],
[" </style>${btn('salir','← Paseos')}", " .ci26 .itinerario26{display:flex;flex-wrap:wrap;gap:5px;margin:.7rem 0 1rem}\n .ci26 .itinerario26 button{font-size:.89rem;padding:.42rem .68rem;margin:0}\n .ci26 .itinerario26 [aria-current=step]{box-shadow:inset 0 -3px currentColor;font-weight:bold}\n .ci26 [data-episodio]{scroll-margin-block:1.2rem}\n </style>${btn('salir','← Paseos')}"],
["<section><small>Una escena imaginada en la palestra griega</small>", "<p>En cada parada probá distintas respuestas. Podés cambiar de parecer y volver sobre lo que exploraste. Las escenas son nuestras. Los pasajes se abren en paralelo y las preguntas filosóficas quedan abiertas. El repaso con aciertos solo se pide para dialogar con la IA.</p>\n <section><small>Una escena imaginada en la palestra griega</small>"],
[" const k=b.dataset.cierre\n if(k==='consultas')", " const k=b.dataset.cierre\n if(/^tramo-[0-5]$/.test(k)){\n  const n=Number(k.at(-1))\n  if(n===5){irAEpisodio('p7');return}\n  i=n-1;pintar();return\n }\n if(k==='consultas')"],
[" function click(e){\n const b=e.target.closest('[data-cierre]')", " function irAEpisodio(id){\n  const destino=hitosFedro[Number(id.slice(1))]\n  if(!destino)return\n  const [nombre,parada]=destino\n  i=parada;pintar()\n  const texto=el.querySelector('[data-episodio=\"'+nombre+'\"]')\n  texto.tabIndex=-1;texto.focus({preventScroll:true});texto.scrollIntoView({block:'start'})\n }\n function click(e){\n const b=e.target.closest('[data-cierre]')"],
["abrirPlanoFedro(el,data,fuente,esc,estadoPlano,signal)", "abrirPlanoFedro(el,data,fuente,esc,estadoPlano,signal,irAEpisodio)"],
["function abrirPlanoFedro(el,data,fuente,esc,mem,signal)", "function abrirPlanoFedro(el,data,fuente,esc,mem,signal,irAEpisodio)"],
["${extra}${accion('leer','Leer en paralelo ↓')}", "${extra}${!idx&&!o.de?accion('escena','Ir a la escena →'):''}${accion('leer','Leer en paralelo ↓')}"],
["  if(k==='reset')return inicio(idx,true)", "  if(k==='escena'&&!idx&&/^p[0-8]$/.test(menu.value)){\n   const escenaId=menu.value\n   cerrar();irAEpisodio(escenaId);return\n  }\n  if(k==='reset')return inicio(idx,true)"],
[" <section><h2>Explorar las conexiones</h2>", " <details><summary>Explorar las conexiones · Versión por enlaces</summary>"],
["<div id=\"red26\" aria-live=\"polite\">${grafo()}</div></section></main>", "<div id=\"red26\" aria-live=\"polite\">${grafo()}</div></details></main>"],
["↓ ¿Hasta dónde lleva la escucha?<b>Disentir por amor a la verdad · §13</b>", "↓ ¿Qué puede objetar el compañero herido?<b>El reparto de las tareas</b>↓ ¿Por qué retrocedió Fedro ante la piedra?<b>Disentir por amor a la verdad · §13</b>"],
["  el.querySelector('#reconsiderar').innerHTML=segundaMirada()", "  el.querySelector('#reconsiderar').innerHTML=segundaMirada()\n  const balanceFinal=el.querySelector('.balance26'),estabaAbierto=balanceFinal.open\n  balanceFinal.outerHTML=cierreFedro(vistos,revision,pasos[0][3],esc)\n  el.querySelector('.balance26').open=estabaAbierto"]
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
 ok(sha(original)===base,'Se esperaba la vista de M2.6g sin cambios locales. Se conserva el archivo.')
 const proyeccion=editar(original)+bloque
 ok(!activa||proyeccion===txt,'La instalación difiere del paquete')
 ok(editar(proyeccion.slice(0,-bloque.length),true)===original,'No se pudo reconstruir la vista anterior')
 ok(hitosFedro.length===9&&new Set(hitosFedro.map(([id])=>id)).size===9,'Faltan destinos de lectura')
 for(const [id] of hitosFedro)ok(proyeccion.includes('data-episodio="'+id+'"')||proyeccion.includes("id:'"+id+"'")||proyeccion.includes("'"+id+"'"),'Falta episodio '+id)
 const syntax=spawnSync(process.execPath,['--check','--input-type=module'],{input:proyeccion,encoding:'utf8'})
 ok(syntax.status===0,'Error de sintaxis en la vista proyectada')
 const fin=actual.includes('\r\n')?'\r\n':'\n'
 return {path,actual,activa,original,nuevo:proyeccion.replaceAll('\n',fin)}
}
async function probar(root){
 console.log('Revisión del piloto · 4 paradas y desenlace · 9 accesos desde el SVG · balance final')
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
 ok(v.activa,'Se requiere M2.6h instalada')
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
 console.log('M2.6h VERIFICADA · Paseos, contrato de consultas, SVG, minigrafo y catálogo M2.6d')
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
 console.log('Paseos ·',v.activa?'M2.6h activa':'M2.6g activa · M2.6h simulada',sha(lf(v.nuevo)))
 if(modo==='--revertir'&&!v.activa)return console.log('M2.6g ya activa')
 if(modo!=='--revertir')await probar(root)
 if(modo==='--app')return servidor(root,config.port,v)
 if(modo==='--check')return console.log('Comprobación correcta · solo lectura · sin cambios en MariaDB')
 if(modo==='--aplicar'&&v.activa)return console.log('M2.6h ya aplicada')
 const ruta=join(homedir(),'.agora','respaldos','M26h-'+sha(resolve(v.path)).slice(0,20)+'.js')
 if(!v.activa&&!lstatSync(ruta,{throwIfNoEntry:false})){
  mkdirSync(dirname(ruta),{recursive:true,mode:0o700})
  writeFileSync(ruta,v.actual,{flag:'wx',mode:0o600,flush:true})
 }
 ok(lstatSync(ruta).isFile()&&lf(read(ruta))===v.original,'Respaldo incompatible')
 console.log('Respaldo privado validado en ~/.agora/respaldos')
 sustituir(v.path,v.actual,v.activa?read(ruta):v.nuevo)
 ok(vista(root).activa!==v.activa,'Revisá la escritura')
 console.log(v.activa?'M2.6g restaurada':'M2.6h aplicada')
}
main().catch(e=>{console.error('M2.6h DETENIDA · '+e.message);process.exitCode=1})
