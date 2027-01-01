import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {exigir} from './lectura.mjs'
import {pruebas} from './pruebas.mjs'
import {cargar} from './fuentes.mjs'
import {inventario} from './inventario.mjs'
import {informe} from './informe.mjs'
async function main(){
 const modo=process.argv[2]
 exigir(process.argv.length===3&&resolve('m31c')===dirname(fileURLToPath(import.meta.url))&&['--pruebas','--check','--app','--html'].includes(modo),'Desde la raíz usá --pruebas, --check, --app o --html. Solo lectura.')
 const html=modo==='--html',log=html?()=>{}:console.log
 const cap=pruebas(),mal=cap.marcas.filter(t=>t.estado==='parcial')
 log('OK · pruebas de límites, lemas, empates, aristas y evidencia · grafo de ensayo')
 log('II.1 · 25 recortes ·',cap.entradas,'marcas propuestas ·',cap.marcas.length,'posiciones ·',cap.marcas.length-mal.length,'íntegras ·',mal.length,'parcial')
 for(const m of mal)log('REVISAR · borrador',m.ref,m.parrafo,'posición local',m.indice,'·',m.forma,'→',m.completa)
 log('Formas completas de la lista ·',cap.busquedas.filter(b=>b.usos.length).length,'de',cap.busquedas.length,'búsquedas con resultado ·',cap.sintagmas.length,'expresiones propuestas')
 if(modo==='--pruebas')return
 const real=modo!=='--check'
 const {S,g,cat,usos,revision}=await cargar(real)
 const v=inventario(S,g,cat,cap)
 exigir(v.datos.usos.length===usos.manifestaciones.length&&v.datos.contexto.length===usos.relaciones_contextuales.length,'Discrepancia SQL y grafo')
 exigir(v.datos.arbol.length===288&&v.datos.relaciones.length===80,'Cobertura distinta de M3.1b')
 log('Consulta conjunta',revision)
 if(usos.familias_relacion_contextual&&usos.tipos_relacion_contextual)log('M1 ·',usos.familias_relacion_contextual.length,'familias y',usos.tipos_relacion_contextual.length,'tipos contextuales')
 for(const s of v.resumen)log(s)
 for(const c of v.datos.candidatos.filter((x,i)=>i<15||['πράττω / πράσσω','βούλημα','πολιτεία'].includes(x.lema))){
  log(c.lema,'· II',c.formasII||'—','· candidatos del I', [c.estaticos,c.funcionales,c.lexemas].filter(Boolean).join(' / ')||'sin coincidencia directa')
 }
 log('Avisos de inventario ·',v.avisos.length)
 for(const msg of v.avisos.slice(0,10))log('REVISAR ·',msg)
 log('Huella de inventario',v.firma)
 if(html){
  // ASCII en la salida para que la redirección también funcione en consolas de Windows.
  const s=informe(cap,v),pos=s.indexOf('<script>')
  process.stdout.write(s.slice(0,pos).replace(/[^\x00-\x7f]/gu,t=>'&#'+t.codePointAt(0)+';')+s.slice(pos).replace(/[^\x00-\x7f]/gu,t=>'\\u{'+t.codePointAt(0).toString(16)+'}'))
 }else log('M3.1c ·',real?'SQL y HTTP verificados':'SQL y grafo local verificados','· sin escrituras ni IA')
}
main().catch(e=>{console.error('M3.1c DETENIDA ·',e.sql||e.errno||e.sqlState?'MariaDB · '+(e.code||'revisar conexión'):String(e.message).slice(0,340));process.exitCode=1})
