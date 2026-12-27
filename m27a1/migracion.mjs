// Ágora · M2.7a.1 · Solo dos tarjetas de la portada.
import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs'
import {homedir} from 'node:os'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {spawnSync} from 'node:child_process'
import {sha,exige as ok} from '../m22a/anclas.mjs'
import {sustituir} from '../m22b/proyeccion.mjs'

const original='684b10e9b598d8fcbef1ff099f8e3dd6279e3b610399c4fdae4e24bafc3dcc03'
const normal=s=>s.replaceAll('\r\n','\n').trimEnd()
const leer=p=>{ok(lstatSync(p).isFile(),'Revisá el archivo '+p);return readFileSync(p,'utf8')}
const ruta='js/views/landing.js'
const antigua='<h3 class="card__title">Érgon</h3><p class="card__text">La función propia del ser humano: <em>actividad del alma conforme a razón</em>. Base del argumento de la felicidad en I.7.</p></div><div class="card__footer"><span class="card__meta">I.7 · 1097b22–1098a20</span></div></article>'
const nueva=`<h3 class="card__title">Érgon / Enérgeia</h3><p class="card__text" style="display:block">La función propia (ἔργον) del hombre es una <em>actividad</em> (ἐνέργεια) del alma conforme a razón. ¿Qué significa ejercerla bien?</p></div><div class="card__footer"><span class="card__meta">I.7 · §§25–27 · 1097b22–1098a20</span></div></article>
            <article class="card card--concepto" role="listitem"><div class="card__media"><div class="card__icon" aria-hidden="true">💬</div></div><div class="card__body"><p class="card__eyebrow">Concepto central</p><h3 class="card__title">Lógos</h3><p class="card__text" style="display:block">Palabra, argumento, razón. ¿Cómo llega el deseo a <em>concordar al unísono</em> (ὁμοφωνεῖ) con la razón (λόγος)?</p></div><div class="card__footer"><span class="card__meta">I.7 · §§22 y 26 · I.13 · §51</span></div></article>`
function revisar(txt){
 const t=normal(txt),activa=t.includes(nueva)
 const base=activa?t.replace(nueva,antigua):t
 ok(sha(base)===original&&base.split(antigua).length===2,'La portada difiere de M2.7a. Se conservan los cambios locales.')
 const prueba=base.replace(antigua,nueva)
 const panel=prueba.split('aria-label="Conceptos clave">')[1].split('</section>')[0]
 ok((panel.match(/<article /g)||[]).length===7&&panel.split('>Lógos</h3>').length===2,'Revisá las siete tarjetas')
 const r=spawnSync(process.execPath,['--input-type=module','--check'],{input:prueba,encoding:'utf8'})
 ok(r.status===0,r.stderr||'Sintaxis incorrecta')
 return {activa,prueba}
}
async function main(){
 const modo=process.argv[2]
 ok(process.argv.length===3&&['--check','--aplicar','--app','--revertir'].includes(modo),'Elegí --check, --aplicar, --app o --revertir')
 const {config}=await import(pathToFileURL(resolve('src/config.js')))
 const path=join(config.publicDir,ruta),antes=leer(path),{activa,prueba}=revisar(antes)
 console.log('Portada · Conceptos clave del corpus · 7 tarjetas · Érgon / Enérgeia · Lógos')
 if(modo==='--check')return console.log('M2.7a.1',activa?'activa':'simulada','· comprobación correcta · solo lectura')
 if(modo==='--app'){
  ok(activa,'Aplicá M2.7a.1 antes de verificar')
  const r=await fetch('http://127.0.0.1:'+config.port+'/'+ruta,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)})
  ok(r.ok&&normal(await r.text())===prueba,'El servidor no entrega la portada actualizada')
  return console.log('M2.7a.1 VERIFICADA · vista servida · sin cambios en MariaDB')
 }
 const aplicar=modo==='--aplicar'
 if(aplicar===activa)return console.log(activa?'M2.7a.1 ya aplicada':'M2.7a ya activa')
 const dir=join(homedir(),'.agora','respaldos')
 const copia=join(dir,'M27a1-'+sha(resolve(path)).slice(0,20)+'.js')
 if(aplicar&&!lstatSync(copia,{throwIfNoEntry:false})){
  mkdirSync(dir,{recursive:true,mode:0o700})
  writeFileSync(copia,antes,{flag:'wx',mode:0o600,flush:true})
 }
 const respaldo=leer(copia)
 ok(sha(normal(respaldo))===original,'Respaldo incompatible')
 const destino=aplicar?antes.replace(antigua,antes.includes('\r\n')?nueva.replaceAll('\n','\r\n'):nueva):respaldo
 ok(revisar(destino).activa===aplicar,'Revisá la proyección de la portada')
 sustituir(path,antes,destino)
 ok(leer(path)===destino,'Revisá la escritura')
 console.log(aplicar?'M2.7a.1 aplicada':'M2.7a restaurada','· sin cambios en MariaDB')
}
main().catch(e=>{console.error('M2.7a.1 DETENIDA ·',e.message,e.cause?.message||'');process.exitCode=1})
