// M3.0. El único cambio persistente es la instalación de archivos.
import {readFileSync,writeFileSync,existsSync,mkdirSync,renameSync,unlinkSync,lstatSync} from 'node:fs'
import {homedir} from 'node:os'
import {resolve,dirname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash,randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {pruebas} from './pruebas.mjs'
const root=resolve('.'),dir=dirname(fileURLToPath(import.meta.url))
const src=p=>import(pathToFileURL(resolve(root,p)).href)
const sha=v=>createHash('sha256').update(v).digest('hex')
const lf=v=>v.replace(/\r\n/g,'\n')
const digest=v=>v===null?null:sha(lf(v))
const ok=(t,m)=>{if(!t)throw Error(m)}
const respaldo=resolve(homedir(),'.agora','respaldos','m30-'+sha(root).slice(0,20))
function leer(p){
  if(!existsSync(p))return null
  ok(lstatSync(p).isFile(),'No es archivo regular '+p)
  return readFileSync(p,'utf8')
}
function archivos(){
  const pares=Object.entries(JSON.parse(leer(resolve(dir,'archivos.json'))))
  ok(pares.length===2,'Falta parte del paquete')
  return pares.map(([nombre,[antes,despues]])=>{
    ok(['public/Agora-Libro-II.html','public/js/lab/labNavigation.js'].includes(nombre),'Ruta inválida')
    const ruta=resolve(root,nombre),original=leer(ruta),final=leer(resolve(dir,'archivos',nombre))
    ok(digest(final)===despues,'Paquete incompleto '+nombre)
    const firma=digest(original)
    const anterior=nombre==='public/Agora-Libro-II.html'&&firma==='d864c0a397cb52924e453707b988577dcdad7c3dd4c1cb2307a4eca74aa5fd6e'
    ok(anterior||firma===antes||firma===despues,'Cambios locales o versión incompatible en '+nombre)
    if(nombre.endsWith('.js')){
      const t=spawnSync(process.execPath,['--check','--input-type=module'],{input:final,encoding:'utf8'})
      ok(t.status===0,'Sintaxis de '+nombre+' '+t.stderr)
    }
    return {nombre,ruta,original,final,antes,despues,anterior,activo:firma===despues,copia:resolve(respaldo,nombre)}
  })
}
function cambiar(ruta,previo,nuevo){
  ok(leer(ruta)===previo,'Cambió mientras se verificaba '+ruta)
  if(nuevo===null){unlinkSync(ruta);return}
  if(previo===null)mkdirSync(dirname(ruta),{recursive:true})
  const aux=ruta+'.'+randomUUID()+'.tmp'
  try{
    writeFileSync(aux,nuevo,{flag:'wx',flush:true})
    ok(leer(aux)===nuevo,'Fallo al preparar '+ruta)
    renameSync(aux,ruta)
  }finally{if(existsSync(aux))unlinkSync(aux)}
}
function instalar(lista,revertir){
  const cambios=lista.filter(f=>revertir?(f.activo||f.anterior):!f.activo)
  if(!cambios.length){console.log('Sin cambios. Estado ya alcanzado.');return}
  for(const f of cambios){
    if(!revertir&&f.antes!==null){
      mkdirSync(dirname(f.copia),{recursive:true,mode:0o700})
      if(!existsSync(f.copia))writeFileSync(f.copia,f.original,{mode:0o600,flag:'wx',flush:true})
      ok(leer(f.copia)===f.original,'Copia privada distinta '+f.nombre)
    }
    f.nuevo=revertir?(f.antes===null?null:leer(f.copia)):
      (f.original?.includes('\r\n')?lf(f.final).replaceAll('\n','\r\n'):f.final)
    ok(digest(f.nuevo)===(revertir?f.antes:f.despues),'Falta respaldo válido '+f.nombre)
  }
  const hechos=[]
  try{
    for(const f of cambios){
      cambiar(f.ruta,f.original,f.nuevo)
      hechos.push(f)
      ok(leer(f.ruta)===f.nuevo,'Error al verificar '+f.nombre)
    }
  }catch(e){
    for(const f of hechos.reverse())try{cambiar(f.ruta,f.nuevo,f.original)}catch{console.error('Revisar respaldo de '+f.nombre)}
    throw e
  }
  console.log('Respaldo privado',respaldo)
  console.log(revertir?'M3.0 REVERTIDA':'M3.0 APLICADA',cambios.length,cambios.length===1?'archivo':'archivos')
}

function antecedente(modo){
 const cli=resolve('m29/migracion.mjs')
 ok(digest(leer(cli))==='8f466d51edc81afd84e59b7e3deedcc83c79b45567952a04fd5c35c69b7754c4'&&digest(leer(resolve('m29/pruebas.mjs')))==='f1f7207df56a18bcb7e1e37e949ef0f0b7166406597e823976ea6988e6cdf0cc','Falta la versión de M2.9 de referencia. Revisá m29.')
 const op=modo==='--check'?'--check':'--app'
 console.log('Control previo de solo lectura · M2.9',op)
 const r=spawnSync(process.execPath,[cli,op],{stdio:'inherit',cwd:root})
 ok(r.status===0,'M2.9 no se pudo verificar. Revisá la salida anterior y la conexión'+(op==='--app'?' con el servidor local iniciado.':'.'))
}
async function servidor(lista){
 const {config}=await src('src/config.js')
 const base='http://127.0.0.1:'+config.port
 const get=async p=>{
  const r=await fetch(base+p,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(30000)})
  ok(r.ok,'HTTP '+r.status+' en '+p)
  return r
 }
 for(const f of lista){
  const r=await get(f.nombre.slice(6))
  ok(digest(await r.text())===f.despues,'El servidor entrega otra versión de '+f.nombre)
 }
 const d=await (await get('/api/biblioteca')).json()
 const dos=d.libros?.find(l=>l.libro===2)
 ok(d.obra==='EN'&&dos?.id==='II'&&['indice','parcial'].includes(dos.estado),'Revisar la biblioteca del II')
 const {createLabNavigation}=await src('public/js/lab/labNavigation.js')
 const links=[]
 const target={querySelector:()=>links[0],append:a=>links.push(a)}
 const app={ownerDocument:{createElement:()=>({dataset:{},style:{}})},querySelector:s=>s==='[data-manual]'?target:null}
 const actualizar=createLabNavigation(app,x=>x)
 actualizar('/lab');actualizar('/lab')
 ok(links.length===1&&links[0].href==='/Agora-Libro-II.html','Enlace del Laboratorio incompatible')
 console.log('OK · HTTP y acceso del catálogo · II',dos.estado,'·',dos.parrafos,'párrafos · M3.0 VERIFICADA')
}
async function main(){
 const modo=process.argv[2]
 ok(process.argv.length===3&&['--pruebas','--check','--aplicar','--app','--revertir'].includes(modo),'Usá --pruebas, --check, --aplicar, --app o --revertir')
 ok(resolve('m30')===dir,'Ejecutá desde la raíz de aristopen')
 const lista=archivos(),activos=lista.filter(f=>f.activo).length
 console.log('M3.0 ·',activos,'de',lista.length,'archivos instalados')
 const actualizar=activos===1&&lista.some(f=>f.anterior)
 if(actualizar)console.log('M3.0 anterior reconocida · pendiente actualizar la ficha de Irwin')
 if(modo==='--revertir')return instalar(lista,true)
 const paquete=nombre=>lista.find(f=>f.nombre===nombre).final
 await pruebas(paquete('public/Agora-Libro-II.html'),paquete('public/js/lab/labNavigation.js'))
 if(modo==='--pruebas')return
 ok(actualizar||activos===0||activos===lista.length||modo==='--aplicar','Instalación incompleta. Repetí --aplicar o --revertir.')
 if(modo==='--app')ok(activos===lista.length,'Aplicá primero M3.0')
 antecedente(modo)
 if(modo==='--check')console.log(actualizar?'M3.0 lista para actualizar · solo lectura':activos?'M3.0 activa · solo lectura':'M3.0 lista para instalar · solo lectura')
 if(modo==='--aplicar')instalar(lista,false)
 if(modo==='--app')await servidor(lista)
}
main().catch(e=>{console.error('M3.0 DETENIDA ·',String(e.message).slice(0,340));process.exitCode=1})
