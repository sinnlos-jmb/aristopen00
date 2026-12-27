import {readFileSync as read,writeFileSync,mkdirSync,lstatSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {sustituir} from '../m22b/proyeccion.mjs'
const sha=s=>createHash('sha256').update(s).digest('hex')
const lf=s=>s.replaceAll('\r\n','\n')
const ok=(x,m)=>{if(!x)throw Error(m)}
const cambios=JSON.parse(read(new URL('cambios.json',import.meta.url)))
const huellas=['4e79bd64a3bda5238aa0781c1d2b3bc1e052fc63f93264afb98a6b55733a3c3e','02a5e69fd83457fa3610400817d2198304ba2678526e4efe339da4ddea3f3e5c']
const copia=join(homedir(),'.agora','respaldos','M27a-'+sha(resolve('.')).slice(0,18))
const abrir=p=>{ok(lstatSync(p).isFile(),'Revisá el archivo '+p);return read(p,'utf8')}
function revisar(dir){
 return Object.entries(cambios).map(([ruta,pares],idx)=>{
   const path=join(dir,'js',ruta),antes=abrir(path),t=lf(antes).trimEnd()
   const activa=pares.every(([,b])=>t.includes(b))
   const aplicar=(s,rev)=>pares.reduce((acc,par)=>{
     const [a,b]=rev?[par[1],par[0]]:par
     ok(acc.split(a).length===2,'Se conserva '+ruta+' porque difiere de la versión revisada.')
     return acc.replace(a,()=>b)
   },s)
   const base=activa?aplicar(t,true):t
   ok(sha(base)===huellas[idx],'Cambios locales o base distinta en '+ruta)
   const nuevo=aplicar(base,false)
   ok(!activa||t===nuevo,'Revisá la proyección de '+ruta)
   const r=spawnSync(process.execPath,['--input-type=module','--check'],{input:nuevo,encoding:'utf8'})
   ok(r.status===0,r.stderr||'Sintaxis incorrecta')
   const fin=lf(antes).slice(t.length)
   return {ruta,path,antes,activa,backup:join(copia,ruta.split('/').at(-1)),despues:antes.includes('\r\n')?(nuevo+fin).replaceAll('\n','\r\n'):nuevo+fin,base}
 })
}
async function comprobar(config,archivos){
 ok(archivos.every(a=>a.activa),'Aplicá la actualización antes de --app')
 const get=async p=>{
   const r=await fetch('http://127.0.0.1:'+config.port+'/'+p,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(60000)})
   ok(r.ok,p+' · HTTP '+r.status)
   return r
 }
 for(const a of archivos)ok(lf(await (await get('js/'+a.ruta)).text())===lf(a.antes),'La aplicación sirve otra versión de '+a.ruta)
 const json=async p=>(await get(p)).json()
 const [datos,cat,doc]=await Promise.all(['api/contenido','lab/n1u1935e-nucleos-semanticos.json','api/labo/paseos'].map(json))
 const {buildStore}=await import(pathToFileURL(join(config.publicDir,'js/store.js')))
 const s=buildStore(datos.tags,datos).repo.getStats()
 const conceptos=new Set(),divisiones=new Set()
 function recorrer(ns){for(const n of ns){(n.rel==='division'?divisiones:conceptos).add(n.id);recorrer(n.hijos||[])}}
 recorrer(datos.estatico.raices)
 ok(conceptos.size>0&&conceptos.size===s.totalConceptos&&divisiones.size===s.divisiones,'Revisá el árbol estático')
 ok(s.totalFaqs===new Set(datos.tags.faqs.filter(x=>x.pregunta?.trim()).map(x=>x.id)).size,'Revisá las FAQ')
 ok(s.subunidades>0&&s.ultimoBekker&&s.parrafos>0,'Revisá las referencias Bekker')
 console.log('Lectura ·',s.unidades,'unidades ·',s.parrafos,'párrafos ·',s.subunidades,'subunidades ·',s.ultimoBekker)
 console.log('Árbol estático ·',s.totalConceptos,'conceptos ·',s.sentidos,'sentidos ·',s.divisiones,'divisiones')
 console.log('Diálogo ·',s.totalFaqs,'FAQ registradas ·',s.trayectosPublicados,'trayectos publicados')
 const {createLandingView}=await import(pathToFileURL(join(config.publicDir,'js/views/landing.js')))
 ok(typeof createLandingView==='function','Revisá la vista de portada')
 const hs=cat.horizontes_abiertos.filter(q=>q.estado==='pendiente')
 console.log('Investigación ·',cat.nucleos.length,'núcleos ·',cat.nucleos.reduce((s,n)=>s+n.evidencias.length,0),'vínculos ·',hs.length,'preguntas abiertas')
 const ps=doc.edicion.paseos.filter(p=>p.coleccion==='Cierre libro uno')
 const ids=new Set()
 function usos(xs){for(const b of xs){if(b.tipo==='episodio'){ok(Object.hasOwn(doc.edicion.episodios,b.id),'Falta '+b.id);ids.add(b.id)}if(Array.isArray(b.contenido))usos(b.contenido)}}
 for(const p of ps){usos(p.presentacion);p.paradas.forEach(a=>usos(a.bloques))}
 ok(ps.length&&ids.size,'No hay paseos de Cierre libro uno')
 console.log('Cierre libro uno ·',ps.length,'paseo(s) ·',ps.reduce((s,p)=>s+p.paradas.length,0),'paradas ·',ids.size,'episodios distintos')
 console.log('M2.7a VERIFICADA · archivos servidos y datos de portada · sin consultas de IA')
}
async function main(){
 const modo=process.argv[2]
 ok(process.argv.length===3&&['--check','--aplicar','--revertir','--app'].includes(modo),'Elegí --check, --aplicar, --revertir o --app')
 const {config}=await import(pathToFileURL(resolve('src/config.js')))
 const archivos=revisar(config.publicDir)
 if(modo==='--app')return comprobar(config,archivos)
 const pendientes=archivos.filter(a=>a.activa===(modo==='--revertir'))
 if(modo==='--check'){
   console.log('Portada · M2.7a',pendientes.length===0?'activa':pendientes.length===2?'simulada':'parcial · completá con --aplicar')
   console.log('Árbol estático · Bekker · FAQ y trayectos · núcleos · interrogantes · paseos')
   return console.log('Comprobación correcta · solo lectura de archivos · sin cambios en MariaDB')
 }
 if(pendientes.length)mkdirSync(copia,{recursive:true,mode:0o700})
 for(const a of pendientes){
   if(!a.activa&&!lstatSync(a.backup,{throwIfNoEntry:false}))writeFileSync(a.backup,a.antes,{flag:'wx',mode:0o600,flush:true})
   const respaldo=abrir(a.backup)
   ok(lf(respaldo).trimEnd()===a.base,'Respaldo incompatible · '+a.ruta)
   if(a.activa)a.despues=respaldo
 }
 const hechos=[]
 try{
   for(const a of pendientes){sustituir(a.path,a.antes,a.despues);hechos.push(a)}
   ok(revisar(config.publicDir).every(a=>a.activa===(modo==='--aplicar')),'Revisá la instalación')
 }catch(e){for(const a of hechos.reverse())sustituir(a.path,a.despues,a.antes);throw e}
 console.log(modo==='--aplicar'?'M2.7a activa':'Portada anterior restaurada','· sin cambios en MariaDB')
}
main().catch(e=>{console.error('M2.7a DETENIDA ·',e.message,e.cause?.message||'');process.exitCode=1})
