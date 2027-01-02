import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {base,pruebas,controles,comparar} from './pruebas.mjs'
import {inventario,firma} from './inventario.mjs'
import {html} from './informe.mjs'
function exigir(v,t){if(!v)throw Error(t)}
function informar(d){
 const r=d.resumen
 console.log('M3.1i.1 · '+d.origen+' · solo lectura')
 console.log('OK · identidades, roles por paso, dos padres, adaptaciones, ciclos, dos libros, coincidencias y C12 · pruebas sin conexión')
 console.log('Fichas '+r.fichas+' · SUBFICHA '+r.subfichas+' · ADAPTA '+r.adaptaciones+' · RELACION_EDITORIAL '+r.editoriales+' · pares ficha–núcleo '+r.pares)
 console.log('Articulaciones utilizadas '+r.articulaciones+' · conexiones '+r.conexiones+' · fichas con varios padres '+r.multipadres)
 for(const f of d.fichas){
  console.log(f.key+' · '+f.titulo+' · núcleos '+(f.nucleos.map(x=>x.id).join('/')||'—')+' · articulaciones '+(f.articulaciones.map(a=>a.replace(/^art\./,'')).join('/')||'—'))
  if(f.padres.length>1)for(const e of f.padres)console.log('  ↳ '+e.from+' · '+(e.props.rol||'composición'))
  for(const e of f.examen)console.log('  '+e.codigo+' examina '+e.miembro+' · '+e.apoyos.length+' apoyos originales')
  if(f.coincidencias.length)console.log('  Mismo párrafo en I · '+f.coincidencias.map(c=>c.codigo).join(' '))
 }
 for(const n of d.compartidos)console.log('Compartido · '+n.id+' · '+n.fichas.join(' / '))
 if(!d.parcial){
  for(const a of d.articulaciones.filter(a=>a.usos.length))console.log(a.id+' · '+a.miembros.length+' miembros · '+a.nexos.length+' nexos explícitos')
  console.log('M3.1h · I 3198/9191 · conjunta 3622/11085 · '+d.revision)
 }
 console.log('Propuestas sin alta · '+d.propuestas.length+' fichas · sin asignar en la propuesta '+(d.pendientes.join(' ')||'—'))
 for(const t of d.titulos)console.log('Títulos semejantes · '+t.claves.join(' / '))
 for(const t of [...d.cambios,...d.avisos,...d.errores])console.log('REVISAR · '+t)
 console.log('Huella del inventario '+d.firma)
 console.log(d.parcial?'M3.1i.1 · referencia parcial · sin MariaDB ni HTTP':
  'M3.1i.1 · '+(d.errores.length||d.cambios.length||d.avisos.length?'REVISAR':'VERIFICADA')+' · sin escrituras ni IA')
}
async function ejecutar(){
 const args=process.argv.slice(2),formatos=['--html','--json'],modos=['--pruebas','--check','--app']
 const modo=args.find(x=>modos.includes(x))||'--check',formato=args.find(x=>formatos.includes(x))
 exigir(args.length>0&&args.every(x=>[...modos,...formatos].includes(x))&&args.filter(x=>modos.includes(x)).length<=1&&args.filter(x=>formatos.includes(x)).length<=1,'Usá --pruebas, --check o --app. Formato opcional --html o --json. No hay modo de escritura.')
 pruebas()
 let inv=base,revision='Selección documental de referencia',origen='Fuentes de referencia',parcial=modo==='--pruebas'
 if(!parcial){
  exigir(resolve(fileURLToPath(new URL('.',import.meta.url)))===resolve('m31i1'),'Ejecutá desde la raíz de aristopen')
  const log=console.log
  try{
   if(formato)console.log=(...a)=>console.error(...a)
   const {tomar,cargar}=await import('./carga.mjs')
   const datos=await tomar()
   const obtener=async real=>{
    const {g,j}=await cargar(real,datos)
    const previo=inventario(g),actual=inventario(j)
    exigir(firma(previo.fichas.map(f=>[f.key,f.id,f.titulo]))===firma(actual.fichas.map(f=>[f.key,f.id,f.titulo]))&&firma(previo.incidencias)===firma(actual.incidencias),'Las identidades o los enlaces de ficha cambian entre I y la consulta conjunta')
    return actual
   }
   inv=await obtener(false);revision=datos.d.revision;origen='MariaDB y grafo local'
   if(modo==='--app'){
    const servidor=await obtener(true)
    exigir(firma(servidor)===firma(inv),'Los inventarios HTTP y local difieren. Revisá la versión del servidor.')
    origen='MariaDB, grafo local, HTTP y 409'
   }
  }finally{console.log=log}
 }
 const d={...inv,parcial,origen,revision,firma:firma(inv),cambios:comparar(inv),errores:controles(inv)}
 if(formato==='--html')process.stdout.write(html(d)+'\n')
 else if(formato==='--json')process.stdout.write(JSON.stringify(d,null,2)+'\n')
 else informar(d)
 if(d.errores.length)process.exitCode=1
}
ejecutar().catch(e=>{
 console.error('M3.1i.1 DETENIDA · '+(e.sql||e.sqlState||e.errno?'Revisá la conexión y la edición de MariaDB':e.message==='fetch failed'?'No se pudo contactar al servidor local. Iniciá la app y repetí --app.':String(e.message).slice(0,420)))
 process.exitCode=1
})
