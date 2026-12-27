import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync,lstatSync,unlinkSync} from 'node:fs'
import {resolve,join,dirname} from 'node:path'
import {homedir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {spawnSync} from 'node:child_process'
import {sustituir} from '../m22b/proyeccion.mjs'
import {firma,leer,validar} from './paseos.mjs'
import {publicar,existe,comprobar,preparar,exclusivo} from './almacen.mjs'

const ok=(x,m)=>{if(!x)throw Error(m)}
const lf=s=>s.replaceAll('\r\n','\n')
const texto=f=>read(f,'utf8')
const soloArchivo=f=>{ok(lstatSync(f).isFile(),'No se esperaba un enlace · '+f);return texto(f)}
const paquete=k=>lf(texto(new URL(k,import.meta.url)))
const previo='5c11ecca32f026a0994102fd287f0e621348c5d888e96e97fed3b7820be5cd25'
const huellaApp='4ebe17ee9e4ca8cd6d0ca01ca63b4da29c2fe3a92fdfb2ccf7b445477c6ccff9'
const modo=process.argv[2],arg=process.argv[3]
const rutaBase=join(homedir(),'.agora','respaldos','M27-'+firma(resolve('.')).slice(0,18))
const guardar=(p,s)=>write(p,s,{mode:0o600,flag:'wx',flush:true})
const archivos=(dir)=>{
 const vista=join(dir,'js/views/labPaseosView.js'),app=resolve('src/app.js'),modulo=resolve('src/labo/paseos-m27.mjs')
 const js=soloArchivo(vista),srv=soloArchivo(app),original=lf(srv)
 const imports="import {instalarPaseos} from './labo/paseos-m27.mjs'\nimport {getPool as poolPaseos} from './utils/db.js'\n"
 const ruta="  instalarPaseos(app,poolPaseos)\n"
 const base=original.replace(imports,'').replace(ruta,'')
 const conApi=imports+base.replace("  app.use('/api',",ruta+"  app.use('/api',")
 ok(firma(base)===huellaApp&&[base,conApi].includes(original),'src/app.js difiere de la base revisada. Se conservan los cambios locales.')
 const nueva=paquete('vista.js'),servicio=paquete('paseos.mjs')
 ok(firma(lf(js))===previo||lf(js)===nueva,'La vista no coincide con M2.6h ni M2.7')
 const presente=existsSync(modulo)
 if(presente)ok(lf(soloArchivo(modulo))===servicio,'Módulo de servidor modificado localmente')
 for(const s of [nueva,servicio,conApi]){
  const prueba=spawnSync(process.execPath,['--input-type=module','--check'],{input:s,encoding:'utf8'})
  ok(prueba.status===0,prueba.stderr||'Revisá la sintaxis del paquete')
 }
 const conservarFin=(antes,despues)=>antes.includes('\r\n')?despues.replaceAll('\n','\r\n'):despues
 const items=[
  {path:modulo,antes:presente?soloArchivo(modulo):null,despues:servicio,backup:null},
  {path:app,antes:srv,despues:conservarFin(srv,conApi),backup:'app.js',hash:huellaApp},
  {path:vista,antes:js,despues:conservarFin(js,nueva),backup:'vista.js',hash:previo}
 ]
 return {items,activa:presente&&original===conApi&&lf(js)===nueva,anterior:!presente&&original===base&&firma(lf(js))===previo}
}
function cambios(info,revertir){
 const pendientes=[]
 for(const x of info.items){
  let destino=x.despues
  if(x.backup){
   const f=join(rutaBase,x.backup)
   if(!existsSync(f)){
    ok(firma(lf(x.antes))===x.hash,'Falta el respaldo original de '+x.path)
    if(!revertir){mkdirSync(dirname(f),{recursive:true,mode:0o700});guardar(f,x.antes)}
   }
   const original=existsSync(f)?soloArchivo(f):x.antes
   ok(firma(lf(original))===x.hash,'Respaldo incompatible · '+f)
   if(revertir)destino=original
  }else if(revertir)destino=null
  if(x.antes!==destino)pendientes.push({...x,destino})
 }
 return revertir?pendientes.reverse():pendientes
}
function reemplazar(path,antes,despues){
 if(antes===null)guardar(path,despues)
 else if(despues===null){ok(soloArchivo(path)===antes,'Archivo cambiado · '+path);unlinkSync(path)}
 else sustituir(path,antes,despues)
}
function escribir(items){
 const hechos=[]
 try{
  for(const x of items){reemplazar(x.path,x.antes,x.destino);hechos.push(x)}
 }catch(e){
  for(const x of hechos.reverse())reemplazar(x.path,x.destino,x.antes)
  throw e
 }
}
async function verificarApp(config,doc){
 const get=async p=>{
  const r=await fetch('http://127.0.0.1:'+config.port+'/'+p,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(60000)})
  ok(r.ok,'HTTP '+r.status+' · '+p)
  return r
 }
 const remoto=await (await get('api/labo/paseos')).json()
 ok(remoto.revision===doc.revision&&JSON.stringify(remoto.edicion)===JSON.stringify(doc.edicion),'La API no sirve la edición activa. Reiniciá el servidor.')
 for(const p of ['js/views/labPaseosView.js','js/lab/botLabContract.js','js/lab/graphQuery.js','js/lab/cytoscapeLoader.js','vendor/cytoscape.min.js']){
  ok(lf(await (await get(p)).text())===lf(texto(join(config.publicDir,p))),'Revisá el archivo servido · '+p)
 }
 const cat=await (await get('lab/n1u1935e-nucleos-semanticos.json')).json()
 validar(remoto.edicion,cat)
 console.log('M2.7 VERIFICADA · MariaDB, índice de usos, API, vista, catálogo y dependencias del piloto')
}
const resumen=ed=>{
 const p=ed.paseos.find(p=>p.id==='obedecer-decidir')
 console.log(ed.paseos.length,'paseo(s) ·',Object.keys(ed.episodios).length,'episodios ·',ed.paseos.reduce((s,p)=>s+p.paradas.length,0),'paradas')
 console.log(p.titulo,'· 9 destinos SVG · 4 circuitos · 19 conceptos · 30 relaciones · 3 aciertos y 3 turnos')
 console.log('Hipótesis abierta ·',p.recursos.hipotesis.pregunta)
}
async function main(){
 const conArg=['--exportar','--validar','--publicar','--restaurar'].includes(modo)
 ok((conArg||['--check','--aplicar','--app','--revertir','--historial'].includes(modo))&&process.argv.length===(conArg?4:3),'Revisá las opciones en m27/README.md')
 const {config}=await import(pathToFileURL(resolve('src/config.js')).href)
 const info=archivos(config.publicDir)
 if(modo==='--revertir'){
  if(!info.anterior)escribir(cambios(info,true))
  return console.log('M2.6h restaurada · las revisiones SQL se conservan')
 }
 const semilla=JSON.parse(paquete('edicion.json'))
 validar(semilla)
 ok(firma(JSON.stringify(semilla))==='4fad3e9d4c90c95abaebf66473a9761850156fb8e39acf6ca17adec07b082a4f','La edición inicial cambió. Para editar usá --exportar y --publicar.')
 const pool=await import(pathToFileURL(resolve('src/utils/db.js')).href)
 try{
  const db=await pool.getPool().getConnection()
  try{
   const [m1]=await db.query('SELECT contenido FROM documentos WHERE clave=?',['labo.edicion.EN.I.7.27.v1'])
   ok(m1,'Falta la edición del Libro I en MariaDB.')
   const catalogo=JSON.parse(m1.contenido).catalogo
   ok(Array.isArray(catalogo?.horizontes_abiertos),'Falta el catálogo de interrogantes.')
   validar(semilla,catalogo)
   if(modo==='--aplicar')return await exclusivo(db,async()=>{
    const items=info.activa?[]:cambios(info,false)
    if(await existe(db)!==2)await preparar(db)
    const doc=await leer(db)??await publicar(db,null,semilla,catalogo)
    validar(doc.edicion,catalogo)
    await comprobar(db,doc)
    escribir(items)
    ok(archivos(config.publicDir).activa,'Revisá la instalación')
    resumen(doc.edicion)
    console.log('M2.7 activa ·',doc.revision)
    if(items.length)console.log('Respaldo privado en ~/.agora/respaldos')
   })
   const n=await existe(db)
   ok(n===2||(!n&&modo==='--check'&&!info.activa),'Tablas incompletas o no visibles. Revisá los permisos y ejecutá --aplicar para completar el alta.')
   const doc=n===2?await leer(db):null
   if(doc){validar(doc.edicion,catalogo);await comprobar(db,doc)}
   if(modo==='--check'){
    ok(doc||!info.activa,'Falta la edición activa en esta base')
    console.log('Paseos ·',info.activa?'M2.7 activa':'M2.7 simulada',doc?.revision??firma(JSON.stringify(semilla)))
    resumen(doc?.edicion??semilla)
    return console.log('Comprobación correcta · solo lectura')
   }
   ok(info.activa&&doc,'Primero aplicá M2.7')
   if(modo==='--app')return await verificarApp(config,doc)
   if(modo==='--historial')return console.table(await db.query('SELECT numero,anterior,publicada,huella FROM agora_paseos_ediciones ORDER BY numero DESC'))
   if(modo==='--exportar'){
    guardar(resolve(arg),JSON.stringify(doc,null,2)+'\n')
    return console.log('Copia editorial ·',arg,'·',doc.revision)
   }
   let copia
   if(modo==='--restaurar'){
    ok(/^[1-9]\d*$/.test(arg),'Indicá el número de revisión')
    const vieja=await leer(db,arg)
    ok(vieja,'No existe esa revisión')
    copia={...vieja,revision:doc.revision}
   }else copia=JSON.parse(soloArchivo(resolve(arg)).replace(/^\uFEFF/,''))
   ok(copia.revision===doc.revision,'La edición cambió. Exportá una copia actual y conciliá los cambios.')
   validar(copia.edicion,catalogo)
   resumen(copia.edicion)
   if(modo==='--validar')return console.log('Borrador compatible · solo lectura')
   const nueva=await exclusivo(db,()=>publicar(db,copia.revision,copia.edicion,catalogo))
   console.log(nueva.revision===doc.revision?'Sin cambios':'Edición publicada',nueva.revision)
  }finally{db.release()}
 }finally{await pool.closePool()}
}
main().catch(e=>{console.error('M2.7 DETENIDA ·',e.message,e.cause?.message||'');process.exitCode=1})
